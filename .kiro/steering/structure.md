---
inclusion: always
---

# Project structure and conventions

```
.kiro/                steering, specs, hooks, MCP settings (never gitignored)
apps/atlas/           Vite + React app (map, district view, record detail, supply chain, /field)
packages/core/        pure domain logic + property tests (no I/O)
packages/ingest/      PDF / XRF CSV extraction CLI, review + merge
packages/mcp/         MCP server over data/records.jsonl
data/records.jsonl    verified records (source of truth for the atlas)
data/staging.jsonl    drafted, unverified records awaiting review
data/thresholds.json  reference limits used for risk bands, each with a citation
sources/inbox/        new PDFs / CSVs to ingest
sources/processed/    sources already ingested (moved here after ingest)
docs/                 Kiroween write-up, demo script, seed sources
```

## Conventions
- File names: kebab-case. React components: PascalCase. Functions: camelCase.
- One concept per file; no file over 300 lines.
- `packages/core` exports only pure functions and zod schemas. Anything that touches the network or disk lives elsewhere.
- Imports: apps and packages import from `@saturn/core`, never from relative paths into another package.
- Every exported core function has (1) a JSDoc line saying what it guarantees, and (2) at least one property test.
- Errors: return typed results (`{ ok: true, value } | { ok: false, error }`) from core; throw only at the CLI edge.
- Commit messages: imperative, small commits, one task per commit, referencing the spec task number (e.g. `core: 2.3 unit conversion`).
