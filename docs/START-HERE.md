# Start here: building SATURN with Kiro in 8 days

Today is Thu 26 Nov 2026. Deadline: **Sat 5 Dec 2026, 3:30 AM IST** (Fri 4 Dec, 2:00 PM PT).
Target: **submit Fri 4 Dec evening IST.**

## Before you write any code (tonight or Fri morning)
1. Request Kiro credits on the Devpost Resources tab. Deadline: 1 Dec 12:00 PT = **Wed 2 Dec, 1:30 AM IST**.
2. Create a public GitHub repo `saturn`, push this starter, add the MIT licence so it shows in the About section.
3. Email Pure Earth India (see `docs/SOURCES-SEED.md`). One line: "What data problem slows your lead testing most?"
4. Open the repo in Kiro. Open each steering file and each spec, read them, and **edit them in your own words**
   wherever you disagree. Kiro's spec view lets you refine requirements and design before running tasks.

## Honesty note (important for judging and for you)
These steering files and specs were drafted with Claude as a planning starting point. Kiroween requires the project to
be built with Kiro. So: refine the specs in Kiro, then let Kiro implement every task. In `docs/KIROWEEN.md`, say plainly
that you planned with another assistant and built with Kiro. Judges reward a clear, honest workflow story.

## Day by day
| Day | Goal | Kiro work |
| --- | --- | --- |
| Fri 27 Nov | Monorepo + core schema + units | Spec `saturn-core-ingest` tasks 1–2; watch the test hook fire |
| Sat 28 Nov | Risk bands, identity, merge, validation | Tasks 3–5; all property tests P1–P9 green |
| Sun 29 Nov | XRF import + PDF extraction + review | Tasks 6–8; drop the first real source into `sources/inbox/` |
| Mon 30 Nov | Real data | Task 9: ingest and hand-verify the seed sources. Aim for 100+ verified records |
| Tue 1 Dec | Atlas map, filters, district + record pages | Spec `saturn-atlas` tasks 1–4 |
| Wed 2 Dec | MCP server, field logger, deploy to Amplify | Spec `saturn-field-mcp` tasks 1–2; atlas task 7 |
| Thu 3 Dec | Polish, Lighthouse, About page; demo video; write-up | Atlas task 6; `docs/DEMO-SCRIPT.md`; `docs/KIROWEEN.md` |
| Fri 4 Dec | Blog post, social post, final checks, **submit** | Steering `kiroween-submission.md` checklist |

## Cut order if you fall behind
1. Supply-chain page (atlas task 5)
2. Field logger PWA (keep a simple CSV form instead)
3. PDF extraction (hand-enter the seed records through the review tool)

**Never cut:** property tests, real verified data, provenance on every record, the demo video.

## Kiro features to show off (keep notes as you go for the write-up)
- **Specs:** three specs with EARS requirements and correctness properties tied to property tests.
- **Steering:** always-on integrity and safety rules; fileMatch rules for ingest, UI and tests; a manual submission checklist.
- **Hooks:** tests on save, data validation on save, Kiro drafting records when a source lands in `sources/inbox/`,
  and an integrity review whenever the agent stops.
- **MCP:** your own `saturn-atlas` server registered in `.kiro/settings/mcp.json`, used by Kiro to draft district summaries.
- **Property-based testing:** P1–P10, A1–A5, F1–F2, M1–M2. Screenshot a property test catching a real bug.
- Write down every moment a hook or property test caught something. Those moments are your write-up.
