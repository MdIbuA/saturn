import { readFileSync } from 'fs';
import { DraftRecordSchema, type DraftRecord } from '@saturn/core';

/**
 * XRF CSV import for field instrument exports.
 * 
 * Requirements: core-ingest 6.1, 6.2, 6.3
 */

export type XrfMetadata = {
  title: string;
  owner: string; // Publisher
  year: number;
  country: string;
  state: string;
  district: string;
  locationPrecision: 'point' | 'locality' | 'district' | 'state';
  lat?: number;
  lng?: number;
  productClass: 'spice' | 'cookware' | 'other';
  productSubtype: string;
};

export type XrfRow = {
  readingNo: string;
  sampleLabel?: string;
  pbValue: string; // Can be "< LOD" or numeric
  pbError?: string;
  units: string;
  timestamp?: string;
};

/**
 * Parse XRF CSV export into draft records.
 * 
 * Column mapping:
 * - "Reading No" or "ID" → readingNo
 * - "Sample" or "Label" → sampleLabel
 * - "Pb" or "Lead" → pbValue
 * - "Pb +/-" or "Error" → pbError
 * - "Units" → units
 * - "Time" or "Timestamp" → timestamp
 * 
 * Requirements:
 * - Requires .meta.json sidecar with source metadata
 * - "< LOD" values set belowDetectionLimit: true
 * - All records marked with method: "XRF" and extractedBy: "instrument"
 */
export function parseXrfCsv(
  csvContent: string,
  metadata: XrfMetadata
): { drafts: DraftRecord[]; errors: string[] } {
  const lines = csvContent.trim().split('\n');
  
  if (lines.length < 2) {
    return { drafts: [], errors: ['CSV must have header and at least one data row'] };
  }

  const headerLine = lines[0];
  if (!headerLine) {
    return { drafts: [], errors: ['Missing header row'] };
  }

  const headers = parseCSVLine(headerLine);
  const columnMap = mapColumns(headers);

  if (!columnMap.pb || !columnMap.units) {
    return {
      drafts: [],
      errors: ['CSV must have Pb/Lead column and Units column'],
    };
  }

  const drafts: DraftRecord[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.trim() === '') continue;

    try {
      const values = parseCSVLine(line);
      const row = extractRow(values, columnMap);
      const draft = rowToDraft(row, metadata, i + 1);
      
      // Validate draft
      const result = DraftRecordSchema.safeParse(draft);
      if (!result.success) {
        errors.push(`Line ${i + 1}: ${result.error.errors[0]?.message || 'Invalid record'}`);
      } else {
        drafts.push(result.data);
      }
    } catch (err) {
      errors.push(`Line ${i + 1}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return { drafts, errors };
}

/**
 * Parse a CSV line handling quoted fields.
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

/**
 * Map header names to column indices.
 */
function mapColumns(headers: string[]): {
  readingNo?: number;
  sampleLabel?: number;
  pb?: number;
  pbError?: number;
  units?: number;
  timestamp?: number;
} {
  const map: Record<string, number> = {};

  headers.forEach((header, index) => {
    const normalized = header.toLowerCase().trim();
    
    if (normalized.includes('reading') || normalized === 'id' || normalized === 'no') {
      map.readingNo = index;
    } else if (normalized.includes('sample') || normalized.includes('label')) {
      map.sampleLabel = index;
    } else if (normalized === 'pb' || normalized.includes('lead')) {
      map.pb = index;
    } else if (normalized.includes('error') || normalized.includes('pb +/-')) {
      map.pbError = index;
    } else if (normalized.includes('unit')) {
      map.units = index;
    } else if (normalized.includes('time') || normalized.includes('date')) {
      map.timestamp = index;
    }
  });

  return map;
}

/**
 * Extract XRF row from CSV values.
 */
function extractRow(
  values: string[],
  columnMap: ReturnType<typeof mapColumns>
): XrfRow {
  return {
    readingNo: columnMap.readingNo !== undefined ? values[columnMap.readingNo] || '' : '',
    sampleLabel: columnMap.sampleLabel !== undefined ? values[columnMap.sampleLabel] : undefined,
    pbValue: columnMap.pb !== undefined ? values[columnMap.pb] || '' : '',
    pbError: columnMap.pbError !== undefined ? values[columnMap.pbError] : undefined,
    units: columnMap.units !== undefined ? values[columnMap.units] || '' : '',
    timestamp: columnMap.timestamp !== undefined ? values[columnMap.timestamp] : undefined,
  };
}

/**
 * Convert XRF row to draft record.
 */
function rowToDraft(
  row: XrfRow,
  metadata: XrfMetadata,
  lineNumber: number
): DraftRecord {
  // Check for below detection limit
  const isBelowLOD = row.pbValue.toLowerCase().includes('lod') ||
                     row.pbValue.toLowerCase().includes('<') ||
                     row.pbValue.trim().startsWith('<');

  let reportedValue: number;
  let belowDetectionLimit = false;
  let detectionLimit: number | null = null;

  if (isBelowLOD) {
    // Extract LOD value if present (e.g., "< 1.0" or "< LOD")
    const match = row.pbValue.match(/([\d.]+)/);
    if (match) {
      reportedValue = parseFloat(match[0]);
      belowDetectionLimit = true;
      detectionLimit = reportedValue;
    } else {
      throw new Error(`Below LOD but no numeric value found: ${row.pbValue}`);
    }
  } else {
    reportedValue = parseFloat(row.pbValue);
    if (isNaN(reportedValue)) {
      throw new Error(`Invalid Pb value: ${row.pbValue}`);
    }
  }

  // Build evidence snippet
  const evidenceSnippet = `Reading ${row.readingNo}${row.sampleLabel ? ` (${row.sampleLabel})` : ''}: ${row.pbValue} ${row.units}`;

  // Determine measure type (assume mass fraction for XRF unless units indicate leachate)
  const isLeachate = row.units.toLowerCase().includes('l') || 
                     row.units.toLowerCase().includes('/l');
  const measure = isLeachate ? 'leachate' : 'massFraction';

  // Try to normalize to ppm for mass fractions
  let normalisedPpm: number | null = null;
  if (measure === 'massFraction') {
    const unit = row.units.trim();
    if (unit === 'ppm' || unit === 'mg/kg' || unit === 'µg/g' || unit === 'ug/g') {
      normalisedPpm = reportedValue;
    } else if (unit === '%') {
      normalisedPpm = reportedValue * 10_000;
    }
  }

  const draft: DraftRecord = {
    kind: 'sample',
    productClass: metadata.productClass,
    productSubtype: metadata.productSubtype,
    reportedValue,
    reportedUnit: row.units,
    normalisedPpm,
    measure,
    method: 'XRF',
    belowDetectionLimit,
    detectionLimit,
    sampleCount: 1,
    location: {
      country: metadata.country,
      state: metadata.state,
      district: metadata.district,
      lat: metadata.lat || null,
      lng: metadata.lng || null,
      precision: metadata.locationPrecision,
    },
    collectedYear: metadata.year,
    source: {
      title: metadata.title,
      url: `file:///xrf-import/${metadata.title.replace(/\s/g, '-')}.csv`,
      publisher: metadata.owner,
      year: metadata.year,
      page: `Line ${lineNumber}`,
    },
    evidenceSnippet: evidenceSnippet.slice(0, 200),
    vendorNamedBySource: false,
    extractedBy: 'instrument',
    sampleIdentifier: row.sampleLabel || row.readingNo,
  };

  return draft;
}

/**
 * Load metadata from .meta.json sidecar file.
 */
export function loadMetadata(metaPath: string): XrfMetadata {
  try {
    const content = readFileSync(metaPath, 'utf-8');
    const data = JSON.parse(content);
    
    // Validate required fields
    const required = ['title', 'owner', 'year', 'country', 'state', 'district', 
                      'locationPrecision', 'productClass', 'productSubtype'];
    for (const field of required) {
      if (!(field in data)) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
    
    return data as XrfMetadata;
  } catch (err) {
    throw new Error(`Failed to load metadata: ${err instanceof Error ? err.message : String(err)}`);
  }
}
