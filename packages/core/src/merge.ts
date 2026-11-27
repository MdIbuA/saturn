import type { Record, DraftRecord } from './schema.js';
import { recordId } from './identity.js';

/**
 * Record deduplication and merge results.
 * 
 * Guarantees:
 * - Idempotent: merging the same drafts twice produces the same result (P8)
 * - No silent overwrites: conflicts are reported, not hidden (P9)
 * - Existing verified records are never modified
 * 
 * Requirements: core-ingest 4.2, 4.3
 */

export type MergeConflict = {
  id: string;
  existingRecord: Record;
  incomingDraft: DraftRecord;
  reason: string;
};

export type MergeResult = {
  records: Record[];
  added: number;
  unchanged: number;
  conflicts: MergeConflict[];
};

/**
 * Merge incoming drafts into existing records.
 * 
 * Rules:
 * 1. Generate ID for each draft
 * 2. If ID already exists:
 *    a. If draft is identical to existing → unchanged
 *    b. If draft differs from existing → conflict
 * 3. If ID is new → add as new record
 * 4. All added records get verification: 'verified' (review workflow handles this)
 * 
 * This function is pure: it returns a new array, never modifies inputs.
 */
export function mergeRecords(
  existingRecords: Record[],
  incomingDrafts: DraftRecord[],
  verificationStatus: 'verified' | 'unverified' = 'unverified'
): MergeResult {
  // Build a map of existing records by ID
  const existingById = new Map<string, Record>();
  for (const record of existingRecords) {
    existingById.set(record.id, record);
  }

  const result: MergeResult = {
    records: [...existingRecords], // Start with existing records
    added: 0,
    unchanged: 0,
    conflicts: [],
  };

  for (const draft of incomingDrafts) {
    // Generate ID for the draft
    const id = recordId(
      draft.source.url,
      draft.source.page,
      draft.sampleIdentifier
    );

    const existing = existingById.get(id);

    if (existing) {
      // Record with this ID already exists
      // Check if it's identical (allowing for verification status difference)
      const isDuplicate = areRecordsEquivalent(existing, draft);

      if (isDuplicate) {
        result.unchanged++;
      } else {
        // Different content with same ID → conflict
        result.conflicts.push({
          id,
          existingRecord: existing,
          incomingDraft: draft,
          reason: 'Draft has same ID but different content',
        });
      }
    } else {
      // New record
      const newRecord: Record = {
        ...draft,
        id,
        verification: verificationStatus,
      };

      result.records.push(newRecord);
      existingById.set(id, newRecord);
      result.added++;
    }
  }

  return result;
}

/**
 * Check if a record and draft are equivalent (ignoring ID and verification).
 * Used to detect true duplicates vs. conflicts.
 */
function areRecordsEquivalent(record: Record, draft: DraftRecord): boolean {
  // Deep comparison of all fields except id and verification
  // For simplicity, we use JSON comparison (not perfect but good enough)
  
  const recordWithoutIdAndVerification = { ...record };
  delete (recordWithoutIdAndVerification as any).id;
  delete (recordWithoutIdAndVerification as any).verification;
  
  const draftCopy = { ...draft };
  
  return JSON.stringify(recordWithoutIdAndVerification) === JSON.stringify(draftCopy);
}
