# Design: SATURN field logger and MCP server

## Field logger
- Route `/field` inside `apps/atlas`; `vite-plugin-pwa` for the service worker and manifest.
- Storage: IndexedDB via the small `idb` package. One object store `entries`, keyed by a client-side UUID.
- Steps: (1) photo (optional, `<input type="file" accept="image/*" capture="environment">`, re-encoded through a canvas
  to drop EXIF) → (2) product + reading → (3) location precision (district by default; point needs a second tap).
- Export: CSV in the same column names the XRF importer accepts (`Sample`, `Pb`, `Units`, `Method`, `State`, `District`,
  `Lat`, `Lng`, `Time`) plus a `.meta.json` sidecar (team name, year, notes). Photos export as a zip beside the CSV.

## MCP server (`packages/mcp`)
- `@modelcontextprotocol/sdk`, stdio transport, Node 20.
- Loads `data/records.jsonl` once at start; validates with `@saturn/core`; keeps only `verified` records.
- Tools and outputs:
| Tool | Input | Output |
| --- | --- | --- |
| `search_records` | filters (all optional) | up to 50 records, each with id, product, value + unit, band, location, source url + page |
| `get_record` | id | full record or "not found" |
| `district_summary` | state, district | aggregates from `aggregateByDistrict` + sources |
| `list_sources` | none | unique sources with record counts |

## Kiro-powered intake
- Hook `saturn-source-intake.json` (PostFileSave on `sources/inbox/`) asks the agent to run `pnpm ingest <file>`,
  then summarise drafts and point to `pnpm review`. If files dropped from outside Kiro do not fire it, add the same hook in
  the Kiro Hooks panel with the File Create trigger.

## Correctness properties
- **F1 Export round trip** (Req 1.4): for any valid logger entry, export → `xrf.ts` import produces a draft with the same
  product, value, unit and location precision.
- **F2 Precision privacy** (Req 2.2): for any entry with district precision, the exported row has empty Lat/Lng.
- **M1 Verified only** (Req 3.2): for any dataset mixing verified and unverified records, no MCP tool returns an unverified one.
- **M2 Provenance in every result** (Req 3.2): every record object returned by any tool includes source url and page.

## Testing
- Property tests F1, F2, M1, M2.
- Manual offline test: airplane mode, log three samples, reload, export.
