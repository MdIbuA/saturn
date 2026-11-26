# How Kiro built SATURN (Kiroween 2026 write-up)

Fill this in as you build. Judges read it to score "Technological Implementation". Be concrete: file paths,
screenshots, numbers, and the moments something was caught.

## Workflow in one paragraph
<!-- e.g. Planned the problem and first drafts of steering/specs with another assistant, then refined every spec in Kiro's
spec view and let Kiro implement all tasks. Say which Kiro surfaces you used (IDE, CLI, Web, Crew) and why. -->

## Spec-driven development
- Specs: `saturn-core-ingest`, `saturn-atlas`, `saturn-field-mcp` (`.kiro/specs/`).
- <!-- How EARS requirements mapped to correctness properties and tasks. What changed when you refined them in Kiro. -->
- <!-- Spec-driven vs vibe coding: one concrete example where the spec prevented a mistake. -->

## Steering
- Always on: `product.md`, `tech.md`, `structure.md`, `data-integrity.md`, `safety-and-ethics.md`.
- File-matched: `extraction.md` (ingest + sources), `ui-design.md` (apps), `testing.md` (tests + core).
- Manual: `kiroween-submission.md`.
- <!-- Which rule made the biggest difference to Kiro's output? Show a before/after. -->

## Agent hooks
| Hook | Trigger | What it automated | What it caught |
| --- | --- | --- | --- |
| `test-core-on-save.json` | PostFileSave on core | Property tests on every save | <!-- --> |
| `validate-data-on-save.json` | PostFileSave on data | Dataset validation | <!-- --> |
| `source-intake.json` | PostFileSave on sources/inbox | Kiro drafts records from a new source | <!-- --> |
| `integrity-review-on-stop.json` | Stop | Integrity and safety review of the session | <!-- --> |

## MCP
- Our own `saturn-atlas` server (`packages/mcp`, registered in `.kiro/settings/mcp.json`).
- <!-- How Kiro used it during development, e.g. drafting district summaries from verified data only. -->

## Property-based testing
| Property | Requirement | Bug it caught (if any) |
| --- | --- | --- |
| P1 Unit round trip | core 2.1, 2.3 | <!-- --> |
| P2 Measure separation | core 2.2 | <!-- --> |
| P4 Band monotonicity | core 3.4 | <!-- --> |
| P8 Merge idempotence | core 4.2 | <!-- --> |
| A1 Count conservation | atlas 2.2, 3.1 | <!-- --> |
| M1 Verified only | field-mcp 3.2 | <!-- --> |

## Numbers
- Verified records: <!-- -->  · Sources: <!-- -->  · Districts covered: <!-- -->  · Property tests: <!-- -->
