# Requirements: SATURN atlas (web app)

## Introduction
The atlas is what judges, researchers and the public see: a map and district view of verified lead findings in India,
each traceable to its source. It is a static Vite + React build that reads `data/records.jsonl` at build time.

## Requirement 1: Map of findings
**User story:** As a visitor, I want to see where lead has been found, so that I understand the scale and pattern.

### Acceptance criteria
1. WHEN the atlas loads THE system SHALL show a map of India with one marker or cluster per location of verified records.
2. THE system SHALL style each marker by risk band using shape and colour together (never colour alone).
3. WHEN a record has district precision THE system SHALL place it at the district centroid and label it "district-level location".
4. THE system SHALL show OpenStreetMap attribution at all times.
5. THE system SHALL show only `verified` records unless the user turns on "include unverified drafts", which marks them clearly.

## Requirement 2: Filters and counts
**User story:** As an analyst, I want to filter by product and method, so that I can focus on what I study.

### Acceptance criteria
1. THE system SHALL offer filters for product class, product subtype, method, year range and risk band.
2. WHEN a filter changes THE system SHALL update the map and the summary counts (samples, samples above cited limit,
   sources) within 200 ms for up to 5,000 records.
3. THE system SHALL encode the active filters in the URL so a view can be shared.

## Requirement 3: District view
**User story:** As a food-safety officer, I want a district summary, so that I can decide where to test next.

### Acceptance criteria
1. WHEN a user selects a district THE system SHALL show products tested, sample counts, counts above the cited limit, methods,
   years and the list of sources.
2. THE system SHALL show "no data" districts as no data, never as safe.

## Requirement 4: Record detail and provenance
**User story:** As a sceptical reader, I want to check any number at its source, so that I can trust the atlas.

### Acceptance criteria
1. WHEN a user opens a record THE system SHALL show reported value and unit, normalised value (or "not comparable" for
   leachate), method, sample count, year, location precision, source title, publisher, year, page, and the evidence snippet.
2. THE system SHALL link to the source URL.
3. THE system SHALL offer "Report a problem with this record", which opens a prefilled GitHub issue.
4. THE system SHALL show a vendor name only when `vendorNamedBySource` is true.

## Requirement 5: Supply-chain view
**User story:** As an investigator, I want to see how a contaminated product moves, so that I can find the point to intervene.

### Acceptance criteria
1. WHERE a source describes supply-chain links THE system SHALL show a node-link graph (e.g. mill → wholesaler → market) with each
   link citing its source.
2. THE system SHALL not infer links that no source states.

## Requirement 6: Trust, safety and accessibility
### Acceptance criteria
1. THE system SHALL show a persistent note that SATURN is not medical advice and does not certify any product as safe.
2. THE system SHALL meet WCAG AA contrast and be usable at 360 px width with 44 px tap targets.
3. THE system SHALL load the first view in under 3 s on a mid-range phone over 4G.
4. THE system SHALL include an About page with the problem, method, data rules, licence and all sources.
