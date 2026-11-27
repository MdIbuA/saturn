import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import { mergeRecords } from './merge.js';
import type { Record, DraftRecord } from './schema.js';

/**
 * Property tests for record merging.
 * Requirements: core-ingest 4.2, 4.3
 */

describe('merge', () => {
  const baseDraft: DraftRecord = {
    kind: 'sample',
    productClass: 'spice',
    productSubtype: 'turmeric',
    reportedValue: 2.5,
    reportedUnit: 'ppm',
    normalisedPpm: 2.5,
    measure: 'massFraction',
    method: 'XRF',
    belowDetectionLimit: false,
    detectionLimit: null,
    sampleCount: 1,
    location: {
      country: 'India',
      state: 'Bihar',
      district: 'Patna',
      lat: null,
      lng: null,
      precision: 'district',
    },
    collectedYear: 2024,
    source: {
      title: 'Test Study',
      url: 'https://example.org/test',
      publisher: 'Test Institute',
      year: 2024,
      page: '1',
    },
    evidenceSnippet: 'Test',
    vendorNamedBySource: false,
    extractedBy: 'llm',
    sampleIdentifier: 'TUR-001',
  };

  describe('P8: Merge idempotence', () => {
    // Requirement 4.2
    // merge(merge(R, D), D) equals merge(R, D)
    
    test('merging same drafts twice produces same result', () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: 1, max: 100 }), { maxLength: 10 }),
          (sampleNumbers) => {
            // Create drafts with unique sample identifiers
            const drafts: DraftRecord[] = sampleNumbers.map((num) => ({
              ...baseDraft,
              sampleIdentifier: `SAMPLE-${num}`,
            }));
            
            // First merge: empty → drafts
            const result1 = mergeRecords([], drafts, 'verified');
            
            // Second merge: result1 → drafts again
            const result2 = mergeRecords(result1.records, drafts, 'verified');
            
            // Should be unchanged
            expect(result2.added).toBe(0);
            expect(result2.unchanged).toBe(drafts.length);
            expect(result2.conflicts).toHaveLength(0);
            expect(result2.records).toHaveLength(result1.records.length);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('known idempotence case', () => {
      const draft: DraftRecord = {
        ...baseDraft,
        sampleIdentifier: 'TEST-001',
      };
      
      // Merge once
      const result1 = mergeRecords([], [draft], 'verified');
      expect(result1.added).toBe(1);
      expect(result1.records).toHaveLength(1);
      
      // Merge again with same draft
      const result2 = mergeRecords(result1.records, [draft], 'verified');
      expect(result2.added).toBe(0);
      expect(result2.unchanged).toBe(1);
      expect(result2.conflicts).toHaveLength(0);
      expect(result2.records).toHaveLength(1);
      
      // Records should be identical
      expect(result2.records[0]).toEqual(result1.records[0]);
    });
  });

  describe('P9: No silent overwrite', () => {
    // Requirement 4.3
    // If an incoming draft shares an ID with an existing record but differs,
    // the existing record is unchanged and a conflict is reported.
    
    test('conflicting drafts are reported, not merged', () => {
      const draft1: DraftRecord = {
        ...baseDraft,
        reportedValue: 2.5,
        sampleIdentifier: 'TEST-001',
      };
      
      const draft2: DraftRecord = {
        ...baseDraft,
        reportedValue: 5.0, // Different value!
        normalisedPpm: 5.0,
        sampleIdentifier: 'TEST-001', // Same ID
      };
      
      // Merge first draft
      const result1 = mergeRecords([], [draft1], 'verified');
      expect(result1.added).toBe(1);
      
      // Try to merge conflicting draft
      const result2 = mergeRecords(result1.records, [draft2], 'verified');
      
      // Should detect conflict
      expect(result2.added).toBe(0);
      expect(result2.unchanged).toBe(0);
      expect(result2.conflicts).toHaveLength(1);
      
      // Existing record should be unchanged
      expect(result2.records).toHaveLength(1);
      expect(result2.records[0]?.reportedValue).toBe(2.5);
      
      // Conflict should contain both records
      const conflict = result2.conflicts[0];
      expect(conflict).toBeDefined();
      expect(conflict?.existingRecord.reportedValue).toBe(2.5);
      expect(conflict?.incomingDraft.reportedValue).toBe(5.0);
    });

    test('no silent overwrites in batch merge', () => {
      fc.assert(
        fc.property(
          fc.array(fc.double({ min: 0, max: 100, noNaN: true }), { minLength: 2, maxLength: 5 }),
          (values) => {
            // Create drafts with different values but same ID
            const drafts: DraftRecord[] = values.map((value) => ({
              ...baseDraft,
              reportedValue: value,
              normalisedPpm: value,
              sampleIdentifier: 'CONFLICT-TEST', // Same ID for all
            }));
            
            // Merge all drafts
            const result = mergeRecords([], drafts, 'verified');
            
            // First should be added, rest should be conflicts
            expect(result.added).toBe(1);
            expect(result.conflicts.length).toBe(values.length - 1);
            expect(result.records).toHaveLength(1);
            
            // The added record should have the first value
            expect(result.records[0]?.reportedValue).toBe(values[0]);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Basic merge functionality', () => {
    test('merges new drafts into empty dataset', () => {
      const drafts: DraftRecord[] = [
        { ...baseDraft, sampleIdentifier: 'A' },
        { ...baseDraft, sampleIdentifier: 'B' },
        { ...baseDraft, sampleIdentifier: 'C' },
      ];
      
      const result = mergeRecords([], drafts, 'verified');
      
      expect(result.added).toBe(3);
      expect(result.unchanged).toBe(0);
      expect(result.conflicts).toHaveLength(0);
      expect(result.records).toHaveLength(3);
      
      // All records should have verification: 'verified'
      result.records.forEach((record) => {
        expect(record.verification).toBe('verified');
      });
    });

    test('preserves existing records', () => {
      const existing: Record = {
        ...baseDraft,
        id: 'existing-123',
        verification: 'verified',
        sampleIdentifier: 'EXISTING',
      };
      
      const newDraft: DraftRecord = {
        ...baseDraft,
        sampleIdentifier: 'NEW',
      };
      
      const result = mergeRecords([existing], [newDraft], 'verified');
      
      expect(result.added).toBe(1);
      expect(result.records).toHaveLength(2);
      
      // Existing record should still be there
      const stillThere = result.records.find((r) => r.id === 'existing-123');
      expect(stillThere).toBeDefined();
    });

    test('respects verification status parameter', () => {
      const draft: DraftRecord = {
        ...baseDraft,
        sampleIdentifier: 'TEST',
      };
      
      // Merge as unverified
      const unverifiedResult = mergeRecords([], [draft], 'unverified');
      expect(unverifiedResult.records[0]?.verification).toBe('unverified');
      
      // Merge as verified
      const verifiedResult = mergeRecords([], [draft], 'verified');
      expect(verifiedResult.records[0]?.verification).toBe('verified');
    });

    test('handles empty inputs', () => {
      const result = mergeRecords([], [], 'verified');
      
      expect(result.added).toBe(0);
      expect(result.unchanged).toBe(0);
      expect(result.conflicts).toHaveLength(0);
      expect(result.records).toHaveLength(0);
    });
  });

  describe('ID generation', () => {
    test('generates IDs from source URL and page', () => {
      const draft: DraftRecord = {
        ...baseDraft,
        source: {
          title: 'Study A',
          url: 'https://example.org/study-a',
          publisher: 'Institute',
          year: 2024,
          page: '15',
        },
      };
      
      const result = mergeRecords([], [draft], 'verified');
      
      expect(result.records[0]?.id).toBeTruthy();
      expect(result.records[0]?.id).toHaveLength(16);
    });
  });
});
