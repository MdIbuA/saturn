import type { Record, RiskBand } from './schema.js';
import { riskBand, type Threshold } from './risk.js';

/**
 * District-level aggregation for the atlas.
 * 
 * Requirements: atlas 2.1, 2.2, 3.1
 * Property tests: A1-A3
 */

export type DistrictKey = string; // "State/District"

export type DistrictAggregate = {
  state: string;
  district: string;
  sampleCount: number; // Sum of all record.sampleCount
  aboveCount: number; // Count of samples above cited limit
  sources: Set<string>; // Unique source URLs
  methods: Set<string>; // Unique methods
  years: Set<number>; // Unique collection years
};

/**
 * Aggregate records by district.
 * 
 * Property A1 (count conservation): 
 * Sum of district sampleCounts equals sum over filtered records.
 */
export function aggregateByDistrict(
  records: Record[],
  thresholds: Threshold[]
): Map<DistrictKey, DistrictAggregate> {
  const map = new Map<DistrictKey, DistrictAggregate>();

  for (const record of records) {
    const key = `${record.location.state}/${record.location.district}`;
    
    let agg = map.get(key);
    if (!agg) {
      agg = {
        state: record.location.state,
        district: record.location.district,
        sampleCount: 0,
        aboveCount: 0,
        sources: new Set(),
        methods: new Set(),
        years: new Set(),
      };
      map.set(key, agg);
    }

    // Add sample count
    agg.sampleCount += record.sampleCount;

    // Check if above cited limit
    const band = riskBand(record, thresholds);
    if (band === 'aboveCitedLimit') {
      agg.aboveCount += record.sampleCount;
    }

    // Add unique values
    agg.sources.add(record.source.url);
    agg.methods.add(record.method);
    if (record.collectedYear) {
      agg.years.add(record.collectedYear);
    }
  }

  return map;
}

/**
 * Filter records by criteria.
 * 
 * Property A2 (filter monotonicity):
 * Adding a filter never increases counts.
 */
export type Filters = {
  productClass?: string[];
  productSubtype?: string[];
  method?: string[];
  yearFrom?: number;
  yearTo?: number;
  band?: RiskBand[];
  includeUnverified?: boolean;
};

export function applyFilters(
  records: Record[],
  filters: Filters,
  thresholds: Threshold[]
): Record[] {
  return records.filter(record => {
    // Verification filter (default: verified only)
    if (!filters.includeUnverified && record.verification !== 'verified') {
      return false;
    }

    // Product class filter
    if (filters.productClass && filters.productClass.length > 0) {
      if (!filters.productClass.includes(record.productClass)) {
        return false;
      }
    }

    // Product subtype filter
    if (filters.productSubtype && filters.productSubtype.length > 0) {
      if (!filters.productSubtype.includes(record.productSubtype)) {
        return false;
      }
    }

    // Method filter
    if (filters.method && filters.method.length > 0) {
      if (!filters.method.includes(record.method)) {
        return false;
      }
    }

    // Year range filter
    if (record.collectedYear) {
      if (filters.yearFrom && record.collectedYear < filters.yearFrom) {
        return false;
      }
      if (filters.yearTo && record.collectedYear > filters.yearTo) {
        return false;
      }
    }

    // Band filter
    if (filters.band && filters.band.length > 0) {
      const recordBand = riskBand(record, thresholds);
      if (!filters.band.includes(recordBand)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Serialize filters to URL search params.
 * 
 * Property A5 (URL round trip):
 * parseFilters(serialiseFilters(f)) equals f
 */
export function serialiseFilters(filters: Filters): string {
  const params = new URLSearchParams();

  if (filters.productClass && filters.productClass.length > 0) {
    params.set('class', filters.productClass.join(','));
  }
  if (filters.productSubtype && filters.productSubtype.length > 0) {
    params.set('subtype', filters.productSubtype.join(','));
  }
  if (filters.method && filters.method.length > 0) {
    params.set('method', filters.method.join(','));
  }
  if (filters.yearFrom) {
    params.set('yearFrom', filters.yearFrom.toString());
  }
  if (filters.yearTo) {
    params.set('yearTo', filters.yearTo.toString());
  }
  if (filters.band && filters.band.length > 0) {
    params.set('band', filters.band.join(','));
  }
  if (filters.includeUnverified) {
    params.set('unverified', '1');
  }

  return params.toString();
}

/**
 * Parse filters from URL search params.
 */
export function parseFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const filters: Filters = {};

  const classParam = params.get('class');
  if (classParam) {
    filters.productClass = classParam.split(',').filter(Boolean);
  }

  const subtypeParam = params.get('subtype');
  if (subtypeParam) {
    filters.productSubtype = subtypeParam.split(',').filter(Boolean);
  }

  const methodParam = params.get('method');
  if (methodParam) {
    filters.method = methodParam.split(',').filter(Boolean);
  }

  const yearFromParam = params.get('yearFrom');
  if (yearFromParam) {
    const year = parseInt(yearFromParam, 10);
    if (!isNaN(year)) {
      filters.yearFrom = year;
    }
  }

  const yearToParam = params.get('yearTo');
  if (yearToParam) {
    const year = parseInt(yearToParam, 10);
    if (!isNaN(year)) {
      filters.yearTo = year;
    }
  }

  const bandParam = params.get('band');
  if (bandParam) {
    filters.band = bandParam.split(',').filter(Boolean) as RiskBand[];
  }

  const unverifiedParam = params.get('unverified');
  if (unverifiedParam === '1') {
    filters.includeUnverified = true;
  }

  return filters;
}
