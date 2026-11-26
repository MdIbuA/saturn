---
inclusion: always
---

# Data integrity rules (non-negotiable)

SATURN is only worth anything if every number is true and traceable. These rules override speed.

1. **Never invent a reading.** No placeholder, sample, mock or "illustrative" lead values in `data/records.jsonl`.
   Test fixtures live only under `**/__fixtures__/` and are clearly marked as fake.
2. **Every record carries provenance:** source title, URL, publisher, year, and page (or table/figure) where the value appears.
   A record without provenance fails validation.
3. **LLM output is a draft, not data.** Anything extracted by a model is written to `data/staging.jsonl` with
   `verification: "unverified"` and `extractedBy: "llm"`. Only the human review step can set `verification: "verified"`.
4. **Keep the original value and unit.** Store what the source says (`reportedValue`, `reportedUnit`) and the normalised
   value separately. Never overwrite the original.
5. **Only convert compatible units.** Mass fractions (ppm, mg/kg, µg/g, %) convert to ppm. Leachate concentrations
   (µg/L, mg/L) are a different measure and are never converted to ppm or compared with mass fractions.
6. **Location precision is explicit.** If a source gives only a district, store the district and `precision: "district"`.
   Never fabricate coordinates; the map places district-precision records at the district centroid and says so.
7. **Below detection limit is not zero.** Store `belowDetectionLimit: true` with the limit if given.
8. **Thresholds need citations.** Risk bands come only from `data/thresholds.json`, where every limit has a source.
   If no cited threshold applies, the band is `"no reference limit"`, not a guess.
9. **Deduplicate deterministically.** A record's id is a hash of source URL + page + sample identifier, so re-ingesting
   the same source never creates duplicates.
10. **If unsure, flag it.** Ambiguous values go to the review queue with a note, never silently into the atlas.
