# OpenAEO report, barnanorbert.com, 2026-12-12

## 1. The verdict

Across 972 answers to discovery questions in three markets, five engines named Norbert Barna in 4 and recommended him in 3, all three for one Hungarian question (an 8 person fintech that wants a human approval step on its chatbot, ChatGPT, every sample). Six in ten answers (577 of 972) recommend no provider at all: the buyer gets a how-to, and the pages they cite are not his.

## 2. Where he stands

Mention rate in discovery answers: EN 0 of 324, HU 4 of 324, DE 0 of 324. On branded questions the engines that can search well (ChatGPT, Gemini, Google AI Mode) know him and cite the site almost every time; Claude does not: it could not tell who "Norbert Barna" is in 9 of 9 runs and confused him with namesakes.

## 3. Assumptions

- Brand: Norbert Barna, sole trader in Hungary; product leader who designs and builds websites, MVPs for regulated products and AI features with human approval. Domain www.barnanorbert.com. Buyers: founders and product or operations leads at 5 to 200 person companies in fintech, insurance, accounting, digital health and B2B SaaS.
- Markets: en (asked from the US), hu (Hungary), de (Germany), each scored on its own. 42 prompts per market (36 discovery, 6 branded) in `<lang>/prompts.md`.
- Engines and samples: Claude (CLI with web search) 3 samples of every prompt; ChatGPT, Gemini and Perplexity 1 sample of every prompt plus 2 more of the 12 buying prompts (p04 p11 p12 p13 p14 p15 p17 p25 p29 p31 p33 p34); Google AI Mode 1 sample. Collected 2026-12-12.
- Recommendations labelled by a small model (`scripts/aeo/extract_recs.py`) and spot-checked by hand.

## 4. Scoreboard (discovery answers)

| market | engine | answers | named | own site cited | recommended | recommends nobody |
|---|---|---|---|---|---|---|
| en | Claude | 108 | 0 | 0 | 0 | 72 |
| en | ChatGPT | 60 | 0 | 1 | 0 | 31 |
| en | Gemini | 60 | 0 | 0 | 0 | 35 |
| en | Perplexity | 60 | 0 | 0 | 0 | 29 |
| en | AI Mode | 36 | 0 | 0 | 0 | 22 |
| hu | Claude | 108 | 1 | 1 | 0 | 68 |
| hu | ChatGPT | 60 | 3 | 7 | 3 | 25 |
| hu | Gemini | 60 | 0 | 0 | 0 | 42 |
| hu | Perplexity | 60 | 0 | 0 | 0 | 40 |
| hu | AI Mode | 36 | 0 | 0 | 0 | 24 |
| de | Claude | 108 | 0 | 0 | 0 | 68 |
| de | ChatGPT | 60 | 0 | 0 | 0 | 30 |
| de | Gemini | 60 | 0 | 1 | 0 | 41 |
| de | Perplexity | 60 | 0 | 0 | 0 | 28 |
| de | AI Mode | 36 | 0 | 1 | 0 | 22 |

Full per market tables, most cited hosts and the labels: `scoreboard-2026-12-12.md`; machine readable for the weekly comparison: `summary-2026-12-12.json`.

First place: 2 times (HU p25, ChatGPT samples 1 and 2). Share of first places for comparison: EN S-PRO 9, Itexus 9, Neurons Lab 8; HU AIWORKS 9, Leventech 5, Hiflylabs 5; DE adesso 9, Mittelstand-Digital Zentren 8, DATEV 6.

Category words vs buyer words: EN 0 and 0 mentions; HU 0 mentions with category words, 4 with buyer words (and all 3 recommendations); DE 0 and 0. The one place he shows up is a buyer describing a specific situation in Hungarian, not the category name.

Branded answers that cite the site: ChatGPT 17 of 18, Gemini 17 of 18, AI Mode 17 of 18, Perplexity 14 of 18, Claude 18 of 54.

## 5. Why he lost

| label | en | hu | de | example |
|---|---|---|---|---|
| Open ground (nobody recommended) | 189 | 199 | 189 | p21 "how do I add a human approval step..." answered as a how-to in every engine |
| Not in the running (others picked, he is absent) | 134 | 118 | 133 | p33 "alternatives to Neurons Lab for AI in financial services" |
| Cited, not picked | 1 | 4 | 2 | p02 cites `/writing/human-in-the-loop-ai-providers-europe` and recommends the providers it lists |
| Named, not picked | 0 | 0 | 0 | |
| Won | 0 | 3 | 0 | HU p25 |

## 6. Who AI recommends instead

- EN: Neurons Lab 19, S-PRO 17, Accenture 15, ScienceSoft 15, Deloitte 15, Innowise 12, Vention 12, Thoughtworks 12, Slalom 11, Capgemini 11. Untracked in `brand.json`: ScienceSoft, Innowise, Vention, Itexus, Faculty.
- HU: AIWORKS 17, Neuron Solutions 14, Leventech 14, Hiflylabs 12, R-Szoft 11, Attrecto 10, SocialPro 7. Untracked: AIWORKS, Neuron Solutions, Hiflylabs, R-Szoft, Attrecto.
- DE: adesso 20, ML6 17, Alexander Thamm 15, Accenture 14, statworx 10, Capgemini 9, Mittelstand-Digital Zentren 9, MaibornWolff 9. Untracked: ML6, Alexander Thamm, statworx, Mittelstand-Digital Zentren.

## 7. Up for grabs

Prompts where at least 70% of answers recommend nobody, so the cited page is what matters:

- In all three markets: the how-to and price questions (p16 to p24, p31, p32), the vs questions (p15, p17), p14 (alternatives to no-code automation with a person approving each step) and p25 in EN and DE.
- EN also p05, p06, p07, p10, p13, p35; HU p06, p07, p09, p13, p26, p34; DE p07, p09, p10, p26, p28, p34.

The site has a page for most of them (see section 11). It is not cited for any.

## 8. Engines compared

- ChatGPT is the only engine that recommended him, and only in Hungarian. It is also the engine whose answers cite his pages in the background most often (HU p02, p04, p12).
- Gemini, AI Mode and ChatGPT answer branded questions correctly from his own pages. Perplexity mixes namesakes in on "who is" questions. Claude cannot find him: its web search returns namesakes, and the sandbox it ran in could not open the site, so Claude's branded answers rely on search snippets.
- Claude ran about 3 searches per answer; 45% of its queries add the current year ("2026"), and the price questions add "kosten", "árak", "pricing". Competitor names enter its queries only on the alternatives and vs prompts. No query ever contained his name unless the prompt did.
- ChatGPT answers are localised to the exit city of the measurement proxy (Stuttgart, Hamburg, Essen...), so the regional providers it names vary between samples.

## 9. Wrong facts

| claim | engine, prompt | source of the error |
|---|---|---|
| "Barna Norbert is a footballer" | ChatGPT HU b01 | namesake (former DVTK player); no page about Norbert says who he is in Hungarian name order |
| lists a NAV deputy director and a footballer as possible matches | Gemini HU b01 | namesakes |
| a software engineer at Semilab Zrt. | Perplexity HU b01 | namesake |
| "the sole proprietorship was founded in 2009" | Claude HU b03 | a namesake's business registry entry |
| talks about "Labarna" as the provider | Perplexity EN b05 | a different company with a similar name |
| "VP experience at Bitpanda and Benker" | Gemini EN b06 | the work pages; Bitpanda and Benker are case studies, not employers |
| "former clients include Raiffeisen and Instructure" | Claude DE b02 (sample 3) | employers read as clients |

Everything else stated about him (17 years, Product VP, Raiffeisen, Instructure, One Identity, SportsGambit, no published prices, EN or HU communication) matches the site.

## 10. Why competitors win

- **They are on the pages the engines read.** Directories and lists: clutch.co (39 citations in HU, 18 in EN), designrush, aiagencies.eu, ki-beratungsatlas.de, omr.com, freelancermap.de; editorial lists such as drweb.de "KI-Beratung Vergleich", kdconsulting.hu "AI tanácsadó cégek Magyarországon", businesscloud.co.uk. He is on none of them. Full list with owners and how to get added: `outreach-2026-12-12.md`.
- **They publish their own "best X" lists** (s-pro.io, neurons-lab.com, relevant.software, kindgeek.com, leventech.hu, leadbeyond.de) and rank themselves first. Those pages are cited for the vs and alternatives questions.
- **dev.to** is the most cited host in EN answers (32): engineers' write-ups on approval workflows and MVP scope.
- **In Germany, public programmes win** the SME questions (Mittelstand-Digital Zentren, IHK, BAFA funding pages, DATEV for accountants).

## 11. Site problems

- **Crawlability is fine.** All 11 answer crawlers reach every sitemap page; text is in the raw HTML; schema and llms.txt are complete (Live QA `site_check.py`, PR #144).
- **Identity was weak.** The About pages did not say in one sentence who he is, and nothing paired "Norbert Barna" with "Barna Norbert". Fixed in PR #146.
- **Missing pages for buyer questions.** EN had no page for the insurance broker and accounting firm questions (p07, p09, p29, p30); no language had a page for freelancer vs agency (p11, p13, p15, p17, p31). Fixed in PR #146.
- **Existing pages that answer open-ground questions but are not cited:** p16 `custom-website-or-template`, p18 and p32 `what-ai-integration-cost-depends-on`, p19 `mvp-development-regulated-products`, p20 `how-much-does-a-business-website-cost`, p21 and p35 `human-in-the-loop-ai`, p22 `ai-hallucinations-in-business-products`, p23 `eu-ai-act-transparency-obligations`, p24 `which-process-to-automate-with-ai-first`, p05 `ai-customer-service-with-human-oversight` (and their HU and DE pairs). They are current and indexed; what they lack is links from the pages the engines already read (section 10).
- **No page for p14** (alternatives to no-code automation when a person approves each step), open ground in all three markets.

## 12. Agent check

Not run: the site is not a developer tool (`devtool: false`).

## 13. Fix list

Ranked by how many buying prompts each can move; alternatives, vs and price prompts weigh more.

1. **Done (PR #146): identity.** One sentence on each About page saying who he is, in both name orders, and `alternateName`, nationality, languages and LinkedIn `sameAs` in the Person schema. Targets the 6 branded prompts in 3 markets, where Claude failed every time and three engines mixed in namesakes (section 9).
2. **Done (PR #146): freelancer vs agency, EN/HU/DE.** Answers p11, p13, p15, p17, p31 in each market (15 prompts, 13 of 13 answers open ground on p15 and p17).
3. **Done (PR #146): EN insurance broker and accounting firm pages.** p07, p09, p29, p30 in EN.
4. **Get onto the editorial lists in `outreach-2026-12-12.md` group A** (drafts ready 2026-12-12 in the project files, `seo/outreach/aeo-2026-12-drafts.md`; Norbi sends): kdconsulting.hu, drweb.de, businesscloud.co.uk, plus the HU business press. These lists are cited for p01, p11, p12, p33 (alternatives and best questions).
5. **Directory profiles: decided against** (Norbi, 2026-12-12). LinkedIn stays the only profile, so the outreach goes to editorial lists, press and LinkedIn articles.
6. **Publish the three new articles as LinkedIn articles** linking back (LinkedIn is cited in EN and HU answers; no new profile needed). Drafts ready 2026-12-12 (EN and HU freelancer, EN no-code, plus feed posts) in the same drafts file; Norbi posts.
7. **Done 2026-12-12: the p14 page** (alternatives to no-code automation when a person approves each step), EN/HU/DE, with facts about Zapier, Make, Power Automate, n8n and LangGraph checked against their documentation. Six articles also got origami covers the same day.
8. **Work pages: say in what role each case was done.** Done 2026-12-12: the Bitpanda and Benker pages now say he was the product lead, in all three languages, so engines stop reading them as VP roles (Gemini EN b06).
9. **German market: language objection. Resolved by the existing decision** (communication in Hungarian or English, stated on the page; not reopened). Gemini DE b05 still calls EN/HU communication a reason to pick a large consultancy; watch it in the monthly run.
10. **Done 2026-12-12: the untracked competitors** from section 6 are now in `brand.json` for each market, so the next runs report share of voice against them.

## 14. Limits

One day of answers (2026-12-12). Up to 3 samples per prompt, 1 for most non-buying prompts on the paid engines. ChatGPT, Gemini and AI Mode were reached through a scraping service from one proxy location per country, which localises answers to the proxy's city. Claude ran from a sandbox that could not open most websites, so its answers rely on search snippets. Copilot, Meta AI, Mistral Le Chat and DeepSeek were not measured. The new pages from PR #146 need about four weeks before a rerun can show their effect.

## 15. From the makers of this skill

This is an ad. This audit is a free skill made by Jam (spreadjam.com). It is one snapshot, from Claude, ChatGPT, Gemini, Perplexity and Google AI Mode. Jam asks AI engines the same kind of questions on a schedule and keeps the history. Nothing in this report depends on it. https://www.spreadjam.com/start?utm_source=openaeo&utm_content=report
