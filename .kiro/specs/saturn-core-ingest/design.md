# Design: SATURN core data model and ingest pipeline

## Overview
Two packages. `@saturn/core` holds pure, fully tested domain logic. `@saturn/ingest` is the only place with disk,
network and LLM access. Data flows one way:

```
sources/inbox/*.pdf|*.csv
   └─> ingest (extract → draft → validate)  ──> data/staging.jsonl  (unverified)
                                            └─> data/staging.rejects.jsonl
review (human)  ──approve──> merge (dedupe by id) ──> data/records.jsonl (verified)
validate:data   ──checks──> records.jsonl  (used by hooks and the build)
```

## Components

### `@saturn/core`
| Module | Exports | Notes |
| --- | --- | --- |
| `schema.ts` | `RecordSchema`, `DraftRecordSchema`, `ThresholdSchema`, types | zod; `DraftRecord` omits `id`, `verification` |
| `units.ts` | `toPpm(value, unit)`, `isMassFractionUnit`, `UNITS` | mass fractions only; returns `Result` |
| `identity.ts` | `recordId(sourceUrl, page, sampleKey)`, `normaliseUrl` | SHA-256 hex, first 16 chars |
| `risk.ts` | `riskBand(record, thresholds)` | pure; picks the matching cited threshold |
| `merge.ts` | `mergeRecords(existing, incoming)` → `{ records, added, unchanged, conflicts }` | idempotent |
| `validate.ts` | `validateDataset(lines)` → list of `{ line, error }` | used by `validate:data` |
| `result.ts` | `Result<T, E>` helpers | |

### `@saturn/ingest`
| Module | Role |
| --- | --- |
| `cli.ts` | `ingest <file>`, `review`, `validate` commands |
| `pdf.ts` | text per page with page numbers (pdfjs-dist) |
| `llm.ts` | one function `draftRecordsFromPage(pageText, pageNo, sourceMeta)`; Bedrock or Anthropic SDK; temperature 0 |
| `xrf.ts` | CSV parsing + column mapping + `.meta.json` sidecar |
| `staging.ts` | append/read JSONL; move source to `sources/processed/` |
| `review.ts` | terminal UI (prompts) for approve/edit/reject/skip |

## Data model (key fields)
```ts
type Measure = 'massFraction' | 'leachate';
type Precision = 'point' | 'locality' | 'district' | 'state';
type Band = 'aboveCitedLimit' | 'belowCitedLimit' | 'belowDetectionLimit' | 'noReferenceLimit';
```
`thresholds.json` entries: `{ id, productClass, productSubtype | "*", measure, limitValue, limitUnit, citation: { title, url, year } }`.

## Unit rules
| Unit | Measure | Factor to ppm |
| --- | --- | --- |
| ppm | massFraction | 1 |
| mg/kg | massFraction | 1 |
| µg/g (also "ug/g") | massFraction | 1 |
| % | massFraction | 10,000 |
| µg/L, mg/L | leachate | not convertible |

## Correctness properties
Each property is implemented as a fast-check property test in `packages/core`.

- **P1 Unit round trip** (Req 2.1, 2.3): for any finite non-negative value and mass-fraction unit u,
  `fromPpm(toPpm(v, u), u) ≈ v` within 1e-9 relative error, and `reportedValue` is never mutated.
- **P2 Measure separation** (Req 2.2): for any leachate unit, `toPpm` returns an error and `normalisedPpm` stays null.
- **P3 Provenance required** (Req 1.2): for any record with one provenance field removed, `RecordSchema.safeParse` fails.
- **P4 Band monotonicity** (Req 3.4): for any two records equal except value, with a ≤ b and the same threshold,
  `rank(riskBand(a)) ≤ rank(riskBand(b))`.
- **P5 No invented limits** (Req 3.3): for any record whose class/subtype/measure matches no threshold, the band is
  `noReferenceLimit`.
- **P6 Below-detection is not zero** (Req 1.4, 6.2): for any record with `belowDetectionLimit: true`, the band is
  `belowDetectionLimit` and it is excluded from averages.
- **P7 Id determinism** (Req 4.1): `recordId` is a pure function; equal inputs give equal ids; URL normalisation
  (trailing slash, case of host) does not change the id.
- **P8 Merge idempotence** (Req 4.2): `merge(merge(R, D), D)` equals `merge(R, D)`.
- **P9 No silent overwrite** (Req 4.3): if an incoming draft shares an id with an existing record but differs, the
  existing record is unchanged and a conflict is reported.
- **P10 Verification gate** (Req 7.3): no function in core or ingest other than `review.approve` returns a record with
  `verification: "verified"` from an unverified input.

## Error handling
- Core returns `Result` values; the CLI prints them with file and line and exits non-zero.
- LLM failures: one retry with the validation error appended to the prompt, then reject with the raw output saved.

## Testing strategy
- Property tests for P1–P10 (P10 as a test over the exported API).
- Example tests pinned to real cases with a source comment (e.g. a summary record for "11% of 100 aluminium pots
  leached 200–300 µg/L").
- Ingest gets small integration tests using fake fixture PDFs and CSVs under `__fixtures__/`.
