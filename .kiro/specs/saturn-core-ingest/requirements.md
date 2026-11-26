# Requirements: SATURN core data model and ingest pipeline

## Introduction
SATURN turns scattered lead test results into verified, source-linked records. This spec covers the record schema,
unit normalisation, risk banding, deduplication, provenance, and the pipeline that drafts records from PDFs and XRF CSV
files, puts them through human review, and merges them into `data/records.jsonl`.

## Glossary
- **Record:** one lead test result (one sample) or one reported summary (many samples) from one source.
- **Draft:** a record proposed by the extractor, not yet verified by a human.
- **Mass fraction:** lead per mass of material (ppm, mg/kg, µg/g, %).
- **Leachate concentration:** lead dissolved into a liquid during a test (µg/L, mg/L).
- **Cited threshold:** a reference limit in `data/thresholds.json` that carries a source.

## Requirement 1: Record schema
**User story:** As a researcher, I want every record to have the same well-defined shape, so that I can trust and compare them.

### Acceptance criteria
1. THE system SHALL define a `Record` schema with: id, kind (`sample` | `summary`), productClass (`spice` | `cookware` | `other`),
   productSubtype, reportedValue, reportedUnit, normalisedPpm (nullable), measure (`massFraction` | `leachate`), method
   (`XRF` | `ICP-MS` | `AAS` | `ICP-OES` | `other`), belowDetectionLimit, detectionLimit (nullable), sampleCount,
   location (country, state, district, lat/lng nullable, precision), collectedYear (nullable), source (title, url,
   publisher, year, page), evidenceSnippet, vendorNamedBySource, extractedBy (`human` | `llm` | `instrument`),
   verification (`verified` | `unverified`), notes.
2. WHEN a record is parsed THE system SHALL reject it IF any provenance field (source title, url, year, page) is missing.
3. WHEN `kind` is `summary` THE system SHALL require `sampleCount` greater than 1 and allow a value range (min, max).
4. WHEN `belowDetectionLimit` is true THE system SHALL NOT treat the value as zero in any calculation.

## Requirement 2: Unit normalisation
**User story:** As an analyst, I want values in comparable units, so that the atlas can compare results across sources.

### Acceptance criteria
1. WHEN `measure` is `massFraction` THE system SHALL convert ppm, mg/kg, µg/g and % to ppm and store it in `normalisedPpm`.
2. WHEN `measure` is `leachate` THE system SHALL keep `normalisedPpm` null and SHALL NOT compare it with mass fractions.
3. THE system SHALL always preserve `reportedValue` and `reportedUnit` unchanged.
4. IF a unit is not recognised THEN THE system SHALL reject the draft with a reason naming the unit.

## Requirement 3: Risk bands from cited thresholds
**User story:** As a food-safety officer, I want each result compared with a cited limit, so that I know which results matter.

### Acceptance criteria
1. THE system SHALL assign each record one band: `aboveCitedLimit`, `belowCitedLimit`, `belowDetectionLimit`, or `noReferenceLimit`.
2. THE system SHALL use only thresholds from `data/thresholds.json` that match the record's productClass, subtype and measure.
3. IF no matching cited threshold exists THEN THE system SHALL assign `noReferenceLimit`.
4. WHEN two records differ only in value THE system SHALL never give the higher value a lower band.

## Requirement 4: Deterministic identity and deduplication
**User story:** As a maintainer, I want re-ingesting a source to be harmless, so that the atlas never double counts.

### Acceptance criteria
1. THE system SHALL derive a record id from a hash of normalised source url, page, and sample identifier.
2. WHEN the same draft is merged twice THE system SHALL leave `records.jsonl` unchanged after the first merge.
3. WHEN two drafts share an id but differ in values THE system SHALL flag a conflict for review and SHALL NOT overwrite.

## Requirement 5: PDF extraction
**User story:** As a field researcher, I want to drop a PDF report in and get draft records, so that I don't retype tables.

### Acceptance criteria
1. WHEN `pnpm ingest <file.pdf>` runs THE system SHALL extract text per page and keep page numbers.
2. THE system SHALL ask the LLM for JSON drafts matching the `DraftRecord` schema, including page and an evidence snippet
   of at most 200 characters.
3. IF the LLM output fails validation THEN THE system SHALL retry once with the error, then write the failure to
   `data/staging.rejects.jsonl`.
4. THE system SHALL write valid drafts to `data/staging.jsonl` with `extractedBy: "llm"` and `verification: "unverified"`.
5. WHEN extraction finishes THE system SHALL move the file to `sources/processed/`.

## Requirement 6: XRF CSV import
**User story:** As a field team member, I want to import my XRF analyser export directly, so that readings are not retyped.

### Acceptance criteria
1. WHEN `pnpm ingest <file.csv>` runs THE system SHALL map instrument columns (Pb, Pb error, units, reading id, time,
   sample label) to drafts with `method: "XRF"` and `extractedBy: "instrument"`.
2. WHEN a Pb cell reads `< LOD` or similar THE system SHALL set `belowDetectionLimit: true`.
3. THE system SHALL require the user to supply source metadata (title, owner, year, location precision) via a sidecar
   `<file>.meta.json`; IF it is missing THEN THE system SHALL stop with a clear message.

## Requirement 7: Human review and merge
**User story:** As a maintainer, I want to approve drafts before they go live, so that the atlas stays trustworthy.

### Acceptance criteria
1. WHEN `pnpm review` runs THE system SHALL show each draft with its evidence snippet and source page, and offer approve,
   edit, reject or skip.
2. WHEN a draft is approved THE system SHALL set `verification: "verified"` and merge it into `data/records.jsonl`.
3. THE system SHALL never let any code path other than review set `verification: "verified"`.

## Requirement 8: Data validation command
**User story:** As a maintainer, I want one command that proves the dataset is clean, so that hooks and CI can enforce it.

### Acceptance criteria
1. WHEN `pnpm validate:data` runs THE system SHALL check every line of `records.jsonl` against the schema, provenance,
   id uniqueness, unit rules and vendor-naming rule, and exit non-zero on any failure with line numbers.
