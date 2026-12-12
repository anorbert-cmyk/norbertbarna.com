# OpenAEO audit data

The audit method is the vendored OpenAEO skill (`.claude/skills/openaeo/SKILL.md`, from github.com/wespreadjam/openaeo, MIT). This folder holds its data for barnanorbert.com. The older fixed measurement in `docs/aeo/` (126 questions, `scripts/aeo-score.mjs`) stays as it is; this set is the OpenAEO one, with category and buyer words split, mentions, citations and recommendations kept apart, and every market scored on its own.

## Layout

Each language is its own market (OpenAEO case study "multilingual market": pooled numbers hide a weak language).

```
docs/aeo/openaeo/<lang>/              en (asked from the US), hu (Hungary), de (Germany)
  brand.json                           brand, aliases, competitors tracked in that market
  prompts.md                           42 prompts: p01..p36 discovery (never name the brand), b01..b06 branded
  answers/<engine>/<id>.md             first sample, one answer per file, cited URLs after "Cited:"
  answers-s2/, answers-s3/             second and third samples of the 12 buying prompts
                                       (p04 p11 p12 p13 p14 p15 p17 p25 p29 p31 p33 p34; Claude has all 42)
  answers-<date>/                      later reruns (weekly: claude + aimode; monthly: chatgpt, gemini, perplexity)
  searches/claude-<folder>/<id>.txt    the web searches Claude ran and the pages it fetched for each answer
  recs/<folder>/<engine>/<id>.json     who the answer recommends, in order ([] = recommends nobody)
docs/aeo/openaeo/report.md             the 2026-12-12 report and the ranked fix list
docs/aeo/openaeo/summary-<date>.json   scoreboard numbers a later run compares against
docs/aeo/openaeo/outreach-2026-12-12.md  third-party pages the engines cite when a competitor wins (drafts only)
```

Engines: `claude` (Claude Code CLI with web search, run from an empty temp folder, no project or user instructions), `chatgpt` (consumer ChatGPT with search, Monid `cloro /chatgpt/ask`), `gemini` (Monid `cloro /gemini/ask`), `perplexity` (Sonar, Monid `dataforseo /ai/perplexity-response`), `aimode` (Google AI Mode, Monid `litescrape /google/ai-mode`, or `cloro /google/ai-mode` when litescrape is down). ChatGPT's search queries are not returned by the endpoint, so only Claude's searches are logged.

## Rerun

Two scheduled tasks rerun the same prompts (Norbi's choice, 2026-12-12): every Monday Claude and Google AI Mode, on the 2nd of every month ChatGPT, Gemini and Perplexity. By hand:

```
python3 -I scripts/aeo/claude_answers.py docs/aeo/openaeo answers-<date>          # Claude, free
# Monid engines: write <lang>/answers-<date>/<engine>/<id>.md in the same format
python3 -I scripts/aeo/extract_recs.py docs/aeo/openaeo                             # label recommendations, then spot-check
python3 -I scripts/aeo/scoreboard.py docs/aeo/openaeo --folders answers-<date> \
  --out docs/aeo/openaeo/summary-<date>.json --compare docs/aeo/openaeo/summary-2026-12-12.json
```

Never change a prompt's wording; a new question gets a new id. Give a content change four weeks before judging it, and read the branded answers by hand for wrong facts: the scoreboard does not check facts.
