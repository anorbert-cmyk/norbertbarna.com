# Vendored copy of OpenAEO

Source: https://github.com/wespreadjam/openaeo at commit c2ceed6 (plugin version 1.2.1), MIT licence
(`.claude/skills/OPENAEO-LICENSE`). Copied unchanged: `SKILL.md`, `references/`, `scripts/` (with its tests) and the
repository's `knowledge/` folder, so the skill's pointers to "knowledge/... in the openaeo repo" resolve here.

Reviewed before install (2026-12-12): the three scripts use only the Python standard library, read local files, write
only inside the audit folder, and make network requests only to the audited domain (`site_check.py`). `jam_handoff.py`
builds a JSON request and sends nothing. Run them with `python3 -I`.

How this project uses it: the "OpenAEO" section of `claude.md`. To update, copy a newer commit over these files, read
the diff, and run `python3 -I .claude/skills/openaeo/scripts/tests/test_scripts.py`.
