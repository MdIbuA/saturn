# Implementation plan: SATURN field logger and MCP server

- [ ] 1. MCP server
  - [ ] 1.1 Scaffold `packages/mcp` with the SDK and stdio transport; load + validate records, keep verified only
    - _Requirements: 3.1, 3.2_
  - [ ] 1.2 Tools `search_records`, `get_record`, `district_summary`, `list_sources`
    - _Requirements: 3.1, 3.3_
  - [ ] 1.3 Property tests M1 (verified only) and M2 (provenance in every result)
    - _Requirements: 3.2_
  - [ ] 1.4 Confirm Kiro connects via `.kiro/settings/mcp.json`; use it once to draft a district summary for the README
    - _Requirements: 3.4_

- [ ] 2. Field logger
  - [ ] 2.1 `/field` route with PWA (service worker, manifest) and IndexedDB store
    - _Requirements: 1.1, 1.3_
  - [ ] 2.2 Three-step form; EXIF stripping via canvas re-encode; people-free photo prompt
    - _Requirements: 1.2, 1.5_
  - [ ] 2.3 Location precision step (district default)
    - _Requirements: 2.1, 2.2_
  - [ ] 2.4 CSV + `.meta.json` export compatible with `pnpm ingest`
    - _Requirements: 1.4_
  - [ ] 2.5 Property tests F1 (export round trip) and F2 (precision privacy)
    - _Requirements: 1.4, 2.2_

- [ ] 3. Kiro-powered intake
  - [ ] 3.1 Verify the source-intake hook fires; if not, recreate it in the Hooks panel with the File Create trigger
    - _Requirements: 4.1, 4.2_
