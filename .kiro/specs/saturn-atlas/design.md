# Design: SATURN atlas

## Architecture
- Vite + React + TypeScript, static build deployed on AWS Amplify Hosting.
- Build step reads `data/records.jsonl` and `data/thresholds.json`, validates them with `@saturn/core`, computes risk bands,
  and emits `public/atlas-data.json` (records + district aggregates). The browser never parses raw JSONL.
- Routing: `/` atlas, `/district/:state/:district`, `/record/:id`, `/supply-chain`, `/about`, `/field` (see field spec).
- State: URL search params are the single source of truth for filters (shareable views). No global store needed.
- Map: react-leaflet with marker clustering; OpenStreetMap tiles with attribution.
- District centroids: a small static JSON of district name to lat/lng, generated once from an openly licensed boundary
  dataset (record its licence in the About page). Matching uses normalised names with an explicit alias table.

## Components
| Component | Responsibility |
| --- | --- |
| `AtlasPage` | map + filter panel + summary counts |
| `FilterPanel` | product class/subtype, method, years, band, include-unverified toggle |
| `BandMarker` | shape + colour + accessible label per band |
| `DistrictPage` | aggregates, sources list, "no data" handling |
| `RecordPage` | full provenance view + report-a-problem link |
| `SupplyChainPage` | node-link graph from records with `supplyChain` links |
| `TrustBanner` | not-medical-advice note |

## Aggregation (in `@saturn/core`, pure, property-tested)
- `aggregateByDistrict(records)` → per district: sampleCount (sum of `sampleCount`), aboveCount, sources (unique), methods, years.
- Below-detection samples count as tested but never as above limit and never as zero in averages.

## Correctness properties
- **A1 Count conservation** (Req 2.2, 3.1): the sum of district `sampleCount` equals the sum over the filtered records.
- **A2 Filter monotonicity** (Req 2.1): adding a filter never increases any count.
- **A3 No data is not safe** (Req 3.2): a district with zero records never gets a band other than "no data".
- **A4 Vendor rule** (Req 4.4): rendering any record with `vendorNamedBySource: false` never outputs its vendor field.
- **A5 URL round trip** (Req 2.3): `parseFilters(serialiseFilters(f))` equals `f` for any valid filter set.

## Visual design
Follows `.kiro/steering/ui-design.md`: dark parchment, ♄ mark, molten amber accent for above-limit, greys otherwise, shapes per band.

## Testing
- Property tests A1–A5 (core + a render test for A4).
- Playwright smoke test: load atlas, apply a filter, open a district, open a record, follow the source link.
- Lighthouse run on the deployed URL (performance and accessibility targets).
