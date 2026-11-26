import { Result, ok, err } from './result.js';

/**
 * Unit conversion for lead measurements.
 * 
 * Mass fractions (lead per mass of material) can be normalized to ppm.
 * Leachate concentrations (lead dissolved in liquid) are a different measure
 * and are NEVER converted to ppm or compared with mass fractions.
 * 
 * Guarantees:
 * - For mass fraction units: toPpm then fromPpm round-trips within 1e-9 relative error
 * - For leachate units: toPpm returns an error
 * - Original reportedValue is never mutated
 */

export type MassFractionUnit = 'ppm' | 'mg/kg' | 'µg/g' | 'ug/g' | '%';
export type LeachateUnit = 'µg/L' | 'ug/L' | 'mg/L';
export type Unit = MassFractionUnit | LeachateUnit;

/**
 * All recognized units with their conversion factors to ppm.
 * Leachate units have null to indicate they're not convertible.
 */
export const UNITS: Record<Unit, number | null> = {
  // Mass fractions (all convert to ppm)
  'ppm': 1,
  'mg/kg': 1,
  'µg/g': 1,
  'ug/g': 1,
  '%': 10_000,
  
  // Leachate concentrations (not convertible to ppm)
  'µg/L': null,
  'ug/L': null,
  'mg/L': null,
};

/**
 * Check if a unit is a mass fraction unit (can be converted to ppm).
 */
export function isMassFractionUnit(unit: string): unit is MassFractionUnit {
  if (!(unit in UNITS)) {
    return false;
  }
  return UNITS[unit as Unit] !== null;
}

/**
 * Check if a unit is a leachate concentration unit.
 */
export function isLeachateUnit(unit: string): unit is LeachateUnit {
  if (!(unit in UNITS)) {
    return false;
  }
  return UNITS[unit as Unit] === null;
}

/**
 * Convert a value from the given unit to ppm.
 * Returns an error for leachate units or unrecognized units.
 * 
 * Property P1 (unit round trip): fromPpm(toPpm(v, u).value, u) ≈ v within 1e-9 relative error
 * Property P2 (measure separation): toPpm returns error for all leachate units
 */
export function toPpm(value: number, unit: string): Result<number> {
  // Input validation
  if (!Number.isFinite(value)) {
    return err(`Value must be finite, got ${value}`);
  }
  if (value < 0) {
    return err(`Value must be non-negative, got ${value}`);
  }

  // Check if unit is recognized
  if (!(unit in UNITS)) {
    return err(`Unrecognized unit: ${unit}`);
  }

  const factor = UNITS[unit as Unit];
  
  // Leachate units cannot be converted to ppm
  if (factor === null) {
    return err(
      `Cannot convert leachate concentration (${unit}) to ppm. ` +
      `Leachate and mass fraction are different measures.`
    );
  }

  return ok(value * factor);
}

/**
 * Convert a value from ppm to the given unit.
 * Returns an error for leachate units or unrecognized units.
 */
export function fromPpm(ppmValue: number, targetUnit: string): Result<number> {
  // Input validation
  if (!Number.isFinite(ppmValue)) {
    return err(`PPM value must be finite, got ${ppmValue}`);
  }
  if (ppmValue < 0) {
    return err(`PPM value must be non-negative, got ${ppmValue}`);
  }

  // Check if unit is recognized
  if (!(targetUnit in UNITS)) {
    return err(`Unrecognized unit: ${targetUnit}`);
  }

  const factor = UNITS[targetUnit as Unit];
  
  // Leachate units cannot be used
  if (factor === null) {
    return err(
      `Cannot convert from ppm to leachate concentration (${targetUnit}). ` +
      `Leachate and mass fraction are different measures.`
    );
  }

  return ok(ppmValue / factor);
}

/**
 * Normalize a value to ppm if possible, otherwise return null.
 * This is the function used when populating record.normalisedPpm.
 */
export function normaliseToPpm(
  value: number,
  unit: string
): number | null {
  const result = toPpm(value, unit);
  return result.ok ? result.value : null;
}
