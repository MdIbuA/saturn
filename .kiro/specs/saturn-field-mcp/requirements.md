# Requirements: SATURN field logger and MCP server

## Introduction
Two ways in and out of the atlas besides the web map: an offline-first phone logger for field teams, whose exports feed
the same ingest and review pipeline, and an MCP server that lets researchers (and Kiro) query verified data.

## Requirement 1: Offline field logging
**User story:** As a field team member in a market with poor signal, I want to log samples offline, so that nothing is lost.

### Acceptance criteria
1. THE `/field` route SHALL work offline after first load (installable PWA with a service worker).
2. WHEN a user logs a sample THE system SHALL capture: product class and subtype, label text (optional), reading value and unit
   or "sent to lab", method, photo of the product (optional), and location at the precision the user chooses.
3. THE system SHALL store entries in IndexedDB until exported.
4. WHEN the user exports THE system SHALL produce a CSV plus `.meta.json` sidecar that `pnpm ingest` accepts.
5. THE system SHALL strip EXIF data from photos and SHALL ask the user to photograph only the product, not people.

## Requirement 2: Location privacy
### Acceptance criteria
1. THE system SHALL default location precision to `district` and require an explicit choice for `point`.
2. WHEN precision is `district` THE system SHALL store only state and district, not coordinates.

## Requirement 3: MCP server
**User story:** As a researcher using an AI assistant, I want to query SATURN in plain language, so that I can find evidence fast.

### Acceptance criteria
1. THE system SHALL expose an MCP server over stdio with tools:
   `search_records` (filters: productClass, subtype, state, district, method, yearFrom, yearTo, band),
   `get_record` (by id), `district_summary` (state, district), `list_sources`.
2. THE MCP server SHALL return only verified records and include source url and page in every result.
3. IF a query matches nothing THEN THE server SHALL say so and SHALL NOT fabricate results.
4. THE server SHALL be registered in `.kiro/settings/mcp.json` so Kiro can use it during development.

## Requirement 4: Kiro-powered source intake
**User story:** As a contributor, I want to drop a new source into the repo and have Kiro draft records, so that the atlas grows.

### Acceptance criteria
1. WHEN a PDF or CSV is added to `sources/inbox/` THE workflow SHALL run ingest and summarise the drafts for review.
2. THE workflow SHALL never mark drafts verified.
