# GitHub Repository Setup

## Add Repository Description

Go to https://github.com/MdIbuA/kiroween/settings and add:

**Description:**
```
♄ SATURN — An open atlas of lead contamination in India. Every test traceable to its source. Built with Kiro for Kiroween 2026 (Frankenstein category).
```

**Website:**
```
https://kiro.dev
```

**Topics (add these tags):**
```
kiroween
kiroween2026
hackathon
lead-testing
public-health
india
data-integrity
property-based-testing
typescript
pnpm
zod
vitest
kiro
```

## Or Use GitHub CLI

If you have `gh` installed:

```bash
gh repo edit MdIbuA/kiroween \
  --description "♄ SATURN — An open atlas of lead contamination in India. Every test traceable to its source. Built with Kiro for Kiroween 2026." \
  --homepage "https://kiro.dev" \
  --add-topic "kiroween,kiroween2026,hackathon,lead-testing,public-health,india,data-integrity,property-based-testing,typescript"
```

## Repository Settings Checklist

- [x] Public repository
- [x] MIT License
- [ ] Description added
- [ ] Topics/tags added
- [ ] Website set to kiro.dev
- [ ] About section visible
- [ ] Issues enabled (for "Report a problem" feature)
- [ ] Discussions disabled (not needed)
- [ ] Wiki disabled (using docs/ instead)
- [ ] Projects disabled (using .kiro/specs/tasks.md)
