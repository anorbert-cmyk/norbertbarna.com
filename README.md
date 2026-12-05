# Norbert Barna - Portfolio Website

Self-hosted portfolio site (static HTML + a small Express server on Node 22), deployed on Railway.
English pages live at the root, Hungarian pages under `hu/`, German pages under `de/`
(entry page, three service pages, contact, privacy and the `de/wissen` articles; the case
studies, Works and About stay English and the German pages link them). Seven case studies:
Sportsgambit, Raiffeisen, Instructure, Bitpanda, OnRobot, Kineticare, Benker and Tulok Wood Art.

## 🚀 Deploy

### Railway (production)
Railway builds with Nixpacks on Node 22 (`nixpacks.toml`, `engines.node: 22.x`).

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login & deploy
railway login
railway init
railway up
```

### Docker
```bash
docker build -t portfolio .
docker run -p 3000:3000 portfolio
```

### Local Development
Requires Node 22.
```bash
npm install
npm start
# Open http://localhost:3000
```

## ✅ Checks
```bash
npm test   # Content, responsive, release, server, SEO and broken-link checks
npm run test:e2e  # Chromium scroll, layout, navigation, CLS and accessibility checks
```

## 📁 Structure
```
├── index.html          # Homepage
├── works.html          # Works page
├── about.html, contact.html, ai-integration.html, web-development.html, mvp-development.html, privacy.html, 404.html
├── work/               # Individual case studies
│   ├── sportsgambit.html
│   ├── raiffeisen.html
│   ├── instructure.html
│   ├── bitpanda.html
│   ├── onrobot.html
│   ├── tulok-wood-art.html
│   ├── kineticare.html
│   └── benker.html
├── hu/                 # Hungarian pages; hu/munka/ mirrors the 7 case studies
├── de/                 # German pages: index (/de), webentwicklung, ki-beratung-entwicklung, mvp-entwicklung, kontakt, datenschutz, wissen/
├── assets/             # All static assets
│   ├── css/
│   ├── js/             # First-party JS (content-hashed copies are what pages load)
│   │   └── vendor/     # GSAP 3.12.5 + ScrollTrigger, bundled locally (no CDN)
│   ├── fonts/          # Self-hosted Funnel Display + Inter
│   ├── images/
│   ├── videos/
│   └── icons/
├── docs/seo-keywords.md  # Keyword & long-tail strategy per page
├── scripts/check-*.mjs  # Site invariant checks (npm test)
├── tests/              # Playwright e2e (npm run test:e2e)
├── design.md           # Design authority
├── server.js           # Express server (clean URLs, redirects, security headers)
├── package.json        # Node.js config
├── Dockerfile          # Docker config (node:22-alpine)
├── nixpacks.toml       # Railway build (nodejs_22)
└── railway.json        # Railway config
```

## SEO planning and evidence

- [Candidate keyword map](docs/seo-keywords.md): current page topics and required demand validation.
- [Client acquisition, SEO/GEO and ChatGPT Ads plan](docs/client-acquisition-seo-geo-2026-09-04.md): enterprise-first EN/HU service strategy, evidence-led article briefs, implementation record and remaining gates.
- [Source-backed SEO research and execution plan, 2026-09-04](docs/seo-research-playbook-2026-09-04.md): Google, Semrush, Ahrefs, web.dev and Bing guidance applied to this portfolio; open live redirect issue, measurement requirements and acceptance checks.

These documents distinguish shipped code, observed live behavior and proposed work.
Passing local checks does not prove indexing, rankings or completed analytics setup.

## Writing (Írások): publishing an article

Articles live in `content/` as Markdown with a frontmatter block. The build
turns them into static pages; there is no CMS and no runtime rendering.

1. Add `content/<anything>.md`:

   ```markdown
   ---
   title: Mitől függ egy céges weboldal ára 2026-ban?
   description: A céges weboldal árát a cél, a tartalom, a funkciók, a nyelvek és az üzemeltetés határozza meg. Tényezőlista árajánlatkérés előtt.
   lang: hu
   slug: ceges-weboldal-ara
   date: 2026-10-21T20:00:00+02:00
   updated: 2026-10-21T20:00:00+02:00
   tags: [weboldal készítés, webfejlesztés, árajánlat]
   ---
   Body in Markdown: ## and ### headings, paragraphs, - and 1. lists,
   > quotes, **bold**, *italic*, `code`, [links](/path).
   ```

   - `title`: at most 60 characters; it is also the H1 and the schema headline.
   - `description`: 105-135 characters.
   - `lang`: `hu` publishes at `/hu/irasok/<slug>`, `en` at `/writing/<slug>`, `de` at `/de/wissen/<slug>`.
   - `date` / `updated`: first publication and last meaningful change, full date-time with timezone.
   - `tags`: 3-8 terms; they become meta keywords and RSS categories.
   - `draft: true` keeps the file in `content/` without publishing it (the
     frontmatter is still validated). Publishing = delete that line, set `date`
     and `updated` to the publication time, rebuild.
   - Optional: `pair` (the translation as `lang/slug`, for example `pair: de/was-kostet-eine-website`;
     a list when the article exists in all three languages; every pair must be reciprocal),
     `service` + `service_label` (related service page for the closing CTA),
     `cover` + `cover_alt` (a 1200x630 JPEG under `/assets/images/og/writing/`,
     used as the social preview).
   - A `## Gyakori kérdések` / `## Frequently asked questions` section with
     `###` questions becomes FAQPage schema, word for word.
   - Tables: an optional `: Caption text` line, a `| a | b |` header row, a
     `|---|---|` row, then body rows. Every table needs a caption (it is the
     table's accessible name): write the `: ` line in the article's language,
     or put the table directly under a `##`/`###` heading, whose text is then
     used. Directly under a heading the caption is read by screen readers
     only; anywhere else it shows above the table. The first cell of each
     body row is that row's header, so put the thing being compared there.
     Keep to three columns: from four columns on the table scrolls sideways
     on a phone (in a focusable, named region).

2. `npm run build:writing` writes the article, the list page, the RSS feed,
   the sitemap entries and the `llms.txt` Writing section. It first runs
   `scripts/build-nav.mjs`, which writes the shared navigation and footer
   columns (Services, Articles with the latest articles, the language menu)
   into every static page from `scripts/site-chrome.mjs`. Menu labels, the
   language list and the footer columns live only there: change them in
   `site-chrome.mjs` and run `npm run build:nav`.
3. `npm test` fails if a generated file is out of date or a page breaks a
   site invariant. Commit the Markdown and the generated files together.

Write from your own projects: no invented statistics, prices or clients
(`docs/seo-keywords.md`). A pair must be reciprocal; the build refuses a
one-sided pair, a duplicate slug, a description outside 105-135 characters
or a missing related-service page.

## URL conventions

- Canonical URLs are extension-less: `/works`, `/work/benker`, `/ai-integration`, `/web-development`, `/mvp-development`, `/hu/ai-tanacsadas-fejlesztes`, `/hu/webfejlesztes`, `/hu/mvp-fejlesztes`, `/de/webentwicklung`, `/de/ki-beratung-entwicklung`, `/de/mvp-entwicklung`, `/writing/<slug>`, `/hu/irasok/<slug>`, `/de/wissen/<slug>`.
- Language homes are directories served by explicit routes: `/hu` and `/de` (`hu/index.html`, `de/index.html`); `/de/` and `/de/index.html` 301 to `/de`.
- Every translated page declares its translation group as hreflang alternates (`en`, `hu`, `de` where they exist) with `x-default` on the English member; `scripts/service-pages.mjs` (`PAGE_GROUPS`) is the single source of the static groups, article pairs come from the `pair` frontmatter.
- German pages state that the work runs in English and Hungarian and that German enquiries are answered in English (checked by `scripts/check-client-seo.mjs`).
- `.html` variants and the old `/work/raiffesen` misspelling 301-redirect
  to the canonical URL (see `server.js`).
