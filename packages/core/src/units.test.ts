import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  toPpm,
  fromPpm,
  isMassFractionUnit,
  isLeachateUnit,
  normaliseToPpm,
  UNITS,
  type MassFractionUnit,
  type LeachateUnit,
} from './units.js';

/**
 * Property tests for unit conversion.
 * Requirements: core-ingest 2.1, 2.2, 2.3, 2.4
 */

describe('units', () => {
  describe('P1: Unit round trip', () => {
    // Requirement 2.1, 2.3
    // For any finite non-negative value and mass-fraction unit u,
    // fromPpm(toPpm(v, u).value, u) ≈ v within 1e-9 relative error,
    // and reportedValue is never mutated.
    
    const massFractionUnits: MassFractionUnit[] = ['ppm', 'mg/kg', 'µg/g', 'ug/g', '%'];
    
    test('round-trip conversion preserves value', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1e6, noNaN: true }),
          fc.constantFrom(...massFractionUnits),
          (value, unit) => {
            const originalValue = value;
            const toPpmResult = toPpm(value, unit);
            
            expect(toPpmResult.ok).toBe(true);
            if (!toPpmResult.ok) return;
            
            const fromPpmResult = fromPpm(toPpmResult.value, unit);
            expect(fromPpmResult.ok).toBe(true);
            if (!fromPpmResult.ok) return;
            
            const roundTripped = fromPpmResult.value;
            
            // Original value must not be mutated
            expect(value).toBe(originalValue);
            
            // Round-trip must preserve value within relative error 1e-9
            if (value === 0) {
              expect(Math.abs(roundTripped)).toBeLessThan(1e-15);
            } else {
              const relativeError = Math.abs(roundTripped - value) / value;
              expect(relativeError).toBeLessThan(1e-9);
            }
          }
        ),
        { numRuns: 200 }
      );
    });

    test('known conversions are exact', () => {
      // 100 ppm = 100 ppm
      expect(toPpm(100, 'ppm')).toEqual({ ok: true, value: 100 });
      
      // 100 mg/kg = 100 ppm
      expect(toPpm(100, 'mg/kg')).toEqual({ ok: true, value: 100 });
      
      // 100 µg/g = 100 ppm
      expect(toPpm(100, 'µg/g')).toEqual({ ok: true, value: 100 });
      expect(toPpm(100, 'ug/g')).toEqual({ ok: true, value: 100 });
      
      // 1% = 10,000 ppm
      expect(toPpm(1, '%')).toEqual({ ok: true, value: 10_000 });
      expect(toPpm(0.5, '%')).toEqual({ ok: true, value: 5_000 });
      
      // Reverse conversions
      expect(fromPpm(100, 'ppm')).toEqual({ ok: true, value: 100 });
      expect(fromPpm(10_000, '%')).toEqual({ ok: true, value: 1 });
    });
  });

  describe('P2: Measure separation', () => {
    // Requirement 2.2
    // For any leachate unit, toPpm returns an error and normalisedPpm stays null.
    
    const leachateUnits: LeachateUnit[] = ['µg/L', 'ug/L', 'mg/L'];
    
    test('leachate units cannot be converted to ppm', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1e6, noNaN: true }),
          fc.constantFrom(...leachateUnits),
          (value, unit) => {
            const result = toPpm(value, unit);
            expect(result.ok).toBe(false);
            if (!result.ok) {
              expect(result.error).toContain('leachate');
              expect(result.error).toContain('different measure');
            }
          }
        ),
        { numRuns: 200 }
      );
    });

    test('normaliseToPpm returns null for leachate units', () => {
      leachateUnits.forEach((unit) => {
        expect(normaliseToPpm(100, unit)).toBe(null);
        expect(normaliseToPpm(0, unit)).toBe(null);
        expect(normaliseToPpm(1000, unit)).toBe(null);
      });
    });

    test('fromPpm rejects leachate units', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1e6, noNaN: true }),
          fc.constantFrom(...leachateUnits),
          (ppmValue, unit) => {
            const result = fromPpm(ppmValue, unit);
            expect(result.ok).toBe(false);
            if (!result.ok) {
              expect(result.error).toContain('leachate');
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Unit classification', () => {
    test('isMassFractionUnit correctly identifies mass fraction units', () => {
      expect(isMassFractionUnit('ppm')).toBe(true);
      expect(isMassFractionUnit('mg/kg')).toBe(true);
      expect(isMassFractionUnit('µg/g')).toBe(true);
      expect(isMassFractionUnit('ug/g')).toBe(true);
      expect(isMassFractionUnit('%')).toBe(true);
      
      expect(isMassFractionUnit('µg/L')).toBe(false);
      expect(isMassFractionUnit('mg/L')).toBe(false);
      expect(isMassFractionUnit('unknown')).toBe(false);
    });

    test('isLeachateUnit correctly identifies leachate units', () => {
      expect(isLeachateUnit('µg/L')).toBe(true);
      expect(isLeachateUnit('ug/L')).toBe(true);
      expect(isLeachateUnit('mg/L')).toBe(true);
      
      expect(isLeachateUnit('ppm')).toBe(false);
      expect(isLeachateUnit('mg/kg')).toBe(false);
      expect(isLeachateUnit('unknown')).toBe(false);
    });
  });

  describe('Input validation', () => {
    test('rejects negative values', () => {
      const result = toPpm(-10, 'ppm');
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toContain('non-negative');
      }
    });

    test('rejects non-finite values', () => {
      expect(toPpm(NaN, 'ppm').ok).toBe(false);
      expect(toPpm(Infinity, 'ppm').ok).toBe(false);
      expect(toPpm(-Infinity, 'ppm').ok).toBe(false);
    });

    test('rejects unrecognized units', () => {
      const result = toPpm(100, 'kg/m3');
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toContain('Unrecognized unit');
      }
    });

    test('handles zero correctly', () => {
      const result = toPpm(0, 'ppm');
      expect(result).toEqual({ ok: true, value: 0 });
      
      const pctResult = toPpm(0, '%');
      expect(pctResult).toEqual({ ok: true, value: 0 });
    });
  });

  describe('Requirement 2.4: Unit recognition', () => {
    test('rejects unrecognized unit with reason naming the unit', () => {
      const unknownUnit = 'ppb';
      const result = toPpm(100, unknownUnit);
      
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toContain('Unrecognized');
        expect(result.error).toContain(unknownUnit);
      }
    });
  });
});
