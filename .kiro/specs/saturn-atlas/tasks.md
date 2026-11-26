# Implementation plan: SATURN atlas

- [ ] 1. Scaffold `apps/atlas` (Vite + React + TS, react-router, react-leaflet) and the build-time data step
  - emit `public/atlas-data.json` from validated records
  - _Requirements: 1.1, 6.3_

- [ ] 2. Aggregation in core
  - [ ] 2.1 `aggregateByDistrict`, `applyFilters`, `serialiseFilters` / `parseFilters`
    - _Requirements: 2.1, 2.2, 2.3, 3.1_
  - [ ] 2.2 Property tests A1 (count conservation), A2 (filter monotonicity), A3 (no data is not safe), A5 (URL round trip)
    - _Requirements: 2.2, 2.3, 3.2_

- [ ] 3. Atlas page
  - [ ] 3.1 Map with clustered `BandMarker`s, attribution, district-centroid labelling
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  - [ ] 3.2 `FilterPanel` + live summary counts + include-unverified toggle
    - _Requirements: 1.5, 2.1, 2.2_

- [ ] 4. District and record pages
  - [ ] 4.1 `DistrictPage` with sources list and no-data state
    - _Requirements: 3.1, 3.2_
  - [ ] 4.2 `RecordPage` with full provenance, source link, report-a-problem issue link
    - _Requirements: 4.1, 4.2, 4.3_
  - [ ] 4.3 Vendor rule render test (A4)
    - _Requirements: 4.4_

- [ ] 5. Supply-chain page (stretch: only if a seed source describes links)
  - _Requirements: 5.1, 5.2_

- [ ] 6. Trust, accessibility, performance
  - [ ] 6.1 `TrustBanner`, About page with method, data rules, licence, sources
    - _Requirements: 6.1, 6.4_
  - [ ] 6.2 Contrast, 360 px layout, tap targets; Lighthouse pass
    - _Requirements: 6.2, 6.3_

- [ ] 7. Deploy to Amplify Hosting; Playwright smoke test against the live URL
  - _Requirements: 6.3_
