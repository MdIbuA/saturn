# Implementation plan: SATURN core and ingest

- [ ] 1. Set up the monorepo
  - pnpm workspaces, strict TypeScript, vitest + fast-check, zod; `pnpm test` and `pnpm validate:data` scripts
  - _Requirements: 8.1_

- [ ] 2. Core schema and units
  - [ ] 2.1 `result.ts` and `schema.ts` (RecordSchema, DraftRecordSchema, ThresholdSchema)
    - _Requirements: 1.1, 1.2, 1.3_
  - [ ] 2.2 Property test P3 (provenance required)
    - _Requirements: 1.2_
  - [ ] 2.3 `units.ts` with `toPpm`, `fromPpm`, `isMassFractionUnit`
    - _Requirements: 2.1, 2.4_
  - [ ] 2.4 Property tests P1 (unit round trip) and P2 (measure separation)
    - _Requirements: 2.1, 2.2, 2.3_

- [ ] 3. Risk bands
  - [ ] 3.1 `risk.ts` with `riskBand(record, thresholds)` and `data/thresholds.json` loader schema
    - _Requirements: 3.1, 3.2, 3.3_
  - [ ] 3.2 Property tests P4 (band monotonicity), P5 (no invented limits), P6 (below detection is not zero)
    - _Requirements: 3.3, 3.4, 1.4_

- [ ] 4. Identity and merge
  - [ ] 4.1 `identity.ts` (`normaliseUrl`, `recordId`)
    - _Requirements: 4.1_
  - [ ] 4.2 `merge.ts` (`mergeRecords` returning added / unchanged / conflicts)
    - _Requirements: 4.2, 4.3_
  - [ ] 4.3 Property tests P7 (id determinism), P8 (merge idempotence), P9 (no silent overwrite)
    - _Requirements: 4.1, 4.2, 4.3_

- [ ] 5. Dataset validation
  - [ ] 5.1 `validate.ts` + `pnpm validate:data` CLI (line-numbered errors, non-zero exit)
    - _Requirements: 8.1_

- [ ] 6. XRF CSV import
  - [ ] 6.1 `xrf.ts`: column mapping, `< LOD` handling, required `.meta.json` sidecar
    - _Requirements: 6.1, 6.2, 6.3_
  - [ ] 6.2 Integration test with a fake fixture CSV
    - _Requirements: 6.1, 6.2_

- [ ] 7. PDF extraction
  - [ ] 7.1 `pdf.ts`: text per page with page numbers
    - _Requirements: 5.1_
  - [ ] 7.2 `llm.ts`: JSON-only drafting, temperature 0, one retry with validation error, rejects file
    - _Requirements: 5.2, 5.3, 5.4_
  - [ ] 7.3 `staging.ts`: append drafts, move source to `sources/processed/`
    - _Requirements: 5.4, 5.5_

- [ ] 8. Review and merge
  - [ ] 8.1 `review.ts` terminal flow (approve / edit / reject / skip) showing evidence snippet and page
    - _Requirements: 7.1, 7.2_
  - [ ] 8.2 Test P10 (only review can verify)
    - _Requirements: 7.3_

- [ ] 9. First real data
  - [ ] 9.1 Ingest the seed sources in `docs/SOURCES-SEED.md`, review every draft by hand, merge
  - [ ] 9.2 Fill `data/thresholds.json` only with limits whose citation you have opened and checked
