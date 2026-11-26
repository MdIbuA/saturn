---
inclusion: fileMatch
fileMatchPattern: ["packages/ingest/**", "sources/**"]
---

# How to extract records from a source

Applies when working on the ingest package or a file in `sources/`.

## Pipeline
1. **Read** the file. PDFs: extract text per page and keep page numbers. XRF CSV: read rows and map columns.
2. **Locate** every lead result: tables first, then figures with stated values, then text.
3. **Draft** one `DraftRecord` per sample or per reported summary row. If the source only gives a summary
   (e.g. "11% of 100 pots leached 200–300 µg/L"), create a summary record with `kind: "summary"`, sample count and range.
4. **Validate** each draft with the zod schema. Rejects go to `data/staging.rejects.jsonl` with the reason.
5. **Write** valid drafts to `data/staging.jsonl` as `unverified`.
6. **Move** the source file to `sources/processed/`.

## LLM prompt rules
- Give the model the page text and the JSON schema; ask for JSON only.
- Ask it to quote the exact snippet (max 200 characters) the value came from into `evidenceSnippet`, plus the page number.
- Tell it: if a value is unclear, leave it out and add a `note`. Never estimate.
- Temperature 0. Validate output; one retry with the validation error, then reject.

## XRF CSV mapping
- Common instrument exports include columns like `Pb`, `Pb +/-` (error), `Units`, `Reading No`, `Time`, `Sample`.
- Map `Pb` to `reportedValue`, `Units` to `reportedUnit`, `Pb +/-` to `uncertainty`, and label `method: "XRF"`.
- Values reported as `< LOD` set `belowDetectionLimit: true`.
