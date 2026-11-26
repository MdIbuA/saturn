# ♄ SATURN — the lead hunter

**Alchemists called lead "Saturn". Today it hides in turmeric and cooking pots, and it reaches about 1 in 3 children.
Nobody can see where. SATURN is an open atlas that shows where lead has been found in India, with every value traceable
to its source.**

Built with [Kiro](https://kiro.dev) for **Kiroween 2026, Frankenstein category.**

## 🚧 Work in Progress

**Status**: Day 1 - Monorepo and core schema complete

✅ **Completed:**
- Monorepo structure with pnpm workspaces
- TypeScript strict mode configured
- `@saturn/core` package with:
  - Zod schemas for records, sources, thresholds
  - Unit conversion (mass fractions ↔ ppm)
  - Result type for type-safe error handling
  - Property tests (P1: unit round-trip, P2: measure separation, P3: provenance required)
- `@saturn/ingest` CLI scaffold with data validation
- `pnpm test` - 24 property tests passing
- `pnpm validate:data` - dataset validation working

📋 **Next up (following `docs/START-HERE.md` timeline):**
- Risk bands and thresholds
- Record identity and deduplication
- XRF CSV and PDF extraction
- Real data ingestion

## The problem
- Up to 800 million children worldwide have blood lead at or above 5 µg/dL; more than 275 million are in India.
  ([UNICEF & Pure Earth, 2020](https://www.unicef.org/reports/toxic-truth-childrens-exposure-to-lead-pollution-2020))
- Lead permanently harms children's brains and is a major cause of adult heart disease.
- The test results that show *where* lead is sit scattered across PDF reports, papers and slide decks.
- When detection was tied to enforcement in Bangladesh, lead-adulterated turmeric fell from 47% of samples to 0%.

## What SATURN stitches together
| Part | What it brings |
| --- | --- |
| Research PDFs and slide decks | Published lead test results, drafted into records by an LLM with page-level evidence |
| XRF analyser CSV exports | Field instrument readings, imported directly |
| Human review queue | Nothing reaches the map until a person verifies it |
| Map + district view | Where lead was found, in what, by which method |
| Supply-chain graph | Mill → wholesaler → market, where sources describe it |
| Offline phone logger | Field teams log samples without signal |
| MCP server | Researchers and Kiro query the verified data |

## Data rules
Every record carries its source URL, page and an evidence snippet. LLM output is only a draft. Values are never invented.
Vendors are never named unless the source named them. SATURN is not medical advice and never certifies anything as safe.
See [`.kiro/steering/data-integrity.md`](.kiro/steering/data-integrity.md).

## Run it
```bash
pnpm install
pnpm test            # all tests, including property-based tests
pnpm validate:data   # checks data/records.jsonl
pnpm ingest sources/inbox/<file.pdf|file.csv>
pnpm review          # approve drafts into the atlas
pnpm dev             # run the atlas locally
```

## How Kiro built it
See [`docs/KIROWEEN.md`](docs/KIROWEEN.md): specs, steering, hooks, MCP and property-based testing.

## Licence
MIT. Map data © OpenStreetMap contributors. Sources are cited per record and listed in the app's About page.
