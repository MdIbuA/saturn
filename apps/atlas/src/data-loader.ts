import { RecordSchema, type Record } from '@saturn/core';

/**
 * Load and parse records.jsonl at build time.
 * This runs during Vite build, not in the browser.
 */

export async function loadRecords(): Promise<Record[]> {
  try {
    // In production build, this will be bundled
    // In dev, we'll load from the file system
    const response = await fetch('/data/records.jsonl');
    const text = await response.text();
    
    if (!text.trim()) {
      return [];
    }

    const lines = text.split('\n').filter(line => line.trim() !== '');
    const records: Record[] = [];

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        const result = RecordSchema.safeParse(parsed);
        
        if (result.success) {
          records.push(result.data);
        } else {
          console.error('Invalid record:', result.error);
        }
      } catch (err) {
        console.error('Failed to parse line:', err);
      }
    }

    return records;
  } catch (err) {
    console.error('Failed to load records:', err);
    return [];
  }
}

export function aggregateStats(records: Record[]) {
  const districts = new Set<string>();
  const sources = new Set<string>();
  let aboveLimit = 0;

  for (const record of records) {
    const districtKey = `${record.location.state}/${record.location.district}`;
    districts.add(districtKey);
    sources.add(record.source.url);
    
    // Count records (would need thresholds for accurate "above limit" count)
    // For now, just count all records
  }

  return {
    totalRecords: records.length,
    districts: districts.size,
    sources: sources.size,
    verified: records.filter(r => r.verification === 'verified').length,
  };
}
