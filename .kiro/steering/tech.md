---
inclusion: always
---

# Tech stack and constraints

## Stack
- **Language:** TypeScript everywhere (strict mode). Node 20+.
- **Monorepo:** pnpm workspaces.
  - `packages/core`: pure domain logic (schema, units, risk bands, dedupe, provenance). No I/O. The main property-test target.
  - `packages/ingest`: CLI that extracts records from PDFs and XRF CSVs into `data/staging.jsonl`, plus the review/merge step.
  - `packages/mcp`: MCP server (stdio) over `data/records.jsonl` using `@modelcontextprotocol/sdk`.
  - `apps/atlas`: Vite + React app: map, district view, record detail, supply-chain graph, and the `/field` logger route.
- **Validation:** zod schemas in `packages/core`; every boundary (file read, LLM output, form input) parses through them.
- **Tests:** vitest + fast-check. Property-based tests for every pure function in `packages/core`.
- **Map:** Leaflet via react-leaflet with OpenStreetMap tiles and proper attribution. No paid map keys.
- **PDF text:** `pdfjs-dist` (or `pdf-parse`) for text; keep page numbers for provenance.
- **LLM extraction:** Amazon Bedrock (Claude) or the Anthropic API, called only from `packages/ingest`, never from the browser.
  Output must be JSON that parses through the zod `DraftRecord` schema; reject anything that does not.
- **Data store (v1):** JSON Lines files in `data/`. The atlas is a static build that reads `records.jsonl` at build time.
  This keeps the demo fast, free and unbreakable.
- **Hosting:** AWS Amplify Hosting (static) for the atlas. Field submissions in v1 export a CSV that goes through ingest.

## Constraints
- No API keys in the frontend. Ever. Keys live in `.env` (gitignored) and are read only by `packages/ingest`.
- The app must work offline for the `/field` route (PWA, IndexedDB).
- Mobile first: usable at 360 px width.
- Keep dependencies few. Prefer the standard library and small, well-known packages.
- All money and time limits matter: the atlas must load in under 3 s on a mid-range phone on 4G.

## Commands (keep these working)
- `pnpm install`
- `pnpm test` runs all tests once.
- `pnpm validate:data` validates `data/records.jsonl` against the schema and integrity rules.
- `pnpm ingest <file>` extracts a source into `data/staging.jsonl`.
- `pnpm review` walks the staging queue; approved records merge into `data/records.jsonl`.
- `pnpm dev` runs the atlas locally.
- `pnpm build` builds everything.
