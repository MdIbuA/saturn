---
inclusion: fileMatch
fileMatchPattern: ["**/*.test.ts", "**/*.test.tsx", "packages/core/**"]
---

# Testing conventions

- Use vitest. Property tests use fast-check (`fc.assert(fc.property(...))`), at least 200 runs for core properties.
- Every correctness property in a spec's design.md maps to one property test, named after it
  (e.g. `describe('P1 unit round trip')`). Link the requirement number in a comment.
- Prefer properties over examples. Add an example test only to pin a known real-world case (cite the source in a comment).
- Generators live in `packages/core/src/__fixtures__/arbitraries.ts` and produce only clearly fake data.
- A failing property test is never "fixed" by weakening the property. Fix the code, or raise the question in the spec.
- Keep tests fast: the whole core suite under 10 seconds.
