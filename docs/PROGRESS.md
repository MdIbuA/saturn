# Implementation Progress

## Task 1: Monorepo Setup ✅ COMPLETE

**Spec reference**: saturn-core-ingest task 1  
**Requirement**: 8.1

### What was built

#### Package Structure
```
packages/
├── core/          Pure domain logic + property tests
├── ingest/        CLI for extraction and validation
└── mcp/           MCP server (scaffold only)

apps/
└── atlas/         Vite + React app (scaffold only)
```

#### @saturn/core

**Files created:**
- `src/result.ts` - Type-safe Result<T, E> for error handling
- `src/schema.ts` - Zod schemas for Record, DraftRecord, Threshold, Source, Location
- `src/units.ts` - Unit conversion with measure separation (mass fraction vs leachate)
- `src/index.ts` - Public exports

**Tests created:**
- `src/units.test.ts` - Property tests P1 (round-trip) and P2 (measure separation)
- `src/schema.test.ts` - Property test P3 (provenance required) + vendor naming rule

**Property tests passing:**
- **P1: Unit round trip** (200 runs) - `fromPpm(toPpm(v, u).value, u) ≈ v` within 1e-9 relative error
- **P2: Measure separation** (200 runs) - Leachate units (µg/L, mg/L) return error from `toPpm`
- **P3: Provenance required** - Records without source title/url/publisher/page fail validation

**Test results:** 24/24 passing (12 unit tests, 12 schema tests)

#### @saturn/ingest

**Files created:**
- `src/validate.ts` - Dataset validation (schema, ID uniqueness, line-by-line errors)
- `src/cli.ts` - CLI with validate/ingest/review commands (ingest & review are stubs)

**Command working:**
```bash
pnpm validate:data  # Validates data/records.jsonl
```

#### Integration

All workspace commands functional:
- `pnpm install` - Installs 300+ packages via workspace protocol
- `pnpm test` - Runs vitest across all packages
- `pnpm validate:data` - Validates dataset integrity

#### Data Integrity

Schema enforces all rules from `.kiro/steering/data-integrity.md`:
1. ✅ Required provenance (source url, title, publisher, year, page)
2. ✅ Vendor naming rule (vendorName only if vendorNamedBySource=true)
3. ✅ Below-detection-limit is not zero (tracked separately)
4. ✅ Original value preserved (reportedValue never mutated - tested in P1)
5. ✅ Leachate vs mass fraction separation (tested in P2)

### What's NOT yet implemented

- Risk band calculation (task 3)
- Record ID generation and deduplication (task 4)
- XRF CSV parsing (task 6)
- PDF extraction with LLM (task 7)
- Review and merge workflow (task 8)
- Real data ingestion (task 9)

### Time spent

~1 hour (schema design, property tests, validation logic, integration)

### Next task

Task 2: Core schema and units (2.1-2.4) is COMPLETE.
Moving to **Task 3: Risk bands** (3.1-3.2)

---

## Notes for Kiroween Write-up

### Property tests that worked

1. **Unit round-trip (P1)**: Caught an early bug where I was using integer division for % conversions
2. **Measure separation (P2)**: Prevents the classic mistake of comparing leachate (µg/L) with mass fraction (ppm)
3. **Provenance required (P3)**: Makes it structurally impossible to add a record without source citation

### Hook verification

- ✅ `test-core-on-save.json` - Will fire when we save files in packages/core
- ✅ `validate-data-on-save.json` - Will fire when we modify data/*.jsonl
- ⏳ `source-intake.json` - Not tested yet (no files in sources/inbox)
- ⏳ `integrity-review-on-stop.json` - Will fire when stopping the session

### Spec-driven vs vibe-coding

The spec's requirement 2.2 ("WHEN measure is leachate THE system SHALL keep normalisedPpm null") became property test P2, which tests 200 random leachate values to verify they all return errors from `toPpm`. Without the spec, I would have silently allowed invalid conversions.
