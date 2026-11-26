---
inclusion: always
---

# Product: SATURN — the lead hunter

Alchemists called lead "Saturn". Lead poisoning is still called *saturnism*.
SATURN makes invisible lead exposure visible.

## The problem
- Around 1 in 3 children worldwide has blood lead at or above 5 µg/dL; over 275 million of them are in India.
- Lead damages children's brains permanently and drives adult heart disease.
- The sources (adulterated spices, aluminium cookware, informal battery recycling, paint) are known, but the
  test results that prove *where* lead is are scattered across PDFs, papers and slide decks. Nobody can see the pattern.
- Bangladesh removed lead from turmeric (47% of samples in 2019 to 0% in 2021) once detection was tied to enforcement.
  Detection plus data leads to action.

## What SATURN does
1. **Ingest**: turns published lead test results (PDF reports, papers, XRF instrument CSV exports) into structured,
   source-linked records. An LLM drafts records; a human verifies them.
2. **Atlas**: a live map and district view of where lead has been found, in what products, by which method, with the
   source one click away.
3. **Supply-chain view**: follows a product from mill to wholesaler to market where sources describe it.
4. **Field logger**: an offline-first phone tool for logging new samples (photo, GPS, reading) into the review queue.
5. **MCP server**: lets researchers and Kiro itself query the atlas.

## Users (in order of priority)
1. NGO and research field teams who test products (e.g. Pure Earth India).
2. Food-safety officers deciding where to test next.
3. Journalists and the public who want to know what has been found near them.

## Non-goals
- Not a medical tool. SATURN never says a food or pot is "safe" and never gives treatment advice.
- Not a vendor blacklist. It never names a vendor or brand unless the cited source already did.

## Scope for Kiroween (8 days)
- Geography: India only. Product classes: spices and cookware only (battery sites as stretch).
- A few hundred verified records beat thousands of unverified ones.

## Success looks like
- Every record on screen traces to a source URL and page.
- A new PDF dropped into `sources/inbox/` becomes reviewed records through a Kiro hook.
- Demo works end to end on a phone and a laptop.
