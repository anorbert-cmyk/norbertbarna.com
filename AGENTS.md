# AGENTS.md

This repository is a static hiring portfolio.

1. Read `design.md` before changing layout, type, color, copy, or IA.
   That file is the design authority (Vercel `design.md` loop: guidance,
   stylesheet, deterministic checks).
2. Use existing class names documented there. Do not add a parallel design
   system, a third type family, or Vercel/Geist chrome.
3. Do not generate images, palettes, wordmarks, or UI screenshots outside the
   explicit user-approved decorative artwork exceptions in `design.md`.
   Never generate product evidence or replace the shipped palette.
4. Keep Funnel Display + Inter and the shipped case colors.
5. Mechanical rules live in `scripts/check-design.mjs` plus the existing
   `scripts/check-*.mjs` suite. If a correction repeats, encode it — do not
   only patch the page.
6. After CSS edits, re-hash `assets/css/responsive.css` (and `case-motion.css` /
   `animations.js` if those changed) and update page references.
7. Answer engine visibility follows the vendored OpenAEO skill
   (`.claude/skills/openaeo/`, see the "OpenAEO" section of `claude.md`):
   `scripts/check-aeo.mjs` runs in `npm test`, Live QA runs `site_check.py`
   weekly, and every new or changed article, service page or case study
   passes the OpenAEO content review checklist before it is committed.
