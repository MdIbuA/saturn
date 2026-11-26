import { z } from 'zod';

/**
 * Core schemas for SATURN lead test records.
 * Every schema enforces data integrity rules from .kiro/steering/data-integrity.md.
 */

// Enums
export const RecordKindSchema = z.enum(['sample', 'summary']);
export const ProductClassSchema = z.enum(['spice', 'cookware', 'other']);
export const MeasureSchema = z.enum(['massFraction', 'leachate']);
export const MethodSchema = z.enum(['XRF', 'ICP-MS', 'AAS', 'ICP-OES', 'other']);
export const PrecisionSchema = z.enum(['point', 'locality', 'district', 'state']);
export const ExtractedBySchema = z.enum(['human', 'llm', 'instrument']);
export const VerificationSchema = z.enum(['verified', 'unverified']);
export const RiskBandSchema = z.enum([
  'aboveCitedLimit',
  'belowCitedLimit',
  'belowDetectionLimit',
  'noReferenceLimit',
]);

// Location
export const LocationSchema = z.object({
  country: z.string().min(1),
  state: z.string().min(1),
  district: z.string().min(1),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  precision: PrecisionSchema,
});

// Source provenance (required for every record)
export const SourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  publisher: z.string().min(1),
  year: z.number().int().min(1900).max(2100),
  page: z.string().min(1), // Can be page number, table/figure reference, or "online"
});

// Value range for summary records
export const ValueRangeSchema = z.object({
  min: z.number().nonnegative(),
  max: z.number().nonnegative(),
});

// Base record object (without refinements, so we can use .omit())
const BaseRecordSchema = z.object({
  id: z.string().min(1),
  kind: RecordKindSchema,
  productClass: ProductClassSchema,
  productSubtype: z.string().min(1),
  reportedValue: z.number().nonnegative().or(ValueRangeSchema),
  reportedUnit: z.string().min(1),
  normalisedPpm: z.number().nonnegative().nullable(),
  measure: MeasureSchema,
  method: MethodSchema,
  belowDetectionLimit: z.boolean(),
  detectionLimit: z.number().nonnegative().nullable(),
  sampleCount: z.number().int().positive(),
  location: LocationSchema,
  collectedYear: z.number().int().min(1900).max(2100).nullable(),
  source: SourceSchema,
  evidenceSnippet: z.string().max(200),
  vendorNamedBySource: z.boolean(),
  vendorName: z.string().nullable().optional(),
  supplyChainLinks: z.array(z.string()).optional(),
  extractedBy: ExtractedBySchema,
  verification: VerificationSchema,
  notes: z.string().optional(),
});

// Full verified record (with refinements)
export const RecordSchema = BaseRecordSchema
  .strict()
  .refine(
    (record) => {
      // Summary records must have sampleCount > 1
      if (record.kind === 'summary' && record.sampleCount <= 1) {
        return false;
      }
      return true;
    },
    { message: 'Summary records must have sampleCount > 1' }
  )
  .refine(
    (record) => {
      // If vendorNamedBySource is false, vendorName must be null/undefined
      if (record.vendorNamedBySource === false && record.vendorName != null) {
        return false;
      }
      return true;
    },
    { message: 'Vendor name can only be present if vendorNamedBySource is true' }
  );

// Draft record (before review, no id or verification status)
// Use the base schema before refinements so we can omit fields
export const DraftRecordSchema = BaseRecordSchema.omit({
  id: true,
  verification: true,
})
  .extend({
    // Add optional sampleIdentifier for ID generation
    sampleIdentifier: z.string().optional(),
  })
  .refine(
    (record) => {
      // Summary records must have sampleCount > 1
      if (record.kind === 'summary' && record.sampleCount <= 1) {
        return false;
      }
      return true;
    },
    { message: 'Summary records must have sampleCount > 1' }
  )
  .refine(
    (record) => {
      // If vendorNamedBySource is false, vendorName must be null/undefined
      if (record.vendorNamedBySource === false && record.vendorName != null) {
        return false;
      }
      return true;
    },
    { message: 'Vendor name can only be present if vendorNamedBySource is true' }
  );

// Threshold definition
export const ThresholdCitationSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  year: z.number().int().min(1900).max(2100),
});

export const ThresholdSchema = z.object({
  id: z.string().min(1),
  productClass: ProductClassSchema,
  productSubtype: z.string().min(1).or(z.literal('*')), // "*" matches all subtypes
  measure: MeasureSchema,
  limitValue: z.number().nonnegative(),
  limitUnit: z.string().min(1),
  citation: ThresholdCitationSchema,
});

export const ThresholdsFileSchema = z.object({
  thresholds: z.array(ThresholdSchema),
});

// Type exports
export type RecordKind = z.infer<typeof RecordKindSchema>;
export type ProductClass = z.infer<typeof ProductClassSchema>;
export type Measure = z.infer<typeof MeasureSchema>;
export type Method = z.infer<typeof MethodSchema>;
export type Precision = z.infer<typeof PrecisionSchema>;
export type ExtractedBy = z.infer<typeof ExtractedBySchema>;
export type Verification = z.infer<typeof VerificationSchema>;
export type RiskBand = z.infer<typeof RiskBandSchema>;
export type Location = z.infer<typeof LocationSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type ValueRange = z.infer<typeof ValueRangeSchema>;
export type Record = z.infer<typeof RecordSchema>;
export type DraftRecord = z.infer<typeof DraftRecordSchema>;
export type Threshold = z.infer<typeof ThresholdSchema>;
export type ThresholdCitation = z.infer<typeof ThresholdCitationSchema>;
export type ThresholdsFile = z.infer<typeof ThresholdsFileSchema>;
