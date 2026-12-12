# OpenAEO audit data

The audit method is the vendored OpenAEO skill (`.claude/skills/openaeo/SKILL.md`, from github.com/wespreadjam/openaeo, MIT). This folder holds its data for barnanorbert.com. The older fixed measurement in `docs/aeo/` (126 questions, `scripts/aeo-score.mjs`) stays as it is; this set is the OpenAEO one, with category and buyer words split and recommendations scored by hand.

## Layout

Each language is its own market (OpenAEO case study "multilingual market": pooled numbers hide a weak language).

```
docs/aeo/openaeo/<lang>/          en (asked from the US), hu (Hungary), de (Germany)
  brand.json                       brand, aliases, competitors tracked in that market
  prompts.md                       24 discovery prompts (never name the brand) + 5 branded (b01..b05)
  answers/<engine>/<id>.md         one answer per file, cited URLs at the end
  results.json                     score_answers.py output with the hand-filled "recommended" lists
docs/aeo/openaeo/report.md         the report and the ranked fix list
```

Engines: `claude` (Claude Code CLI with web search, run from an empty temp folder, no project or user instructions), `chatgpt` (consumer app, logged out, web search on, via Monid `cloro /chatgpt/ask`), `perplexity` (Sonar via Monid `dataforseo /ai/perplexity-response`), `aimode` (Google AI Mode via Monid `litescrape /google/ai-mode`). One sample per prompt and engine.

## Rerun

Same prompts, same engines, same way of asking, into `answers-<date>/<engine>/`. Then:

```
python3 -I .claude/skills/openaeo/scripts/score_answers.py docs/aeo/openaeo/<lang> --answers docs/aeo/openaeo/<lang>/answers-<date>
```

Fill every `recommended` list in the new `results-answers-<date>.json` (brands the answer presents as a good choice, in order, `[]` for none), run the script again, and compare with `results.json`. Give a content change four weeks before judging it.
