import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  RecordSchema,
  DraftRecordSchema,
  SourceSchema,
  type Record,
  type Source,
} from './schema.js';

/**
 * Property tests for schema validation.
 * Requirements: core-ingest 1.1, 1.2, 1.3
 */

describe('schema', () => {
  describe('P3: Provenance required', () => {
    // Requirement 1.2
    // For any record with one provenance field removed, RecordSchema.safeParse fails.
    
    const validSource: Source = {
      title: 'Test Study on Lead in Spices',
      url: 'https://example.org/study',
      publisher: 'Example Research Institute',
      year: 2024,
      page: '15',
    };

    const validRecord: Record = {
      id: 'test-id-123',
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
        lat: 25.5941,
        lng: 85.1376,
        precision: 'district',
      },
      collectedYear: 2024,
      source: validSource,
      evidenceSnippet: 'Sample TUR-001 measured 2.5 ppm lead',
      vendorNamedBySource: false,
      extractedBy: 'llm',
      verification: 'verified',
    };

    test('valid record passes validation', () => {
      const result = RecordSchema.safeParse(validRecord);
      expect(result.success).toBe(true);
    });

    test('missing source.title fails validation', () => {
      const invalid = {
        ...validRecord,
        source: { ...validRecord.source, title: '' },
      };
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    test('missing source.url fails validation', () => {
      const invalid = {
        ...validRecord,
        source: { ...validRecord.source, url: '' },
      };
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    test('invalid source.url fails validation', () => {
      const invalid = {
        ...validRecord,
        source: { ...validRecord.source, url: 'not-a-url' },
      };
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    test('missing source.publisher fails validation', () => {
      const invalid = {
        ...validRecord,
        source: { ...validRecord.source, publisher: '' },
      };
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    test('missing source.page fails validation', () => {
      const invalid = {
        ...validRecord,
        source: { ...validRecord.source, page: '' },
      };
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    test('source without required fields fails', () => {
      const invalid = {
        ...validRecord,
        source: {},
      };
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('Requirement 1.3: Summary records', () => {
    test('summary record with sampleCount > 1 is valid', () => {
      const summary: Record = {
        id: 'summary-123',
        kind: 'summary',
        productClass: 'cookware',
        productSubtype: 'aluminium pot',
        reportedValue: { min: 200, max: 300 },
        reportedUnit: 'µg/L',
        normalisedPpm: null,
        measure: 'leachate',
        method: 'ICP-MS',
        belowDetectionLimit: false,
        detectionLimit: null,
        sampleCount: 11,
        location: {
          country: 'India',
          state: 'Tamil Nadu',
          district: 'Chennai',
          lat: null,
          lng: null,
          precision: 'district',
        },
        collectedYear: 2024,
        source: {
          title: 'Aluminium Cookware Study',
          url: 'https://example.org/cookware',
          publisher: 'Research Institute',
          year: 2024,
          page: 'Table 2',
        },
        evidenceSnippet: '11 of 100 pots leached 200-300 µg/L',
        vendorNamedBySource: false,
        extractedBy: 'llm',
        verification: 'verified',
      };
      
      const result = RecordSchema.safeParse(summary);
      expect(result.success).toBe(true);
    });

    test('summary record with sampleCount = 1 fails validation', () => {
      const invalid = {
        id: 'summary-123',
        kind: 'summary',
        productClass: 'spice',
        productSubtype: 'turmeric',
        reportedValue: { min: 2, max: 5 },
        reportedUnit: 'ppm',
        normalisedPpm: 3.5,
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
          title: 'Test',
          url: 'https://example.org/test',
          publisher: 'Test',
          year: 2024,
          page: '1',
        },
        evidenceSnippet: 'Test',
        vendorNamedBySource: false,
        extractedBy: 'llm',
        verification: 'verified',
      };
      
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('Vendor naming rule', () => {
    test('vendorNamedBySource=false with vendorName fails validation', () => {
      const invalid = {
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
          title: 'Test',
          url: 'https://example.org/test',
          publisher: 'Test',
          year: 2024,
          page: '1',
        },
        evidenceSnippet: 'Test',
        vendorNamedBySource: false,
        vendorName: 'Some Vendor', // Invalid: vendorNamedBySource is false
        extractedBy: 'llm',
        verification: 'verified',
      };
      
      const result = RecordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    test('vendorNamedBySource=true with vendorName is valid', () => {
      const valid = {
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
          title: 'Test',
          url: 'https://example.org/test',
          publisher: 'Test',
          year: 2024,
          page: '1',
        },
        evidenceSnippet: 'Sample from ABC Brand measured 2.5 ppm',
        vendorNamedBySource: true,
        vendorName: 'ABC Brand',
        extractedBy: 'llm',
        verification: 'verified',
      };
      
      const result = RecordSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });
  });

  describe('DraftRecord schema', () => {
    test('draft record without id or verification is valid', () => {
      const draft = {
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
          url: 'https://example.org/study',
          publisher: 'Institute',
          year: 2024,
          page: '15',
        },
        evidenceSnippet: 'Sample measured 2.5 ppm',
        vendorNamedBySource: false,
        extractedBy: 'llm',
        sampleIdentifier: 'TUR-001',
      };
      
      const result = DraftRecordSchema.safeParse(draft);
      expect(result.success).toBe(true);
    });
  });
});
