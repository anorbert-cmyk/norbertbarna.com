#!/usr/bin/env node
/** OpenAEO guard: the checks from the vendored OpenAEO skill
 * (.claude/skills/openaeo, github.com/wespreadjam/openaeo, MIT) that can run on
 * the repository without the network. check-seo already owns titles,
 * canonicals, hreflang, schema identity and the sitemap inventory; this file
 * adds what OpenAEO asks beyond that:
 *   site readiness (references/site-checks.md, knowledge/method/site-readiness.md):
 *     every AI search, live-fetch and grounding crawler may read every page,
 *     every page carries its text in the raw HTML, sitemap dates are real,
 *     llms.txt names every answer page;
 *   content quality (knowledge/method/content-quality.md, references/fixes.md):
 *     answer first, no templated headings, no unsourced "research shows",
 *     comparison pages disclose authorship and date their year honestly,
 *     claims about third parties carry a source;
 *   measurement (references/measure.md): every assistant that tags its links
 *     is counted as an AI referral.
 * The live counterpart is the OpenAEO site_check.py step in live-qa.yml.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { HU_PAGES, DE_PAGES, UTILITY_PAGES, WRITING_PAGES, SERVICE_PAGES, urlOf } from "./service-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://www.barnanorbert.com";
const read = file => readFileSync(join(root, file), "utf8");
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const text = html => html.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, " ")
  .replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

// ---------------------------------------------------------------- robots.txt
// The crawlers that fetch pages while an engine answers, or build the index it
// answers from (site_check.py ROBOTS_TOKENS "search" and "grounding"). Blocking
// a training-only bot would be a choice; blocking one of these hides the site.
const ANSWER_CRAWLERS = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User",
  "Googlebot", "Google-Extended", "Bingbot", "DuckAssistBot", "MistralAI-User"];
const robots = read("robots.txt");
const groups = new Map();
{
  let current = [], lastWasAgent = false;
  for (const raw of robots.split("\n")) {
    const line = raw.split("#")[0].trim();
    const at = line.indexOf(":");
    if (at < 0) continue;
    const key = line.slice(0, at).trim().toLowerCase(), value = line.slice(at + 1).trim();
    if (key === "user-agent") {
      if (!lastWasAgent) current = [];
      current.push(value.toLowerCase());
      if (!groups.has(value.toLowerCase())) groups.set(value.toLowerCase(), []);
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (key === "allow" || key === "disallow") for (const agent of current) groups.get(agent).push([key === "allow", value]);
    }
  }
}
const blocked = (agent, path) => {
  const rules = groups.get(agent.toLowerCase()) ?? groups.get("*") ?? [];
  let best = null;
  for (const [allow, rule] of rules) {
    if (!rule) continue;
    const pattern = new RegExp("^" + rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (pattern.test(path) && (!best || rule.length > best[1].length || (rule.length === best[1].length && allow))) best = [allow, rule];
  }
  return Boolean(best && !best[0]);
};

// ------------------------------------------------------------------- sitemap
const sitemap = read("sitemap.xml");
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
  loc: entry.match(/<loc>(.*?)<\/loc>/)?.[1] || "", lastmod: entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1] || "",
}));
const files = ["index.html", "works.html", "about.html", ...UTILITY_PAGES,
  ...readdirSync(join(root, "work")).filter(f => f.endsWith(".html")).map(f => `work/${f}`), ...HU_PAGES, ...DE_PAGES, ...WRITING_PAGES];
const fileOf = new Map(files.map(file => [origin + urlOf(file), file]));
check(entries.length > 0, "sitemap.xml has no entries");
check(new Set(entries.map(entry => entry.lastmod.slice(0, 10))).size > 1,
  "every sitemap lastmod is the same day: OpenAEO reads that as fake freshness; use each page's real modification date");

for (const { loc, lastmod } of entries) {
  const path = new URL(loc).pathname;
  for (const agent of ANSWER_CRAWLERS) check(!blocked(agent, path), `robots.txt blocks ${agent} from ${path}: that engine cannot read the page when it answers`);
  check(Boolean(lastmod), `sitemap entry without lastmod: ${loc}`);
  const file = fileOf.get(loc);
  check(Boolean(file), `sitemap URL without a page file: ${loc}`);
  if (!file) continue;
  const html = read(file);
  // Most AI crawlers do not run JavaScript: the answer has to be in the HTML.
  const main = text(html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0] || "");
  const minimum = path === "/" ? 500 : 200;
  check(main.length >= minimum, `${file}: only ${main.length} characters of text in the raw HTML <main> (OpenAEO minimum ${minimum})`);
  check(/<script\b[^>]*type=["']application\/ld\+json["']/i.test(html), `${file}: no JSON-LD: engines learn what the page is from it`);
  check(!/<meta\b[^>]*name=["'](?:robots|googlebot)["'][^>]*content=["'][^"']*noindex/i.test(html), `${file}: noindex on a sitemap page`);
}

// ------------------------------------------------------------------ llms.txt
// Answer pages belong in llms.txt as well as the sitemap (buyer-question-answer-pages.md).
const llms = read("llms.txt");
for (const file of [...SERVICE_PAGES, ...WRITING_PAGES.filter(page => !/(?:^|\/)(?:writing|irasok|wissen)\/index\.html$|^(?:writing|hu\/irasok|de\/wissen)\.html$/.test(page))]) {
  const url = origin + urlOf(file);
  check(llms.includes(`(${url})`), `llms.txt does not link ${url}`);
}

// ---------------------------------------------------------- article content
const OPENERS = /^(?:In this (?:article|post|guide)|This (?:article|post|guide) (?:explains|covers|looks)|Ebben a (?:cikkben|bejegyzésben|írásban)|Ez a cikk|In diesem (?:Artikel|Beitrag)|Dieser (?:Artikel|Beitrag))\b/i;
const TEMPLATED = /^(?:What the evidence shows|How to evaluate options|Introduction|Conclusion|Final thoughts|Bevezetés|Bevezető|Zárás|Zárszó|Einleitung|Schluss(?:wort)?|Abschluss)\b/i;
// Internal measurement written up as if it were published evidence (content-quality.md).
const TELEMETRY = /\b(?:research|studies|data) (?:shows?|confirms?|proves?)\b|\bobservations across\b|\bkutatások (?:szerint|azt mutatják|igazolják)\b|\bStudien (?:zeigen|belegen|beweisen)\b/i;
const BRAND = /^###\s+(?:Norbert Barna|Barna Norbert)\s*$/m;
const DISCLOSURE = /I wrote this (?:list|page|comparison)[^.]*I am on it|Ezt a listát én írtam, és én is rajta vagyok|Ich habe diese Liste (?:geschrieben|erstellt)[^.]*(?:selbst|auch) (?:darauf|aufgeführt)/;
const articles = readdirSync(join(root, "content")).filter(file => file.endsWith(".md"));
for (const name of articles) {
  const source = read(`content/${name}`);
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  check(Boolean(match), `content/${name}: frontmatter`);
  if (!match) continue;
  const [, front, body] = match;
  const field = key => (front.match(new RegExp(`^${key}:\\s*(.*)$`, "m"))?.[1] || "").replace(/^"|"$/g, "");
  if (/^draft:\s*true/m.test(front)) continue;
  const paragraphs = body.split(/\n\s*\n/).map(block => block.trim()).filter(Boolean);
  const first = paragraphs[0] || "";
  // The first two sentences answer the question: the article opens with prose, not a heading or a preamble.
  check(!/^(?:#|>|-|\d+\.|\||!\[)/.test(first), `content/${name}: the article must open with the answer as a paragraph`);
  check(!OPENERS.test(first), `content/${name}: opens with a preamble ("${first.slice(0, 40)}..."); start with the answer`);
  const words = first.split(/\s+/).length;
  check(words >= 25 && words <= 110, `content/${name}: first paragraph is ${words} words; the answer paragraph should be 25-110 words`);
  for (const [, heading] of body.matchAll(/^#{2,3} (.+)$/gm)) check(!TEMPLATED.test(heading.trim()), `content/${name}: templated heading "${heading.trim()}"`);
  for (const paragraph of paragraphs) {
    if (TELEMETRY.test(paragraph)) check(/\]\(https?:\/\//.test(paragraph), `content/${name}: "${paragraph.match(TELEMETRY)[0]}" without a source link in the same paragraph`);
  }
  // A page that lists other providers and the author: disclose it, and keep the year in the title honest.
  if (BRAND.test(body)) {
    check(DISCLOSURE.test(body), `content/${name}: lists the author among providers without saying he wrote the list`);
    const year = field("title").match(/\b(20\d\d)\b/)?.[1];
    check(Boolean(year), `content/${name}: a provider list carries its year in the title (comparison-and-alternatives-pages.md)`);
    if (year) check(field("updated").startsWith(year), `content/${name}: title says ${year} but the page was last updated ${field("updated").slice(0, 10)}; update the list and the year together`);
  }
}

// --------------------------------------------------------------- measurement
// ChatGPT tags links with utm_source=chatgpt.com or utm_source=openai, and
// Gemini sends a referrer on gemini.google.com (measure.md). Both must land in
// the ai_referral channel, on the server and in the browser snippet.
const { sourceOf } = createRequire(import.meta.url)("../lib/admin/traffic.js");
const req = (query, referer) => ({ query, headers: referer ? { referer } : {}, hostname: "www.barnanorbert.com" });
const cases = [
  [req({ utm_source: "chatgpt.com" }), "chatgpt"], [req({ utm_source: "openai" }), "chatgpt"],
  [req({ utm_source: "perplexity.ai" }), "perplexity"], [req({ utm_source: "claude.ai" }), "claude"],
  [req({}, "https://gemini.google.com/"), "gemini"], [req({}, "https://chatgpt.com/"), "chatgpt"],
  [req({}, "https://www.perplexity.ai/search"), "perplexity"], [req({}, "https://copilot.microsoft.com/"), "copilot"],
  [req({}, "https://www.google.com/"), "google"],
];
for (const [input, expected] of cases) {
  const got = sourceOf(input);
  check(got === expected, `lib/admin/traffic.js sourceOf: ${JSON.stringify(input.query)} ${input.headers.referer || ""} gave ${got}, expected ${expected}`);
}
const snippet = read(readdirSync(join(root, "assets/js")).filter(file => /^analytics\.[0-9a-f]{12}\.js$/.test(file)).map(file => `assets/js/${file}`)[0] || "assets/js/analytics.js");
check(/'openai'/.test(snippet), "assets/js/analytics.js: utm_source=openai must count as chatgpt");

if (errors.length) { for (const error of errors) console.error(`FAIL: ${error}`); process.exit(1); }
console.log(`OK: OpenAEO guard: ${entries.length} sitemap pages readable by ${ANSWER_CRAWLERS.length} answer crawlers with text in the HTML, real sitemap dates, llms.txt complete, ${articles.length} articles answer first without templated headings or unsourced claims, AI referrals counted`);
