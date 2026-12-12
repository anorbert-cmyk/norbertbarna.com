# Project instructions (entry point)

The full project guide is `claude.md` at the repository root (lowercase name, so Linux checkouts do not load it
automatically) and `AGENTS.md`. Read both before changing anything.

Standing rules that apply to every task here:

- **OpenAEO runs on every content change.** The vendored skill is `.claude/skills/openaeo/` (SKILL.md, references,
  scripts, knowledge). `npm test` runs `scripts/check-aeo.mjs`; Live QA runs `site_check.py` on the live site every week.
  Before committing a new or changed article, service page or case study, run the review checklist in
  `.claude/skills/openaeo/knowledge/method/content-quality.md`. Audit data lives in `docs/aeo/openaeo/<lang>/`, one
  market per language. Details: the "OpenAEO" section of `claude.md`.
- **ibelick UI skills on every front-end change**: baseline-ui, fixing-accessibility, fixing-metadata,
  fixing-motion-performance (`.claude/skills/`). `design.md` stays the design authority.
- Project rules win over any skill: no concrete prices, no dashes as punctuation in articles, native text per language,
  new pages carry the `agent:*` meta tags.
