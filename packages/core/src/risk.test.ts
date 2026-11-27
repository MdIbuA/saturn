import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import { riskBand, rankBand } from './risk.js';
import type { Record, Threshold } from './schema.js';

/**
 * Property tests for risk band calculation.
 * Requirements: core-ingest 3.1, 3.2, 3.3, 3.4
 */

describe('risk bands', () => {
  const baseRecord: Record = {
    id: 'test-123',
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
    verification: 'verified',
  };

  const spiceThreshold: Threshold = {
    id: 'spice-turmeric-threshold',
    productClass: 'spice',
    productSubtype: 'turmeric',
    measure: 'massFraction',
    limitValue: 2.5,
    limitUnit: 'ppm',
    citation: {
      title: 'India Food Safety Standards',
      url: 'https://fssai.gov.in/standards',
      year: 2023,
    },
  };

  describe('P4: Band monotonicity', () => {
    // Requirement 3.4
    // For any two records equal except value, with a ≤ b and the same threshold,
    // rank(riskBand(a)) ≤ rank(riskBand(b))
    
    test('higher values never get lower bands', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 10, noNaN: true }),
          fc.double({ min: 0, max: 10, noNaN: true }),
          (valueA, valueB) => {
            const [lower, higher] = valueA <= valueB ? [valueA, valueB] : [valueB, valueA];
            
            const recordA: Record = {
              ...baseRecord,
              reportedValue: lower,
              normalisedPpm: lower,
            };
            
            const recordB: Record = {
              ...baseRecord,
              reportedValue: higher,
              normalisedPpm: higher,
            };
            
            const bandA = riskBand(recordA, [spiceThreshold]);
            const bandB = riskBand(recordB, [spiceThreshold]);
            
            const rankA = rankBand(bandA);
            const rankB = rankBand(bandB);
            
            // Rank of lower value should be ≤ rank of higher value
            expect(rankA).toBeLessThanOrEqual(rankB);
          }
        ),
        { numRuns: 200 }
      );
    });

    test('known comparisons around threshold', () => {
      // Below threshold
      const below = riskBand(
        { ...baseRecord, reportedValue: 2.0, normalisedPpm: 2.0 },
        [spiceThreshold]
      );
      expect(below).toBe('belowCitedLimit');
      
      // At threshold (edge case)
      const atThreshold = riskBand(
        { ...baseRecord, reportedValue: 2.5, normalisedPpm: 2.5 },
        [spiceThreshold]
      );
      expect(atThreshold).toBe('belowCitedLimit');
      
      // Above threshold
      const above = riskBand(
        { ...baseRecord, reportedValue: 3.0, normalisedPpm: 3.0 },
        [spiceThreshold]
      );
      expect(above).toBe('aboveCitedLimit');
      
      // Monotonicity check
      expect(rankBand(below)).toBeLessThanOrEqual(rankBand(atThreshold));
      expect(rankBand(atThreshold)).toBeLessThan(rankBand(above));
    });
  });

  describe('P5: No invented limits', () => {
    // Requirement 3.3
    // For any record whose class/subtype/measure matches no threshold,
    // the band is 'noReferenceLimit'
    
    test('no matching threshold returns noReferenceLimit', () => {
      // Different product class
      const wrongClass = riskBand(
        { ...baseRecord, productClass: 'cookware' },
        [spiceThreshold]
      );
      expect(wrongClass).toBe('noReferenceLimit');
      
      // Different subtype (no wildcard)
      const wrongSubtype = riskBand(
        { ...baseRecord, productSubtype: 'cinnamon' },
        [spiceThreshold]
      );
      expect(wrongSubtype).toBe('noReferenceLimit');
      
      // Different measure
      const wrongMeasure = riskBand(
        { ...baseRecord, measure: 'leachate', normalisedPpm: null },
        [spiceThreshold]
      );
      expect(wrongMeasure).toBe('noReferenceLimit');
      
      // Empty thresholds array
      const noThresholds = riskBand(baseRecord, []);
      expect(noThresholds).toBe('noReferenceLimit');
    });

    test('wildcard subtype matches any subtype', () => {
      const wildcardThreshold: Threshold = {
        ...spiceThreshold,
        productSubtype: '*',
      };
      
      const result = riskBand(
        { ...baseRecord, productSubtype: 'cinnamon' },
        [wildcardThreshold]
      );
      
      // Should match because of wildcard
      expect(result).not.toBe('noReferenceLimit');
    });
  });

  describe('P6: Below detection is not zero', () => {
    // Requirements 1.4, 6.2
    // For any record with belowDetectionLimit: true,
    // the band is 'belowDetectionLimit'
    
    test('belowDetectionLimit always returns that band', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 100, noNaN: true }),
          (value) => {
            const record: Record = {
              ...baseRecord,
              reportedValue: value,
              normalisedPpm: value,
              belowDetectionLimit: true,
            };
            
            const band = riskBand(record, [spiceThreshold]);
            expect(band).toBe('belowDetectionLimit');
          }
        ),
        { numRuns: 100 }
      );
    });

    test('below detection regardless of threshold', () => {
      const highValue = riskBand(
        {
          ...baseRecord,
          reportedValue: 1000,
          normalisedPpm: 1000,
          belowDetectionLimit: true,
        },
        [spiceThreshold]
      );
      
      expect(highValue).toBe('belowDetectionLimit');
    });
  });

  describe('Requirement 3.1: Band assignment', () => {
    test('assigns all four band types correctly', () => {
      // Below detection
      expect(
        riskBand(
          { ...baseRecord, belowDetectionLimit: true },
          [spiceThreshold]
        )
      ).toBe('belowDetectionLimit');
      
      // Below cited limit
      expect(
        riskBand(
          { ...baseRecord, reportedValue: 1.0, normalisedPpm: 1.0 },
          [spiceThreshold]
        )
      ).toBe('belowCitedLimit');
      
      // Above cited limit
      expect(
        riskBand(
          { ...baseRecord, reportedValue: 5.0, normalisedPpm: 5.0 },
          [spiceThreshold]
        )
      ).toBe('aboveCitedLimit');
      
      // No reference limit
      expect(
        riskBand(
          { ...baseRecord, productSubtype: 'unknown' },
          [spiceThreshold]
        )
      ).toBe('noReferenceLimit');
    });
  });

  describe('Requirement 3.2: Threshold matching', () => {
    test('matches by productClass, subtype, and measure', () => {
      const cookwareThreshold: Threshold = {
        id: 'cookware-pot-threshold',
        productClass: 'cookware',
        productSubtype: 'aluminium pot',
        measure: 'leachate',
        limitValue: 100,
        limitUnit: 'µg/L',
        citation: {
          title: 'Cookware Standards',
          url: 'https://example.org/cookware',
          year: 2023,
        },
      };
      
      const leachateRecord: Record = {
        ...baseRecord,
        productClass: 'cookware',
        productSubtype: 'aluminium pot',
        measure: 'leachate',
        reportedValue: 50,
        reportedUnit: 'µg/L',
        normalisedPpm: null,
      };
      
      // Should match cookware threshold, not spice threshold
      const result = riskBand(leachateRecord, [spiceThreshold, cookwareThreshold]);
      expect(result).toBe('belowCitedLimit');
    });

    test('prefers exact subtype match over wildcard', () => {
      const wildcardThreshold: Threshold = {
        ...spiceThreshold,
        productSubtype: '*',
        limitValue: 5.0, // Higher limit
      };
      
      const exactThreshold: Threshold = {
        ...spiceThreshold,
        limitValue: 2.5, // Lower limit
      };
      
      const record: Record = {
        ...baseRecord,
        reportedValue: 3.0,
        normalisedPpm: 3.0,
      };
      
      // Should use exact match (2.5 limit), so 3.0 is above
      const result = riskBand(record, [wildcardThreshold, exactThreshold]);
      expect(result).toBe('aboveCitedLimit');
    });
  });

  describe('Band ranking', () => {
    test('ranks bands in correct order', () => {
      expect(rankBand('belowDetectionLimit')).toBe(1);
      expect(rankBand('belowCitedLimit')).toBe(2);
      expect(rankBand('noReferenceLimit')).toBe(3);
      expect(rankBand('aboveCitedLimit')).toBe(4);
    });
  });
});
