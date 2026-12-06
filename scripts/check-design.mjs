#!/usr/bin/env node
/**
 * Deterministic checks for design.md.
 * Judgment stays in design.md. These catch mechanical failures that have
 * already been named there.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CONTACT_PAGES, DE_WORK_PAGES, EXTENDED_SERVICE_PAGES, HU_WORK_PAGES, PRIVACY_PAGES, SERVICE_PAGES, SITE_COPY, languageOf } from "./service-pages.mjs";
import { exposesInbox } from "./private-inbox.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WORK = readdirSync(join(ROOT, "work"))
  .filter((name) => name.endsWith(".html"))
  .map((name) => name.replace(/\.html$/, ""));

let failures = 0;
const fail = (message) => {
  failures += 1;
  console.error(`FAIL: ${message}`);
};
// NN/g audit (owner request, 2026-10-06): every project action is a link to
// the contact form in the page language. No page or script opens a mail app.
const PROJECT_CONTACT = Object.fromEntries(Object.entries(SITE_COPY).map(([lang, copy]) => [lang, { label: copy.project, href: copy.contact }]));
// Footer copy per language (design.md: the Product VP line, the copyright, the
// chosen dark-close headline and the consent button of the AI footer).
const FOOTER_LEDE = {
  en: "Product VP. I lead AI products in regulated finance and high-trust systems.",
  hu: "Product VP vagyok, AI-termékeket vezetek szabályozott pénzügyi és magas bizalmi igényű rendszerekben.",
  de: "Product VP. Ich leite KI-Produkte im regulierten Finanzwesen und in Systemen mit hohen Anforderungen an Vertrauen.",
};
const COPYRIGHT = { en: "© 2026 Norbert Barna", hu: "© 2026 Barna Norbert", de: "© 2026 Norbert Barna" };
const AI_FOOTER_TITLE = {
  en: /<h2\b[^>]*id="footer-title"[^>]*>Let’s build<br>what’s next\.<\/h2>/,
  hu: /<h2\b[^>]*id="footer-title"[^>]*>Építsük meg,<br>ami következik\.<\/h2>/,
  de: /<h2\b[^>]*id="footer-title"[^>]*>Bauen wir,<br>was als Nächstes kommt\.<\/h2>/,
};
const CONSENT_BUTTON = { en: "Analytics settings", hu: "Analitikai beállítások", de: "Analyse-Einstellungen" };
const contactButtons = (html) => [...html.matchAll(/(<a\b[^>]*class="[^"]*\bfooter-email\b[^"]*"[^>]*>)([\s\S]*?)<\/a>/g)];
// A service page's main content repeats the project action after the use
// cases and the working chapter (UX audit 2026-10-22), so `repeats` allows
// several links there; every one of them keeps the same destination and label.
function checkProjectContact(html, scope, language = "en", allowAiArrow = false, repeats = false) {
  const links = contactButtons(html);
  const copy = PROJECT_CONTACT[language];
  if (/<button\b[^>]*\bfooter-email\b/.test(html)) fail(`${scope}: FakeEmailLink: the project action must not reopen a mail button`);
  if (repeats ? links.length < 1 : links.length !== 1) {
    fail(`${scope}: expected ${repeats ? "at least one" : "one"} project-contact link (got ${links.length})`);
    return;
  }
  for (const [, tag, text] of links) {
    if (!tag.includes(`href="${copy.href}"`)) fail(`${scope}: the project action must lead to ${copy.href}`);
    // The chosen AI action alone includes a decorative, accessibility-hidden arrow.
    const label = allowAiArrow ? text.replace(/<span aria-hidden="true">→<\/span>$/, "").trim() : text.trim();
    if (label !== copy.label) fail(`${scope}: project contact must say “${copy.label}”`);
  }
}

const home = readFileSync(join(ROOT, "index.html"), "utf8");
const works = readFileSync(join(ROOT, "works.html"), "utf8");
const css = readFileSync(join(ROOT, "assets/css/responsive.css"), "utf8");
const editorialCss = readFileSync(join(ROOT, "assets/css/editorial-sections.css"), "utf8");
const story = readFileSync(join(ROOT, "about.html"), "utf8");
const storyCss = readFileSync(join(ROOT, "assets/css/story.css"), "utf8");
const projectCss = readFileSync(join(ROOT, "assets/css/project-index.css"), "utf8");
const design = readFileSync(join(ROOT, "design.md"), "utf8");
const raiffeisen = readFileSync(join(ROOT, "work/raiffeisen.html"), "utf8");
const instructure = readFileSync(join(ROOT, "work/instructure.html"), "utf8");

// iOS paints the northeast glyph as a blue emoji tile. Check the complete
// served page inventory plus editable CSS/JS, not retired content-hash copies.
{
  // The writing directories exist only while an article is published.
  const pages = ["", "work", "hu", "hu/munka", "hu/irasok", "writing", "de", "de/arbeit", "de/wissen"].filter((directory) => existsSync(join(ROOT, directory))).flatMap((directory) =>
    readdirSync(join(ROOT, directory))
      .filter((name) => name.endsWith(".html"))
      .map((name) => join(directory, name))
  );
  const sources = ["assets/css", "assets/js"].flatMap((directory) =>
    readdirSync(join(ROOT, directory))
      .filter((name) => /\.(?:css|js)$/.test(name) && !/\.[a-f0-9]{12}\.(?:css|js)$/.test(name))
      .map((name) => join(directory, name))
  );
  const northeastGlyph = /[\u2197\u279a\u2b08]|&#(?:0*8599|x0*2197);?|&(?:nearr|nearrow|UpperRightArrow);|\\(?:u\{0*2197\}|u2197|0*2197)(?![a-f0-9])/i;
  for (const file of [...pages, ...sources]) {
    const source = readFileSync(join(ROOT, file), "utf8");
    if (northeastGlyph.test(source)) {
      fail(`${file}: replace northeast-arrow emoji with a destination-specific monochrome SVG or the text label alone`);
    }
    if (!file.endsWith(".html")) continue;
    for (const [icon, tag] of source.matchAll(/(<svg\b[^>]*class="[^"]*\blink-icon\b[^"]*"[^>]*>)[\s\S]*?<\/svg>/g)) {
      if (!/\baria-hidden="true"/.test(tag) || !/\bfocusable="false"/.test(tag) ||
          !/\b(?:fill|stroke)="currentColor"/.test(icon)) {
        fail(`${file}: link icons must inherit the label ink and remain decorative, without a tab stop`);
      }
    }
  }
}

const titles = (html) =>
  [...html.matchAll(/<a[^>]*class="work-title"[^>]*href="\/work\/([^"]+)"/g)].map((m) => m[1]);

const homeOrder = titles(home);
const worksOrder = titles(works);
const hiring = ["raiffeisen", "instructure", "bitpanda", "benker", "sportsgambit", "kineticare", "onrobot", "tulok-wood-art"];

const caseHero = (html) => html.match(/class="case-hero-shot"[^>]*>/)?.[0] || "";

if (home.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() !== "Product VP") {
  fail("home H1 must be Product VP, not the name and not Design Lead");
}
if ((home.match(/<h1\b/g) || []).length !== 1) {
  fail("home must keep exactly one H1");
}
// The removed solicitation must not return as visible copy, metadata,
// a hidden DOM node, an HTML comment or structured data.
if (/open for engagements|open to client engagements|I[’']m open for enterprise/i.test(home)) {
  fail("home must not restore the removed company-solicitation copy, including hidden source text");
}
if (!home.includes('class="hero-kicker">Norbert Barna')) {
  fail("home fold must name Norbert Barna in the kicker");
}
if (!/class="hero-work-link"[^>]*href="\/works"/.test(home)) {
  fail("home CTA must go to /works");
}
const homeMast = home.slice(
  home.indexOf('<header class="home-banner-section"'),
  home.indexOf("</header>") + "</header>".length
);
// Protect the original scene's semantics and fallback. Browser checks verify
// the rendered letter stage, interactions and contrast.
if (!/class="home-mast-sculpture"[^>]*aria-hidden="true"/.test(homeMast) ||
    !/class="home-mast-canvas"/.test(homeMast) || !/class="home-mast-fallback"/.test(homeMast)) {
  fail("home opening must include a decorative WebGL scene and its SVG fallback outside the reading content");
}
if (/hero-proof|insights-feed|Canvas Career|hero-proof-caption/.test(homeMast)) {
  fail("CanvasFold: homepage header must not ship a product screenshot");
}
if ([...homeMast.matchAll(/<img\b[^>]*src="([^"]+)"/g)].some((match) => !/(?:NB|hero-lettering|hero-chevron|hero-gate)\.svg$/.test(match[1]))) {
  fail("homepage opening artwork may only use original lettering/sculpture SVGs, never generated product evidence");
}
if (/footer-col-title">Work|footer-copyright|© 2026 Norbert Barna/.test(homeMast)) {
  fail("home mast is not a footer clone: no Work column or copyright");
}
if (/home-banner-outcomes/.test(home) === false) {
  fail("home fold must keep the selected-experience rail");
}
if (/4M\+|Redesigning banking for/.test(home)) {
  fail("do not replace live work copy with invented mock one-liners");
}
const homeNav = home.slice(home.indexOf('class="navbar'), home.indexOf("<main"));
if (!/class="nav-link[^"]*"[^>]*href="\/works">Works<\/a>/.test(homeNav)) {
  fail("home top bar must keep the Works text link");
}
if (!/class="footer-contact-link"/.test(homeNav) || !/linkedin\.com\/in\/barna-norbert/.test(homeNav)) {
  fail("home top bar must keep the LinkedIn destination");
}
if (!/<a\b[^>]*href="\/contact">Contact<\/a>/.test(homeNav) || /footer-email/.test(homeNav)) {
  fail("home top bar: one Contact link is the only contact entry (NN/g contact-us guideline)");
}
if (/href="[^"]*mailto:/.test(homeNav) || exposesInbox(homeNav)) {
  fail("MailtoInHtml: home Email must not expose mailto or the address");
}
if (!/class="home-nav-monogram"[^>]*>NB<\/span>/.test(homeNav) ||
    !/class="home-nav-label">LinkedIn<\/span>/.test(homeNav)) {
  fail("home top bar must use the NB / Works / LinkedIn / Email text treatment");
}
if (!/body\.home \.navbar \.nav-logo-wrap[\s\S]{0,200}min-width:\s*44px[\s\S]{0,80}min-height:\s*44px/.test(css)) {
  fail("home NB monogram hit-area must stay at least 44×44");
}
if (!/class="home-mast-proof-chips"/.test(homeMast) ||
    !/Multi-country banking/.test(homeMast) || !/Enterprise EdTech AI/.test(homeMast)) {
  fail("home mast must keep the two truthful screenshot-directed proof chips");
}
for (const employer of ["BlackRock", "Instructure", "Raiffeisen", "Bitpanda", "Balabit"]) {
  if (!new RegExp(`home-highlight-company[^>]*>${employer}<`).test(homeMast)) {
    fail(`home mast experience rail is missing ${employer}`);
  }
}
if (/\$52M\+|1\.8\s*(?:→|-&gt;)\s*4\.8|VERSION B/i.test(homeMast)) {
  fail("home mast must not copy unsupported numbers or design annotations from the reference image");
}
if (JSON.stringify(homeOrder) !== JSON.stringify(hiring.slice(0, 6))) {
  fail(`home selected-work order is ${homeOrder.join(", ")} (must be hiring 1–6 incl. Kineticare)`);
}
if (homeOrder.length < 6) {
  fail("home selected work must include Kineticare (hiring 1–6)");
}
if (JSON.stringify(worksOrder) !== JSON.stringify(hiring)) {
  fail(`/works order is ${worksOrder.join(", ")}`);
}
const worksLd = works.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
if (worksLd) {
  const items = JSON.parse(worksLd).mainEntity?.itemListElement || [];
  const ldOrder = [...items].sort((a, b) => a.position - b.position).map((item) =>
    String(item.url || "").replace("https://www.barnanorbert.com/work/", "")
  );
  if (JSON.stringify(ldOrder) !== JSON.stringify(hiring)) {
    fail(`DualIndex: /works JSON-LD ItemList is ${ldOrder.join(", ")}`);
  }
}
// The corridor stands the chevron as a still, never the flat gate and never a
// second live scene: the owner asked for the object's shape there, then asked
// for the moving object to be left out. The home hero is the only running scene.
{
  const about = readFileSync(join(ROOT, "about.html"), "utf8");
  if (/class="story-sculpture"[^>]*hero-(?:final|gate)/.test(about)) {
    fail("/about must stand the chevron in its corridor, not the flat gate");
  }
  if (/data-glass-|hero-scene\.js|story-sculpture-canvas/.test(about)) {
    fail("/about must stand a still, not run the live scene");
  }
  const scene = readFileSync(join(ROOT, "assets/js/hero-scene.js"), "utf8");
  if (/home-mast/.test(scene)) {
    fail("hero-scene.js must not reach for one stage's class names");
  }
  const others = [
    "works.html", "privacy.html", "ai-integration.html", "web-development.html", "mvp-development.html",
    "hu/ai-tanacsadas-fejlesztes.html", "hu/webfejlesztes.html", "hu/mvp-fejlesztes.html", "hu/adatvedelem.html",
    "de/index.html", "de/ki-beratung-entwicklung.html", "de/webentwicklung.html", "de/mvp-entwicklung.html", "de/datenschutz.html",
    ...WORK.map((slug) => `work/${slug}.html`),
  ];
  for (const page of others) {
    if (/page-chevron-mark|story-sculpture/.test(readFileSync(join(ROOT, page), "utf8"))) {
      fail(`${page}: the corridor sculpture belongs to Story in Motion alone`);
    }
  }
}
if (!/"jobTitle": "Product VP"/.test(home)) {
  fail("JobTitleDrift: home JSON-LD jobTitle must match the footer Product VP line");
}
const homeLdRaw = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
let homeLd;
try {
  homeLd = JSON.parse(homeLdRaw);
} catch {
  homeLd = null;
  fail("home JSON-LD must parse");
}
if (homeLd?.["@type"] !== "ProfilePage" || homeLd?.name !== "Norbert Barna, Product VP") {
  fail("JobTitleDrift: ProfilePage name must be Norbert Barna, Product VP");
}
if (homeLd?.mainEntity?.["@type"] !== "Person" || homeLd?.mainEntity?.name !== "Norbert Barna") {
  fail("JobTitleDrift: Person name must be Norbert Barna, not a job title");
}
if (homeLd?.mainEntity?.image || homeLd?.primaryImageOfPage?.["@type"] !== "ImageObject") {
  fail("PreviewIdentityMixup: decorative artwork belongs to the page ImageObject, not the Person profile image");
}
const homeServices = home.match(/<section\b[^>]*class="home-service-section\b[^>]*>[\s\S]*?<\/section>/)?.[0] || "";
if (!homeServices || /footer-email|hero-work-link|footer-cta|linkedin\.com/.test(homeServices)) {
  fail("home services must remain a professional overview without the removed engagement actions");
}
if (contactButtons(home).length !== 1) {
  fail("home keeps its project action in the footer only; the menu carries Contact");
}
// Review round 1 (2026-10-23): the home intro sets naturally (a hard break
// orphaned "features" / "őket."), the decorative domain strip is never a Tab
// stop, and no link carries a list-item role (ARIA in HTML forbids it).
for (const page of ["index.html", "hu/index.html"]) {
  const html = readFileSync(join(ROOT, page), "utf8");
  if (/class="home-banner-subtitle"[^>]*>[^<]*<br\b/.test(html)) {
    fail(`${page}: OrphanBreak: the home intro statement must not carry a forced <br>; let the 30ch measure set it`);
  }
  if (/class="home-about-marquee-area"/.test(html) &&
      !/<div\b[^>]*aria-hidden="true"[^>]*tabindex="-1"[^>]*class="home-about-marquee-area"/.test(html)) {
    fail(`${page}: the decorative domain strip scrolls on compact, so it needs tabindex="-1" next to aria-hidden`);
  }
  if (/<a\b[^>]*role="listitem"/.test(html)) {
    fail(`${page}: role="listitem" is not allowed on a link; use a real list or drop the list roles`);
  }
  if (/<br\s*\/?>/.test(html.match(/class="home-service-card-title"[^>]*>[\s\S]*?<\/h3>/g)?.join("") || "")) {
    fail(`${page}: service titles wrap on their own measure, never on a forced break`);
  }
}
const homeHead = home.slice(0, home.indexOf("</head>"));
if (/AI Product Design Lead|product design lead/i.test(homeHead)) {
  fail("JobTitleDrift: home title, meta and JSON-LD must not say Design Lead");
}
if (works.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() !== "Selected work") {
  fail("TitleDrift: /works H1 must be Selected work");
}
const llms = readFileSync(join(ROOT, "llms.txt"), "utf8");
const llmsOpener = llms.split("\n").slice(0, 6).join("\n");
if (!/Product VP/.test(llmsOpener) || /product design leader/i.test(llmsOpener)) {
  fail("llms.txt opener must lead with Product VP, not product design leader");
}
if (/These aren.t mockups/i.test(works)) fail("/works still has the defensive manifesto");
if (!works.includes("Hungarian product")) fail("Kineticare card must flag the Hungarian product");
if ((works.match(/class="work-card-summary"/g) || []).length !== 8) fail("Every Works row needs its factual project summary");
if (/Alexandra|1\.500,00 EUR|1,8→4\.8|\$52M/i.test(works)) {
  fail("FakePII: /works must not invent balances, names, or metrics");
}
if (!/landscape row composition/.test(design) || !/Editorial footer/.test(design)) fail("design.md must document the user-selected editorial list and footer");
if (/RowClearfixHole/.test(design) === false) {
  fail("design.md must name the RowClearfixHole anti-pattern");
}
if (/The Value Provided|Gain insights through user interviews/i.test(home)) {
  fail("template about copy returned");
}
if (/Professional<br\s*\/?>Experience/.test(home)) fail("Professional experience heading is still jammed");

if (!/Funnel Display/.test(design) || !/\bInter\b/.test(design)) {
  fail("design.md must lock Funnel Display and Inter");
}
// Header stability (2026-10-22): every Inter or Funnel Display stack names its
// metric-matched local fallback right after the web face, so the swap from the
// system font to the loaded face cannot move the navigation or reflow copy.
{
  const fontsCss = readFileSync(join(ROOT, "assets/css/fonts.css"), "utf8");
  for (const family of ["Inter Fallback", "Funnel Display Fallback"]) {
    if (!new RegExp(`font-family:\\s*'${family}'[\\s\\S]{0,400}?size-adjust:`).test(fontsCss)) {
      fail(`fonts.css must declare the metric-matched ${family} face`);
    }
  }
  const styleSources = readdirSync(join(ROOT, "assets/css"))
    .filter((name) => name.endsWith(".css") && !/\.[0-9a-f]{12}\.css$/.test(name) && name !== "fonts.css")
    .map((name) => [`assets/css/${name}`, readFileSync(join(ROOT, "assets/css", name), "utf8")]);
  for (const page of ["404.html", "hu/404.html", "de/404.html"]) styleSources.push([page, readFileSync(join(ROOT, page), "utf8")]);
  for (const [name, source] of styleSources) {
    for (const match of source.matchAll(/(["']?)(Inter|Funnel Display)\1\s*,\s*(?!\s*["']?\2 Fallback)[^;}]*/g)) {
      fail(`${name}: "${match[0].trim()}" must list "${match[2]} Fallback" right after ${match[2]}`);
    }
  }
}
if (/AIDecor/.test(design) === false) fail("design.md must name the AIDecor anti-pattern");
if (/EmptyFold/.test(design) === false) fail("design.md must name the EmptyFold anti-pattern");
if (/CroppedProduct/.test(design) === false) fail("design.md must name the CroppedProduct anti-pattern");
if (/TemplateVoice/.test(design) === false) fail("design.md must name the TemplateVoice anti-pattern");
if (/HeadlineDrift/.test(design) === false) fail("design.md must name the HeadlineDrift anti-pattern");
if (/ClippedChip/.test(design) === false) fail("design.md must name the ClippedChip anti-pattern");
if (/WorksDomainChip/.test(design) === false) fail("design.md must name the WorksDomainChip anti-pattern");
if (/BlogFooterCTA/.test(design) === false) fail("design.md must name the BlogFooterCTA anti-pattern");
if (/Marquee/.test(design) === false) fail("design.md must name the Marquee anti-pattern");
if (/TightAwardVideo/.test(design) === false) fail("design.md must name the TightAwardVideo anti-pattern");
if (/YellowDuneSlab/.test(design) === false) fail("design.md must name the YellowDuneSlab anti-pattern");
if (/SausageBand/.test(design) === false) fail("design.md must name the SausageBand anti-pattern");
if (/YellowBalloon/.test(design) === false) fail("design.md must name the YellowBalloon anti-pattern");
if (/HardMeshSeam/.test(design) === false) fail("design.md must name the HardMeshSeam anti-pattern");
if (/FlatDuneGrain/.test(design) === false) fail("design.md must name the FlatDuneGrain anti-pattern");
if (/SaaSFooter/.test(design) === false) fail("design.md must name the SaaSFooter anti-pattern");
if (/FogGrain/.test(design) === false) fail("design.md must name the FogGrain anti-pattern");
if (/NavyFlood/.test(design) === false) fail("design.md must name the NavyFlood anti-pattern");
if (/NeonMeshYellow/.test(design) === false) fail("design.md must name the NeonMeshYellow anti-pattern");
if (/BrightMeshLilac/.test(design) === false) fail("design.md must name the BrightMeshLilac anti-pattern");
if (/FooterBackToTop/.test(design) === false) fail("design.md must name the FooterBackToTop anti-pattern");
if (/LinkedInHitSquare/.test(design) === false) fail("design.md must name the LinkedInHitSquare anti-pattern");
if (/FilledEmailPill/.test(design) === false) fail("design.md must name the FilledEmailPill anti-pattern");
if (/ContactColumn/.test(design) === false) fail("design.md must name the ContactColumn anti-pattern");
if (/MailtoInHtml/.test(design) === false) fail("design.md must name the MailtoInHtml anti-pattern");
if (/FakeEmailLink/.test(design) === false) fail("design.md must name the FakeEmailLink anti-pattern");
if (/CompactMeshClip/.test(design) === false) fail("design.md must name the CompactMeshClip anti-pattern");
if (/CanvasFold/.test(design) === false) fail("design.md must name the CanvasFold anti-pattern");
if (!/immersive|folded sculpture/i.test(design)) fail("design.md must document the new immersive opening");
if (/GiantWorkCards/.test(design) === false) fail("design.md must name the GiantWorkCards anti-pattern");
if (/FooterHitSteal/.test(design) === false) fail("design.md must name the FooterHitSteal anti-pattern");
if (/footer-mesh/.test(design) === false) fail("design.md must document footer-mesh");
if (/home-mast/.test(design) === false) fail("design.md must document the home mast");
if (/footer-dunes/.test(design) === false) fail("design.md must reject footer-dunes by name");
if (!/CoverPoster/.test(design) || !/FigmaLeftover/.test(design) || !/TrackedBody/.test(design)) {
  fail("design.md must name CoverPoster, FigmaLeftover, and TrackedBody");
}
if (!/InkOnNight/.test(design) || !/MotionCover/.test(design)) {
  fail("design.md must name InkOnNight and MotionCover");
}
if (/GrainWash/.test(design) === false) fail("design.md must name the GrainWash anti-pattern");
if (/JobTitleDrift/.test(design) === false) fail("design.md must name the JobTitleDrift anti-pattern");
if (/MeshParallaxCircus/.test(design) === false) fail("design.md must name the MeshParallaxCircus anti-pattern");
if (/BareWorkSlug/.test(design) === false) fail("design.md must name the BareWorkSlug anti-pattern");
if (/DualHome/.test(design) === false) fail("design.md must name the DualHome anti-pattern");
if (/TitleDrift/.test(design) === false) fail("design.md must name the TitleDrift anti-pattern");
if (/InventedSocial/.test(design) === false) fail("design.md must name the InventedSocial anti-pattern");

if (!/\.case-hero-shot[\s\S]{0,240}object-fit:\s*contain/.test(css)) {
  fail("product crops must use object-fit contain");
}
if (!/\.nav-menu\.site-nav-menu[\s\S]{0,80}background:\s*#fff/.test(css)) {
  fail("mobile menu must be an opaque fill");
}
if (!/\.case-motion-rail[\s\S]{0,40}display:\s*none\s*!important/.test(css)) {
  fail("PROJECT FLOW rail is not hidden");
}
if (!/\.case-toc ol[\s\S]{0,80}flex-wrap:\s*wrap/.test(css)) fail("case TOC must wrap");
if (!/\.home-mast \.home-banner-title\s*\{[^}]*font-family:\s*Inter,\s*"Inter Fallback",\s*sans-serif/.test(css)) {
  fail("home H1 must retain the existing Inter face through text reflow; Funnel remains the case/section display family");
}
if (!/\.home-banner-content-wrap[\s\S]{0,120}--ink/.test(css)) {
  fail("home outcomes must stay ink on paper after leaving the .black wrap");
}
if (!/\.banner-section\.gambit:not\(\.kineticare-hero\) \.banner-text[\s\S]{0,80}#111/.test(css)) {
  fail("SportsGambit ink dek must not paint Kineticare");
}
if (!/\.kineticare-hero \.banner-text[\s\S]{0,80}#fff/.test(css)) {
  fail("InkOnNight: Kineticare dek must be white on the dark field");
}
if (!/\.case-facts dd[\s\S]{0,80}overflow-wrap:\s*anywhere/.test(css)) {
  fail("MotionCover: fact values must wrap instead of clipping");
}

// Locked header: one sticky white bar, 64/56, 1px #e6e8e9. No Motion control.
if (!/\.navbar\s*\{[\s\S]{0,200}position:\s*sticky/.test(css)) {
  fail("header lock: .navbar must be sticky");
}
if (!/\.navbar\s*\{[\s\S]{0,300}border-bottom:\s*1px solid #e6e8e9/.test(css) ||
    !/\.navbar\s*\{[\s\S]{0,300}background:\s*#fff/.test(css)) {
  fail("header lock: .navbar must be a white bar with a 1px #e6e8e9 border");
}
if (!/\.navbar \.nav-wrap,\s*\.navbar \.nav-wrap\.dark\s*\{[\s\S]{0,120}min-height:\s*64px/.test(css)) {
  fail("header lock: desktop bar height must be 64px");
}
if (!/@media\s*\(max-width:\s*991px\)[\s\S]*?\.navbar \.nav-wrap,\s*\.navbar \.nav-wrap\.dark\s*\{[\s\S]{0,120}min-height:\s*56px/.test(css)) {
  fail("header lock: compact bar height must be 56px");
}
if (/data-motion-toggle/.test(home + works + css) || /site-motion-toggle/.test(home + works)) {
  fail("MotionNav: the Motion control must not appear on home or /works");
}
if (!/body\.home \.navbar[^{]*\{[^}]*position:\s*fixed/.test(css) ||
    !/\.home-mast-baseline/.test(css) || !/class="home-mast-scroll"[^>]*href="#home-introduction"/.test(home)) {
  fail("immersive opening needs its distributed utility header and native lower-edge scroll action");
}
if (!/\.work-list[\s\S]{0,200}flex-direction:\s*column/.test(css)) {
  fail("home selected work must be a stacked row list");
}
if (/#works[\s\S]{0,400}work-grid/.test(home) || /class="work-image-wrap"/.test(home)) {
  fail("home selected work must retain one ordered row list, separate from the /works grid");
}
if ((home.match(/class="work-row"/g) || []).length !== 6) {
  fail("home selected work must retain all six project rows");
}
if (!/class="home-mast-track"/.test(homeMast) || !/class="home-mast-display"[^>]*aria-hidden="true"/.test(homeMast)) {
  fail("home morph needs a native scroll track and a decorative display title alongside the semantic H1");
}
if (!(home.indexOf('id="works"') > home.indexOf("</header>") && home.indexOf('id="works"') < home.indexOf('class="home-about-section"'))) {
  fail("Selected work must follow the home opening before About");
}
// The selected 03/04 storyboard now also owns the complete /works index.
if (!/class="works-index"/.test(works) || (works.match(/class="work-row"/g) || []).length !== 8 || /class="work-card"/.test(works)) {
  fail("Works must use eight landscape editorial rows in the existing hiring order");
}
for (const [page, html, count] of [["index.html", home, 6], ["works.html", works, 8]]) {
  const thumbs = [...html.matchAll(/<img\b[^>]*class="work-row-thumb"[^>]*>/g)].map(m => m[0]);
  if (thumbs.length !== count) fail(`${page}: each project needs its own geometric artwork`);
  const sources = [];
  for (const thumb of thumbs) {
    const src = thumb.match(/src="([^"]+)"/)?.[1] || "";
    sources.push(src);
    if (!/alt=""/.test(thumb) || !/aria-hidden="true"/.test(thumb)) fail(`${page}: project art is decorative, not fabricated product evidence`);
    if (!/assets\/images\/geometry\/[a-z-]+\.960\.webp$/.test(src) || !existsSync(join(ROOT, src))) fail(`${page}: missing dedicated geometric asset ${src}`);
    const candidates = [...(thumb.match(/srcset="([^"]+)"/)?.[1] || "").matchAll(/(assets\/images\/geometry\/[a-z-]+\.(480|960|1600)\.webp) (\d+)w/g)];
    if (candidates.length !== 3) fail(`${page}: geometric art needs all three responsive widths`);
    for (const [, path, width, descriptor] of candidates) {
      if (width !== descriptor || !existsSync(join(ROOT, path))) fail(`${page}: invalid artwork candidate ${path}`);
      else if (statSync(join(ROOT, path)).size > 150000) fail(`${page}: decorative art exceeds the 150kB per-variant budget`);
    }
  }
  if (new Set(sources).size !== count) fail(`${page}: project geometries must be unique`);
}
if (!/aspect-ratio:\s*2\.4/.test(projectCss) || !/body\.works-index \.work-row/.test(projectCss)) fail("Complete work index must share the landscape row vocabulary");
if (/\.home-work-card-wrap\.top-space[\s\S]{0,80}margin-top:\s*1\d{2}px/.test(css)) {
  fail("StaggerHole: the 140px stagger offset must not return");
}
if (!/\.work-grid::before[\s\S]{0,160}content:\s*none/.test(css)) {
  fail("RowClearfixHole: /works grid must disable the base .layout-row clearfix pseudos");
}
if (!/--site-readable:\s*720px/.test(css)) {
  fail("body lock: reading measure must be 720px");
}

const raiffeisenHero = caseHero(raiffeisen);
if (!/student/.test(raiffeisenHero) || /banking-experience/.test(raiffeisenHero)) {
  fail("Raiffeisen fold must use complete phone frames (student), not the CoverPoster cluster");
}
const instructureHero = caseHero(instructure);
if (!/insights-feed/.test(instructureHero) || /Data Insights|data-insights/.test(instructureHero)) {
  fail("FigmaLeftover: Instructure fold must not use Data Insights.png");
}
const instMontage = css.match(/\.inst-bg-video\.mobile \.background-video > video\s*\{([^}]+)\}/)?.[1] || "";
if (!/inset:\s*0/.test(instMontage) || !/z-index:\s*0/.test(instMontage) ||
    /inset:\s*-100%/.test(instMontage) || /z-index:\s*-100/.test(instMontage)) {
  fail("HiddenMontage: Instructure video must fill the 16:9 frame (inset 0, z-index 0)");
}

// Existing editorial routes share this footer. About and the two AI service
// pages have explicitly selected navy closings, checked separately below.
// Shared editorial footer: lilac field, geometric art, native contacts, Work only.
// No Contact column, no form, no sitemap, no Ironclad dunes, no
// back-to-top on the copyright row. Mail href is assembled on click.
const footerPages = ["index.html", "works.html", ...WORK.map((slug) => `work/${slug}.html`), ...PRIVACY_PAGES, ...CONTACT_PAGES,
  "hu/index.html", "hu/munkak.html", ...HU_WORK_PAGES, "de/arbeiten.html", ...DE_WORK_PAGES];
const footerCanon = footerPages.map((page) => {
  const html = readFileSync(join(ROOT, page), "utf8");
  const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>") + 9);
  // The contact page's own project link carries aria-current; compare the rest.
  // The Services and Articles columns come from site-chrome.mjs per language
  // (build-nav checks them); compare the rest of the footer here.
  const sameAssets = footer.replaceAll(/(?:\.\.\/|\/)assets\//g, "assets/").replace(/ aria-current="page"/g, "")
    .replace(/<div class="footer-col footer-col-(?:services|articles)">[\s\S]*?<\/ul><\/div>/g, "");
  // A Hungarian or German page carries the same footer in its language (owner,
  // 2026-10-06: switching language changes everything). Compare its structure, not its words.
  return languageOf(page) === "en" ? sameAssets : footerStructure(sameAssets);
});
function footerStructure(footer) {
  return footer.replace(/\s(?:lang|hreflang|aria-label|title)="[^"]*"/g, "").replace(/>[^<]*</g, "><")
    .replace(/href="\/(?:hu\/munka|de\/arbeit)\//g, 'href="/work/').replace(/href="\/(?:hu|de)"/g, 'href="/"')
    .replace(/href="\/(?:hu\/munkak|de\/arbeiten)"/g, 'href="/works"').replace(/href="\/(?:hu\/kapcsolat|de\/kontakt)"/g, 'href="/contact"')
    .replace(/href="\/(?:hu\/adatvedelem|de\/datenschutz)"/g, 'href="/privacy"').replace(/\saria-current="page"/g, "");
}
if (new Set(footerCanon.filter((_, index) => languageOf(footerPages[index]) === "en")).size !== 1 ||
    footerCanon.some((footer, index) => languageOf(footerPages[index]) !== "en" && footer !== footerStructure(footerCanon[0]))) {
  fail("editorial footer markup must match across its existing routes (asset prefix aside)");
}

// About is a deliberately separate reading composition, not a case study or
// service page. Its preview cannot imply that the final biography was supplied.
const storyFooter = story.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0] || "";
const storyNavigation = story.match(/<nav\b[^>]*\bid="primary-navigation"[^>]*>[\s\S]*?<\/nav>/i)?.[0] || "";
const storyClosing = story.match(/<section\b[^>]*\bid="next"[^>]*>[\s\S]*?<\/section>/i)?.[0] || "";
const storyTitle = story.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
if (storyTitle !== "A story in motion.") fail("About must retain the selected A story in motion opening");
if (/class="story-draft-note"|data-story-draft|Story preview/.test(story)) {
  fail("About is the written biography: no draft note or draft marker");
}
for (const color of ["#D6D4ED", "#0A1628", "#1B3A32", "#BDB414"]) {
  if (!storyCss.includes(color)) fail(`About must retain the original ${color} palette token`);
}
if (!storyCss.includes("Funnel Display") || !storyCss.includes("Inter")) {
  fail("About must use Funnel Display headings and Inter reading text");
}
if (!/<a\b[^>]*href="\/contact">Contact<\/a>/.test(storyNavigation) || /footer-email/.test(storyNavigation)) {
  fail("About navigation carries one Contact link and no mail button");
}
{
  const closingLinks = contactButtons(storyClosing);
  if (closingLinks.length !== 1 || !closingLinks[0][1].includes('href="/contact"') || !closingLinks[0][2].replace(/<[^>]+>/g, "").trim()) {
    fail("About closing chapter must offer one named link to the contact form");
  }
}
if (!/<footer\b[^>]*class="[^"]*\bstory-footer\b/i.test(storyFooter) ||
    !storyFooter.includes("© 2026 Norbert Barna") ||
    !storyFooter.includes("Product VP") ||
    /footer-mesh|mesh-blur|footer-dunes|data-story-art/.test(storyFooter)) {
  fail("About must close with its still navy identity and legal footer, without animated artwork");
}
if (/mailto:/i.test(story) || exposesInbox(story)) {
  fail("About contact must keep the existing native email owner and omit raw addresses");
}
const storyToggles = [...story.matchAll(/(<button\b[^>]*\bdata-story-motion-toggle\b[^>]*>)([\s\S]*?)<\/button>/g)];
if (storyToggles.length !== 1 || !/\btype="button"/.test(storyToggles[0]?.[1] || "") ||
    !/\baria-pressed="false"/.test(storyToggles[0]?.[1] || "") ||
    !/\shidden(?:\s|>)/.test(storyToggles[0]?.[1] || "") ||
    !storyToggles[0]?.[2].trim()) {
  fail("About motion pause must be one named native toggle, initially hidden until its controller is ready");
}
// Latest user direction replaces the footer-mesh and video-backed experience.
// The contact form (owner request, 2026-10-06) is published in both languages.
for (const page of CONTACT_PAGES) {
  if (!existsSync(join(ROOT, page))) { fail(`${page}: the contact form page must exist`); continue; }
  const html = readFileSync(join(ROOT, page), "utf8");
  if (/mailto:/i.test(html) || exposesInbox(html)) fail(`${page}: the contact page must never expose an address`);
  if (!/<form\b[^>]*\bid="contact-form"/.test(html) || !/name="hp_7f3"/.test(html) || !/assets\/js\/contact\.[a-f0-9]{12}\.js/.test(html)) {
    fail(`${page}: contact form, honeypot and its content-hashed script are required`);
  }
  for (const field of ["name", "email", "topic", "message"]) {
    if (!new RegExp(`name="${field}"`).test(html)) fail(`${page}: contact form needs the ${field} field`);
  }
}
if (/footer-mesh|mesh-blur|footer-dunes/.test(footerCanon[0])) fail("Editorial footer must not restore the old gradient field");
if (!/editorial-footer-title/.test(footerCanon[0])) fail("Editorial footer needs its personal contact title");
// The folded gate belongs to the home opening only (owner, 2026-10-06): no copy in the footer or the experience list.
if (/editorial-footer-art|editorial-experience-art/.test(footerCanon[0] + home)) fail("The folded gate artwork must not return to the footer or the experience section");
for (const color of ["#D6D4ED", "#0A1628"]) {
  if (!editorialCss.includes(color)) fail(`Editorial sections must use the original ${color} palette token`);
}
if (!/\.editorial-footer \.footer-bar[\s\S]{0,500}background:\s*transparent/.test(editorialCss)) fail("Privacy controls must be integrated into the footer field");
if (!/\.footer-section\.editorial-footer \.footer-email \{[\s\S]{0,200}min-height:\s*48px/.test(editorialCss)) fail("Project contact needs a readable 48px native control");
if (!/\.editorial-footer :is\(a, button\):focus-visible/.test(editorialCss)) fail("Editorial footer must retain visible keyboard focus");
const experience = home.match(/<section class="bottom-space-section editorial-experience"[\s\S]*?<\/section>/)?.[0] || "";
if ((experience.match(/class="awards-card"/g) || []).length !== 5 || /<video|tabindex="0"|role="button"/.test(experience)) fail("Experience must retain five factual, readable rows without fake interactions");
const experienceTuples = [...experience.matchAll(/class="awards-card-title">([^<]+)<\/h3><p class="awards-card-text">([^<]+)<\/p>[\s\S]*?class="awards-year"><div>([^<]+)<\/div>/g)]
  .map((match) => match.slice(1));
const expectedExperience = [
  ["Vice President", "BlackRock", "2026–Present"],
  ["Creative Team Lead", "Instructure", "2023–2025"],
  ["Senior Product Designer", "Instructure", "2022–2023"],
  ["Product Lead", "Raiffeisen Bank International", "2020–2022"],
  ["Staff Designer", "Balabit / Balasys / One Identity", "2014–2020"],
];
if (JSON.stringify(experienceTuples) !== JSON.stringify(expectedExperience)) fail("Experience role, company and date pairings must stay factual and ordered");
if (/class="back-to-top-wrap"/.test(footerCanon[0]) || /aria-label="Back to top"/.test(footerCanon[0])) {
  fail("FooterBackToTop: copyright row must not restore a back-to-top control");
}
if (/(?:^|[,{}]\s*)\.work-title::after/.test(css)) {
  fail("FooterHitSteal: .work-title::after must be scoped to .work-card or .work-row");
}
if (!/\.work-card \.work-title::after/.test(css) || !/\.work-row \.work-title::after/.test(css)) {
  fail("FooterHitSteal: card and row title hit-areas must stay scoped");
}
if (!/\.footer-section\s*\{[\s\S]{0,480}z-index:\s*8/.test(css)) {
  fail("FooterHitSteal: .footer-section must stack above page hit-areas (z-index 8)");
}
for (const page of footerPages) {
  const html = readFileSync(join(ROOT, page), "utf8");
  const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>") + 9);
  if (!footer.includes("footer-cta") || !footer.includes("editorial-footer") || !footer.includes("footer-email")) {
    fail(`${page}: editorial footer + native Email CTA are missing`);
    continue;
  }
  if (/Product<\/h3>|Company<\/h3>|Resources<\/h3>|Legal<\/h3>/.test(footer) ||
      /instagram|youtube|twitter\.com|\bx\.com\b/i.test(footer)) {
    fail(`SaaSFooter: ${page} must not ship sitemap columns or extra socials`);
  }
  if (/data-contact-form|footer-hp|footer-contact-form/.test(footer)) {
    fail(`${page}: footer must not restore the multi-field email form`);
  }
  if (/AI Product Design Lead|AI Governance|BlackRock|All rights reserved/.test(footer)) {
    fail(`${page}: footer copy is off the lock`);
  }
  const footerLanguage = languageOf(page);
  const footerLede = FOOTER_LEDE[footerLanguage];
  if (!footer.includes(footerLede)) {
    fail(`${page}: footer must use the Product VP line`);
  }
  const copyright = COPYRIGHT[footerLanguage];
  if (!footer.includes(copyright) || /All rights reserved/.test(footer)) {
    fail(`${page}: copyright must be ${copyright}`);
  }
  checkProjectContact(footer, `${page}: footer`, footerLanguage);
  const linkedin = [...footer.matchAll(/<a[^>]*class="[^"]*\bfooter-contact-link\b[^"]*"[^>]*>/gi)].map((m) => m[0]);
  if (linkedin.length !== 1) {
    fail(`${page}: footer needs exactly one LinkedIn icon (got ${linkedin.length})`);
  } else if (!/linkedin\.com\/in\/barna-norbert/.test(linkedin[0])) {
    fail(`${page}: footer LinkedIn icon must reuse the site LinkedIn URL`);
  }
  const workHrefs = [...footer.matchAll(/href="(\/(?:hu\/munka|de\/arbeit|work)\/[^"]+)"/g)].map((m) => m[1].replace(/^\/(?:hu\/munka|de\/arbeit)\//, "/work/"));
  if (JSON.stringify(workHrefs) !== JSON.stringify([
    "/work/raiffeisen", "/work/instructure", "/work/bitpanda", "/work/kineticare",
  ])) {
    fail(`${page}: Work column must be Raiffeisen, Instructure, Bitpanda, Kineticare (got ${workHrefs.join(", ")})`);
  }
  if (/footer-col-title">Contact/.test(footer) || /<p class="footer-col-title">Contact<\/p>/.test(footer)) {
    fail(`${page}: ContactColumn: Contact heading must not ship`);
  }
  if (/href="\/work\/(?:benker|sportsgambit|onrobot)"/.test(footer)) {
    fail(`${page}: footer Work must not list Benker, SportsGambit, or OnRobot`);
  }
  if ((footer.match(/linkedin\.com\/in\/barna-norbert/g) || []).length !== 1) {
    fail(`${page}: LinkedIn must appear once in the footer (the icon)`);
  }
  if (!footer.includes("68f9e9de8ed08e31e52c4188_NB.svg")) {
    fail(`${page}: footer must reuse the existing nb wordmark`);
  }
  if (/mailto:/i.test(html) || exposesInbox(html)) {
    fail(`${page}: MailtoInHtml: HTML must not contain mailto: or the contact address`);
  }
  if (html.includes("data-motion-toggle") || html.includes("site-motion-toggle")) {
    fail(`MotionNav: ${page} still renders a Motion control`);
  }
}

for (const page of SERVICE_PAGES) {
  const html = readFileSync(join(ROOT, page), "utf8");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
  checkProjectContact(main, `${page}: main`, languageOf(page), true, true);
}
// The approved AI refinement merges the two boards into one service story.
// Cases stand outside the camera, FAQ is its own reading section and the
// selected dark Passage footer is the only closing scene. Other routes retain
// their existing exact editorial-footer contract above.
{
  const skeleton = (html) => {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
    return [...main.matchAll(/<(header|section)\b[^>]*\bid="([^"]+)"/g)].map(([, tag, id]) => `${tag}#${id}`).join(" ");
  };
  // The SEO service pages (2026-10-21) add use cases, scope and price
  // factors in the same reading layout, and answer eight questions.
  const expected = "header#top section#shaped section#pieces section#workflow section#selected-work section#start section#questions";
  const extended = "header#top section#shaped section#pieces section#uses section#workflow section#scope section#pricing section#selected-work section#start section#questions";
  const pages = SERVICE_PAGES.map((page) => [page, readFileSync(join(ROOT, page), "utf8")]);
  for (const [page, html] of pages) {
    const isExtended = EXTENDED_SERVICE_PAGES.includes(page);
    if (skeleton(html) !== (isExtended ? extended : expected)) fail(`${page}: the service chapters must stand in order (${skeleton(html)})`);
    for (const hook of ["data-ai-hero", "data-ai-shape", "data-ai-pieces", "data-ai-stage", "data-ai-journey", "data-ai-ribbon", "data-ai-work"]) {
      if ((html.match(new RegExp(`\\b${hook}(?=[\\s>=])`, "g")) || []).length !== 1) fail(`${page}: exactly one ${hook} hook`);
    }
    if ((html.match(/\bdata-ai-step="[123]"/g) || []).length !== 3) fail(`${page}: the ribbon journey has three steps`);
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
    const footer = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0] || "";
    const language = languageOf(page);
    const shapeArt = main.match(/<div\b[^>]*class="ai-shape-art"[^>]*>([\s\S]*?)<\/div>/)?.[1] || "";
    const shapeImages = [...shapeArt.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag);
    if (shapeImages.length !== 1 || !shapeImages[0].includes('src="/assets/images/ai/bars.webp"') || /bars-(?:forest|glass|olive)|\bai-bar-/.test(shapeArt)) fail(`${page}: preserve the original approved bars picture rather than the rejected flat reconstruction`);
    const ribbonImage = main.match(/<img\b[^>]*src="\/assets\/images\/ai\/ribbon-studio\.webp"[^>]*>/)?.[0] || "";
    if (!ribbonImage || !/width="2172"/.test(ribbonImage) || !/height="724"/.test(ribbonImage) || main.includes('/assets/images/ai/ribbon-refined.webp')) fail(`${page}: the ribbon must use the faithful 2172×724 studio artwork with a sized decorative source`);
    if (!/class="ai-pieces-count"[^>]*><span>03<\/span>/.test(main)) fail(`${page}: the no-motion counter must show the finished third step`);
    if (/ai-step-inline|ai-start-steps|ai-pieces-work|ai-work-list|data-ai-better/.test(main)) fail(`${page}: duplicate numbers, service lists and premature closing scene must not return`);
    const pieces = main.match(/<section\b[^>]*\bid="pieces"[^>]*>[\s\S]*?<\/section>/)?.[0] || "";
    if (/<a\b|<button\b|data-ai-work/.test(pieces)) fail(`${page}: the pinned camera must not contain hidden or clipped focus targets`);
    for (const slug of ["instructure", "raiffeisen", "kineticare"]) {
      const caseHref = `${SITE_COPY[language].workRoot}${slug}`;
      if ((main.match(new RegExp(`href="${caseHref}"`, "g")) || []).length !== 1) fail(`${page}: ${slug} must appear in one semantic reference row`);
      if (!main.includes(`/assets/images/geometry/${slug}.960.webp`)) fail(`${page}: ${slug} needs the existing landscape geometric artwork`);
    }
    const faq = main.match(/<section\b[^>]*\bid="questions"[^>]*>[\s\S]*?<\/section>/)?.[0] || "";
    const questions = isExtended ? 8 : 5;
    if ((faq.match(/<details\b/g) || []).length !== questions || (faq.match(/<summary><h3>/g) || []).length !== questions || (faq.match(/<details open>/g) || []).length !== 1) fail(`${page}: ${questions} native FAQ disclosures must retain semantic question headings and one initially open answer`);
    if (!/<footer\b[^>]*\bid="work-better"[^>]*class="footer-section ai-footer"/.test(footer) || /id="work-better"/.test(main)) fail(`${page}: the chosen Passage close must be the actual footer after main`);
    if (!AI_FOOTER_TITLE[language].test(footer) || !/class="ai-footer-art" aria-hidden="true"/.test(footer) || !footer.includes('/assets/images/ai/closing-passage.webp')) fail(`${page}: the dark close needs its chosen headline and separate architectural artwork`);
    checkProjectContact(footer, `${page}: AI footer`, language, true);
    if (!footer.includes('68f9e9de8ed08e31e52c4188_NB.svg') || !footer.includes('Product VP') || !footer.includes(COPYRIGHT[language])) fail(`${page}: the AI close must retain the existing identity, role and copyright`);
    const linkedin = [...footer.matchAll(/<a\b[^>]*class="[^\"]*\bfooter-contact-link\b[^\"]*"[^>]*>/g)];
    if (linkedin.length !== 1 || !linkedin[0][0].includes('href="https://www.linkedin.com/in/barna-norbert/"') || !linkedin[0][0].includes('rel="noopener noreferrer"')) fail(`${page}: the AI footer must retain the real, protected LinkedIn contact`);
    if (!footer.includes(`href="${SITE_COPY[language].privacy}"`) || (footer.match(/data-consent-settings/g) || []).length !== 1 || !/<button\b[^>]*data-consent-settings[^>]*\shidden(?:\s|>)/.test(footer)) fail(`${page}: the AI footer must preserve privacy links and the initially hidden consent-settings hook`);
    if (language !== "en" && (!new RegExp(`<h2\\b[^>]*id="footer-title"[^>]*lang="${language}"`).test(footer) || !footer.includes(CONSENT_BUTTON[language]))) fail(`${page}: the ${language} headline must declare its language and the footer controls must be in the page language`);
    if (/footer-col|editorial-footer|footer-mesh|footer-dunes|<form\b|href="\/work\//.test(footer) || (/mailto:|data-motion-toggle/.test(html) || exposesInbox(html))) fail(`${page}: the scoped AI footer must not restore duplicated work columns, forms, raw email or motion controls`);
    // Board artwork is decorative: sized, empty alt, inside an aria-hidden node.
    for (const [tag] of html.matchAll(/<img\b[^>]*assets\/images\/ai\/[^>]*>/g)) {
      if (!/\balt=""/.test(tag) || !/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)) fail(`${page}: board artwork must be sized with empty alt`);
    }
  }
  const aiCss = readFileSync(join(ROOT, "assets/css/ai-integration.css"), "utf8");
  // The movement is compositor-run scroll animation, gated on the owner's
  // attribute inside a support query, so every other case is the finished board.
  if (!/@supports \(animation-timeline: view\(\)\)/.test(aiCss)) fail("ai-integration.css: scroll-driven motion must sit inside a support query");
  for (const line of aiCss.split("\n").filter((line) => /animation-timeline:/.test(line) && !/^\s*@supports/.test(line))) {
    if (!/\[data-ai-motion="on"\]/.test(line)) fail(`ai-integration.css: a timeline runs without the owner's gate (${line.trim().slice(0, 60)})`);
  }
  if (/--ai-(?:step|row|ribbon|band|start|shape|work)[^:]*,\s*[01]/.test(aiCss)) fail("ai-integration.css: no owner-written property remains");
  if (!/\[data-ai-mode="cinematic"\] \.ai-pieces-stage \{ position: sticky/.test(aiCss)) fail("ai-integration.css: the ribbon stage pins only in cinematic mode");
  const aiJs = readFileSync(join(ROOT, "assets/js/ai-motion.js"), "utf8");
  if (/\bgsap\b|ScrollTrigger|scroll-behavior|preventDefault/.test(aiJs)) fail("ai-motion.js must stay a native-scroll owner");
  if (/style\.setProperty|\.style\.transform|\.style\.opacity/.test(aiJs)) fail("ai-motion.js writes no styles: the stylesheet's timelines move the artwork");
}
for (const page of PRIVACY_PAGES) {
  const html = readFileSync(join(ROOT, page), "utf8");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
  const buttons = contactButtons(main);
  const copy = SITE_COPY[languageOf(page)];
  if (buttons.length !== 1 || buttons[0][2].trim() !== copy.privacyAction ||
      !buttons[0][1].includes(`href="${copy.contact}"`)) {
    fail(`${page}: privacy requests go through one link to the contact form`);
  }
}

const navigationJs = readFileSync(join(ROOT, "assets/js/navigation.js"), "utf8");
if (exposesInbox(navigationJs) || /mailto:/.test(navigationJs)) {
  fail("MailtoInHtml: do not store the complete address as one string in JS");
}
if (/\["mai", "lto"\]|location\.assign|footerMailHref/.test(navigationJs)) {
  fail("No script may assemble or open a mail address; contact goes through the form");
}
if (!/querySelectorAll\(\s*["']a,\s*button["']\s*\)/.test(navigationJs)) {
  fail("mobile nav must close when any link or button in it is used");
}
if (/setAttribute\(\s*["']href["']/.test(navigationJs)) {
  fail("MailtoInHtml: do not write mailto onto href or use a fake Email link");
}
if (/mailto:/i.test(css) || exposesInbox(css)) {
  fail("MailtoInHtml: stylesheet must not contain mailto: or the contact address");
}

for (const slug of WORK) {
  const html = readFileSync(join(ROOT, "work", `${slug}.html`), "utf8");
  const keys = [...html.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => m[1]);
  if (JSON.stringify(keys) !== JSON.stringify(["Role", "Focus", "Period", "Delivery"])) {
    fail(`${slug}: fact keys must be Role, Focus, Period, Delivery (got ${keys.join(", ")})`);
  }

  // One sticky bar owns the breadcrumb; the 57px strip under the nav is gone.
  const navbar = html.slice(html.indexOf('class="navbar'), html.indexOf("<main"));
  if (!/class="nav-breadcrumb"[\s\S]*?href="\/works">Works<\/a>/.test(navbar) ||
      !/aria-current="page"/.test(navbar)) {
    fail(`${slug}: header bar must carry the Works / {page} breadcrumb`);
  }
  if (html.includes('class="case-breadcrumb"')) {
    fail(`${slug}: the old breadcrumb strip under the nav must be removed`);
  }
  if (navbar.includes("data-motion-toggle") || html.includes("site-motion-toggle")) {
    fail(`MotionNav: ${slug} still renders a Motion control`);
  }

  // BlogHero: no visible byline anywhere; dates stay in meta and JSON-LD.
  if (html.includes("case-byline") || /Written by/.test(html)) {
    fail(`BlogHero: ${slug} still renders a visible byline`);
  }

  // Case header media: Kineticare is exactly one autoplaying video; every
  // other case shows one complete screenshot in the hero slot.
  const header = html.slice(
    html.indexOf('<header class="case-study-header"'),
    html.indexOf("</header>") + 9
  );
  if (slug === "kineticare") {
    const mediaNodes = [...header.matchAll(/<(?:video|img|picture|iframe)\b/gi)];
    if (mediaNodes.length !== 1 || !/<video[^>]*data-autoplay-video/.test(header)) {
      fail(`kineticare: case header must contain exactly one autoplaying video (found ${mediaNodes.length} media nodes)`);
    }
    if (header.includes("case-hero-media")) {
      fail("kineticare: no hero screenshot next to the header video");
    }
  } else {
    if (!header.includes('class="case-hero-shot"')) fail(`${slug}: case fold has no product crop`);
  }

  // First still after the role section, not thousands of pixels down.
  const summaryStart = html.indexOf('class="summary');
  const summary = html.slice(summaryStart);
  const headings = [...summary.matchAll(/<h2 id="/g)];
  const firstFigure = summary.search(/<figure\b[^>]*rich-text-figure-image/);
  if (headings.length >= 3 && (firstFigure < 0 || firstFigure > headings[2].index)) {
    fail(`${slug}: first body still must land right after the role section`);
  }
}

// Typographic punctuation (design review, 2026-10-23): the English cases,
// About, privacy and the writing pages set “ ” and ’ like every Hungarian and German
// page; a straight " or ' in visible copy is a drift from the sources.
const typographicPages = [
  "about.html",
  "privacy.html",
  ...WORK.map((slug) => `work/${slug}.html`),
  ...readdirSync(join(ROOT, "writing")).filter((name) => name.endsWith(".html")).map((name) => `writing/${name}`),
];
for (const page of typographicPages) {
  const html = readFileSync(join(ROOT, page), "utf8");
  const text = html.slice(html.indexOf("<body"))
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, " ")
    .replace(/<[^>]+>/g, " ");
  const straight = text.match(/["']|&quot;|&#0*39;|&apos;/g);
  if (straight) fail(`${page}: ${straight.length} straight quote(s) in visible English copy; set “ ” and ’ like the rest of the site`);
}

// Type sizes follow the reader's browser font size: rem, never px (design.md, Typography).
for (const name of readdirSync(join(ROOT, "assets/css"))) {
  if (!name.endsWith(".css") || /\.[0-9a-f]{12}\.css$/.test(name)) continue;
  const source = readFileSync(join(ROOT, "assets/css", name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const px = source.match(/(?:^|[{;\s])(?:font-size|line-height)\s*:[^;{}]*\dpx|(?:^|[{;\s])font\s*:[^;{},]*\dpx/g);
  if (px) fail(`assets/css/${name}: ${px.length} px type size(s), e.g. "${px[0].trim()}"; write rem (16px = 1rem)`);
}
if (!/:root\s*\{[^}]*color-scheme:\s*light/.test(css)) fail("responsive.css: :root must declare color-scheme: light (the site is light only)");

// Typography baseline (baseline-ui): headings balance, running text avoids a
// one-word last line, counters use equal-width numerals. It lives in base.css
// at zero specificity so every page layer can still override it.
{
  const base = readFileSync(join(ROOT, "assets/css/base.css"), "utf8");
  if (!/:where\(h1, h2, h3, h4\)\s*\{\s*text-wrap:\s*balance/.test(base)) fail("base.css: TypeBaseline: headings must default to text-wrap: balance");
  if (!/:where\(p, li, figcaption, blockquote\)\s*\{\s*text-wrap:\s*pretty/.test(base)) fail("base.css: TypeBaseline: running text must default to text-wrap: pretty");
  if (!/:where\([^)]*\.work-row-number[^)]*\)\s*\{\s*font-variant-numeric:\s*tabular-nums/.test(base)) fail("base.css: TypeBaseline: counters must use tabular-nums");
}

if (failures) {
  console.error(`\n${failures} design.md check(s) failed`);
  process.exit(1);
}
console.log("OK: design.md hiring-path and anti-pattern checks hold");
