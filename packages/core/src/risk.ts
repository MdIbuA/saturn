import type { Record, Threshold, RiskBand, ThresholdsFile } from './schema.js';

/**
 * Risk band calculation based on cited thresholds.
 * 
 * Guarantees:
 * - Band is determined by comparing record value with matching cited thresholds
 * - Only thresholds matching productClass, subtype, and measure are considered
 * - Band monotonicity: higher values never get lower bands (P4)
 * - No invented limits (P5): if no threshold matches, band is 'noReferenceLimit'
 * - Below-detection records always get 'belowDetectionLimit' band (P6)
 * 
 * Requirements: core-ingest 3.1, 3.2, 3.3, 3.4
 */

/**
 * Calculate risk band for a record against cited thresholds.
 * 
 * Rules:
 * 1. If belowDetectionLimit=true → 'belowDetectionLimit'
 * 2. If normalisedPpm is null (leachate) → find matching leachate threshold
 * 3. Otherwise → find matching mass fraction threshold
 * 4. If no matching threshold → 'noReferenceLimit'
 * 5. Compare value with threshold limit
 */
export function riskBand(
  record: Record,
  thresholds: Threshold[]
): RiskBand {
  // P6: Below detection limit always returns that band
  if (record.belowDetectionLimit) {
    return 'belowDetectionLimit';
  }

  // Find matching thresholds for this record
  const matchingThresholds = thresholds.filter((threshold) => {
    // Must match product class
    if (threshold.productClass !== record.productClass) {
      return false;
    }

    // Must match subtype (or threshold has wildcard "*")
    if (
      threshold.productSubtype !== '*' &&
      threshold.productSubtype !== record.productSubtype
    ) {
      return false;
    }

    // Must match measure type
    if (threshold.measure !== record.measure) {
      return false;
    }

    return true;
  });

  // P5: No matching threshold → no reference limit
  if (matchingThresholds.length === 0) {
    return 'noReferenceLimit';
  }

  // Pick the most specific matching threshold
  // Prefer exact subtype match over wildcard
  const threshold = matchingThresholds.find(
    (t) => t.productSubtype === record.productSubtype
  ) ?? matchingThresholds[0];

  // Should never be undefined since we checked length above
  if (!threshold) {
    return 'noReferenceLimit';
  }

  // For mass fractions, use normalisedPpm
  // For leachates, use reportedValue (must compare in same unit)
  let recordValue: number;
  let thresholdValue: number;

  if (record.measure === 'massFraction') {
    if (record.normalisedPpm === null) {
      // Should never happen for mass fractions, but be defensive
      return 'noReferenceLimit';
    }
    recordValue = record.normalisedPpm;
    
    // Convert threshold to ppm if needed
    if (threshold.limitUnit === 'ppm' || threshold.limitUnit === 'mg/kg') {
      thresholdValue = threshold.limitValue;
    } else if (threshold.limitUnit === 'µg/g' || threshold.limitUnit === 'ug/g') {
      thresholdValue = threshold.limitValue;
    } else if (threshold.limitUnit === '%') {
      thresholdValue = threshold.limitValue * 10_000;
    } else {
      // Unrecognized unit in threshold
      return 'noReferenceLimit';
    }
  } else {
    // Leachate: compare in reported units
    // Both record and threshold must have same unit
    if (typeof record.reportedValue !== 'number') {
      // Summary records with ranges - use max of range for comparison
      recordValue = record.reportedValue.max;
    } else {
      recordValue = record.reportedValue;
    }

    if (record.reportedUnit !== threshold.limitUnit) {
      // Units don't match, cannot compare
      return 'noReferenceLimit';
    }
    
    thresholdValue = threshold.limitValue;
  }

  // Compare and return band
  if (recordValue > thresholdValue) {
    return 'aboveCitedLimit';
  } else {
    return 'belowCitedLimit';
  }
}

/**
 * Load and parse thresholds from file data.
 */
export function parseThresholds(data: ThresholdsFile): Threshold[] {
  return data.thresholds;
}

/**
 * Rank bands for monotonicity testing.
 * Lower rank = less concerning.
 */
export function rankBand(band: RiskBand): number {
  switch (band) {
    case 'belowDetectionLimit':
      return 1;
    case 'belowCitedLimit':
      return 2;
    case 'noReferenceLimit':
      return 3;
    case 'aboveCitedLimit':
      return 4;
  }
}
