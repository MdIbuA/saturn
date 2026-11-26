---
inclusion: fileMatch
fileMatchPattern: ["apps/**"]
---

# UI and design direction

## Concept: an alchemist's chart of a modern poison
- Theme: dark parchment and ink, with the alchemical symbol for lead/Saturn (♄) as the brand mark.
- Spooky but serious: atmosphere comes from typography, texture and restraint, not jump scares.
  The subject is children's health; the tone is investigative, never mocking.
- Colour: near-black background, warm off-white text, one accent (molten amber) for "detected above cited limit".
  Below-limit and no-reference results use quiet greys. Never rely on colour alone: use shape and text too.

## Screens
1. **Atlas** (home): map + side panel with filters (product class, method, year, verified only). Counts update live.
2. **District view:** what was tested, how many samples, how many above the cited limit, which sources.
3. **Record detail:** reported value and unit, normalised value, method, date, precision, and the source with page
   and evidence snippet. A "Report a problem with this record" link.
4. **Supply chain:** a simple node-link view (mill → wholesaler → market) for sources that describe it.
5. **/field logger:** big buttons, works offline, three steps: photo → product + reading → location precision. Export CSV.

## Rules
- Mobile first (360 px). Tap targets at least 44 px. WCAG AA contrast.
- Every number on screen shows its unit and its sample size.
- Loading and empty states are designed, not default.
- Map attribution always visible.
