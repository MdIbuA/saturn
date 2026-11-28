# ♄ SATURN — the lead hunter

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Tests](https://img.shields.io/badge/tests-55%20passing-brightgreen)](packages/core/src)
[![Kiroween 2026](https://img.shields.io/badge/Kiroween-2026-blue)](https://kiro.dev/kiroween)
[![Category](https://img.shields.io/badge/Category-Frankenstein-purple)](https://kiro.dev/kiroween)

> **Alchemists called lead "Saturn". Today it hides in turmeric and cooking pots, and it reaches about 1 in 3 children worldwide. Nobody can see where. SATURN is an open atlas that shows where lead has been found in India, with every value traceable to its source.**

Built with [Kiro](https://kiro.dev) for **[Kiroween 2026](https://kiro.dev/kiroween)** — Frankenstein category.

---

## 🚧 Work in Progress

**Status**: Day 1 — Monorepo and core schema complete (Task 1 ✓)

### ✅ Completed

- **Monorepo structure** with pnpm workspaces (4 packages)
- **TypeScript strict mode** across all packages
- **`@saturn/core`** — Pure domain logic:
  - Zod schemas: `Record`, `DraftRecord`, `Threshold`, `Source`
  - Unit conversion with measure separation (mass fraction vs leachate)
  - `Result<T, E>` type for type-safe error handling
  **Status**: Day 2-3 — 🔥 PRODUCTION-READY DATA PIPELINE 🔥

### ✅ Completed

- **Monorepo structure** with pnpm workspaces (4 packages)
- **TypeScript strict mode** across all packages
- **`@saturn/core`** — Pure domain logic (browser-compatible!):
  - Zod schemas: `Record`, `DraftRecord`, `Threshold`, `Source`
  - Unit conversion with measure separation (mass fraction vs leachate)
  - `Result<T, E>` type for type-safe error handling
  - Risk band calculation with cited thresholds
  - Record ID generation (MurmurHash3, browser-safe)
  - Merge with conflict detection
  - **District aggregation** with rollup stats
  - **Filter serialization** for shareable URLs
  - **55 property tests passing** (P1-P9, bug caught by fast-check!)
- **`@saturn/ingest`** — CLI with full extraction pipeline:
  - `pnpm ingest sources/inbox/file.csv` - Import XRF instrument data
  - `pnpm review` - Interactive draft approval workflow
  - `pnpm validate:data` - Dataset integrity validation
  - Staging, merge, conflict detection
  - Test fixture successfully ingested
- **`@saturn/atlas`** — React app ready for data:
  - Dark parchment theme with ♄ branding
  - Dynamic loading from records.jsonl
  - About page with data rules + disclaimer
  - Trust banner ("not medical advice")
  - Routing: /, /about, /district/:state/:district, /record/:id
  - **Builds for production** ✓
- **All Kiro infrastructure**:
  - 9 steering files (data integrity, safety, tech, testing)
  - 3 specs with EARS requirements
  - 4 automated hooks (test on save, validate on save, source intake, integrity review)

### 📋 Next Up

Following [`docs/START-HERE.md`](docs/START-HERE.md) timeline:
- **Next**: Real data ingestion OR Map UI with Leaflet
- **Days 4-5**: District pages, record detail, deployment
- **Day 6**: Demo video + write-up
- **Day 7**: Polish + submission

---

## 🌍 The Problem

- **~275 million children** in India have blood lead ≥5 µg/dL ([UNICEF & Pure Earth, 2020](https://www.unicef.org/reports/toxic-truth-childrens-exposure-to-lead-pollution-2020))
- Lead **permanently harms developing brains** and causes adult heart disease
- Test results showing *where* lead is are **scattered across PDFs, papers, and slide decks**
- **Bangladesh proved detection works**: when testing was tied to enforcement, lead-adulterated turmeric fell from 47% to 0% in 2 years

## 🧩 What SATURN Stitches Together

| Part | What It Brings |
|------|----------------|
| **Research PDFs & slide decks** | Published lead test results, drafted into records by an LLM with page-level evidence |
| **XRF analyser CSV exports** | Field instrument readings, imported directly |
| **Human review queue** | Nothing reaches the map until a person verifies it |
| **Map + district view** | Where lead was found, in what, by which method |
| **Supply-chain graph** | Mill → wholesaler → market, where sources describe it |
| **Offline phone logger** | Field teams log samples without signal |
| **MCP server** | Researchers and Kiro query the verified data |

## 🔒 Data Integrity Rules

Every record in SATURN:
1. ✅ Carries its **source URL, page, and evidence snippet**
2. ✅ Is **never invented** — LLM output is only a draft
3. ✅ Requires **human verification** before appearing on the map
4. ✅ Preserves **original units and values**
5. ✅ Never compares **incompatible measures** (mass fraction ≠ leachate concentration)
6. ✅ Names **vendors only if the source did**

See [`.kiro/steering/data-integrity.md`](.kiro/steering/data-integrity.md) for all 10 rules.

---

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Run all tests (24 property tests)
pnpm test

# Validate dataset integrity
pnpm validate:data

# (Not yet implemented)
pnpm ingest sources/inbox/<file.pdf|file.csv>
pnpm review
pnpm dev
```

## 🧪 Property-Based Testing

SATURN uses [fast-check](https://github.com/dubzzz/fast-check) to verify correctness properties:

- **P1: Unit round-trip** (200 runs) — `fromPpm(toPpm(v, u)) ≈ v` within 1e-9 relative error
- **P2: Measure separation** (200 runs) — Leachate units cannot convert to ppm
- **P3: Provenance required** — Records without source citations fail validation

[See all property tests →](packages/core/src)

## 🎯 Built With Kiro

This project showcases Kiro's full capabilities:

- **📋 Specs** — 3 specs with EARS requirements ([`.kiro/specs/`](.kiro/specs/))
- **🎛️ Steering** — 9 always-on and file-matched rules ([`.kiro/steering/`](.kiro/steering/))
- **🪝 Hooks** — 4 automated workflows (test on save, validate on save, source intake, integrity review)
- **🔌 MCP** — Custom server for querying verified data
- **🧪 Property tests** — Every requirement maps to a testable property

[Read the Kiroween write-up →](docs/KIROWEEN.md)

---

## 📂 Project Structure

```
.kiro/                    # Steering, specs, hooks, MCP config (tracked in git)
├── steering/             # Data integrity, safety, tech, testing rules
├── specs/                # 3 specs (core-ingest, atlas, field-mcp)
└── hooks/                # 4 automated workflows

packages/
├── core/                 # Pure domain logic + property tests
├── ingest/               # CLI for PDF/CSV extraction + review
└── mcp/                  # MCP server over verified data

apps/
└── atlas/                # Vite + React map + district views

data/
├── records.jsonl         # Verified records (source of truth)
├── staging.jsonl         # Unverified drafts awaiting review
└── thresholds.json       # Cited safety limits

sources/
├── inbox/                # New sources trigger auto-ingest
└── processed/            # Already ingested sources
```

## 📜 License

MIT © 2026 Mohamed Ibrahim Abdullah

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.  
Sources are cited per record and listed in the app's About page.

---

## 🏆 Kiroween 2026

**Category**: Frankenstein (stitching together multiple technologies)  
**Timeline**: 8 days (26 Nov – 4 Dec 2026)  
**Submission**: [Devpost](https://kiroween.devpost.com/)

[📖 Read the full implementation write-up](docs/KIROWEEN.md)  
[🎬 Demo script](docs/DEMO-SCRIPT.md)  
[📚 Seed data sources](docs/SOURCES-SEED.md)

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
