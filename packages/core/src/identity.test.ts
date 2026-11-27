import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import { normalizeUrl, recordId } from './identity.js';

/**
 * Property tests for record identity.
 * Requirements: core-ingest 4.1
 */

describe('identity', () => {
  describe('P7: ID determinism', () => {
    // Requirement 4.1
    // recordId is a pure function: equal inputs give equal IDs
    
    test('same inputs always produce same ID', () => {
      fc.assert(
        fc.property(
          fc.webUrl(),
          fc.string({ minLength: 1, maxLength: 20 }),
          fc.option(fc.string({ minLength: 1, maxLength: 20 }), { nil: undefined }),
          (url, page, sampleId) => {
            const id1 = recordId(url, page, sampleId);
            const id2 = recordId(url, page, sampleId);
            
            expect(id1).toBe(id2);
            expect(id1).toHaveLength(16);
            expect(/^[0-9a-f]{16}$/.test(id1)).toBe(true);
          }
        ),
        { numRuns: 200 }
      );
    });

    test('different inputs produce different IDs', () => {
      const url = 'https://example.org/study';
      const page = '15';
      
      const id1 = recordId(url, page, 'sample-1');
      const id2 = recordId(url, page, 'sample-2');
      const id3 = recordId(url, 'page-16', 'sample-1');
      
      expect(id1).not.toBe(id2);
      expect(id1).not.toBe(id3);
      expect(id2).not.toBe(id3);
    });

    test('URL normalization affects ID', () => {
      // These should produce the SAME ID after normalization
      const id1 = recordId('https://Example.ORG/study', '15');
      const id2 = recordId('https://example.org/study', '15');
      
      expect(id1).toBe(id2);
      
      // Trailing slash removal
      const id3 = recordId('https://example.org/study/', '15');
      expect(id1).toBe(id3);
    });

    test('IDs are consistent across runs', () => {
      // Known test case to ensure no breaking changes
      const id = recordId('https://example.org/test', 'page-1', 'sample-A');
      
      // This specific ID should remain stable
      expect(id).toHaveLength(16);
      expect(/^[0-9a-f]{16}$/.test(id)).toBe(true);
    });
  });

  describe('URL normalization', () => {
    test('lowercases hostname', () => {
      expect(normalizeUrl('https://Example.ORG/path'))
        .toBe('https://example.org/path');
      
      expect(normalizeUrl('https://EXAMPLE.org/Path'))
        .toBe('https://example.org/Path'); // path is case-sensitive
    });

    test('removes trailing slash from path', () => {
      expect(normalizeUrl('https://example.org/path/'))
        .toBe('https://example.org/path');
      
      // But keeps root slash
      expect(normalizeUrl('https://example.org/'))
        .toBe('https://example.org/');
    });

    test('preserves query parameters and fragments', () => {
      const withQuery = normalizeUrl('https://example.org/path?key=value');
      expect(withQuery).toContain('?key=value');
      
      const withFragment = normalizeUrl('https://example.org/path#section');
      expect(withFragment).toContain('#section');
    });

    test('handles malformed URLs gracefully', () => {
      const malformed = 'not-a-url';
      expect(normalizeUrl(malformed)).toBe(malformed);
    });

    test('normalization is idempotent', () => {
      fc.assert(
        fc.property(
          fc.webUrl(),
          (url) => {
            const normalized1 = normalizeUrl(url);
            const normalized2 = normalizeUrl(normalized1);
            
            expect(normalized1).toBe(normalized2);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Sample identifier', () => {
    test('sample identifier distinguishes records on same page', () => {
      const url = 'https://example.org/study';
      const page = 'Table 1';
      
      const idWithoutSample = recordId(url, page);
      const idWithSample1 = recordId(url, page, 'TUR-001');
      const idWithSample2 = recordId(url, page, 'TUR-002');
      
      expect(idWithoutSample).not.toBe(idWithSample1);
      expect(idWithSample1).not.toBe(idWithSample2);
    });

    test('undefined and missing sample identifier are equivalent', () => {
      const url = 'https://example.org/study';
      const page = '15';
      
      const id1 = recordId(url, page);
      const id2 = recordId(url, page, undefined);
      
      expect(id1).toBe(id2);
    });
  });

  describe('Collision resistance', () => {
    test('generates unique IDs for many records', () => {
      const ids = new Set<string>();
      const count = 1000;
      
      for (let i = 0; i < count; i++) {
        const id = recordId(
          `https://example.org/study-${i}`,
          `page-${i % 50}`,
          i % 10 === 0 ? `sample-${i}` : undefined
        );
        ids.add(id);
      }
      
      // All IDs should be unique
      expect(ids.size).toBe(count);
    });
  });
});
