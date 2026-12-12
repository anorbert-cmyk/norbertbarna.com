#!/usr/bin/env node
/** Dead source links in the articles (OpenAEO content-quality.md: "No dead links";
 * a citation that does not resolve cannot support its sentence).
 * Needs the network, so it runs in Live QA, not in `npm test`.
 *
 *   node scripts/check-sources.mjs
 *
 * Fails on a source that is gone (404, 410, no DNS answer). A site that refuses
 * robots (401, 403, 429, 999) or times out is listed for a check by hand, not failed:
 * it usually works in a browser.
 */
import { readFileSync, readdirSync, appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const UA = "Mozilla/5.0 (compatible; barnanorbert-source-check/1.0; +https://github.com/anorbert-cmyk/norbertbarna.com)";
const sources = new Map();
for (const file of readdirSync(join(root, "content")).filter(name => name.endsWith(".md"))) {
  const body = readFileSync(join(root, "content", file), "utf8");
  for (const [, url] of body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
    if (!sources.has(url)) sources.set(url, new Set());
    sources.get(url).add(file);
  }
}

async function probe(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const response = await fetch(url, { method, redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,*/*" }, signal: AbortSignal.timeout(20000) });
      if (method === "HEAD" && [403, 404, 405, 429, 501].includes(response.status)) continue;
      return { status: response.status };
    } catch (error) {
      if (method === "GET") return { status: 0, error: error.cause?.code || error.name };
    }
  }
}

const gone = [], manual = [];
const urls = [...sources.keys()];
for (let i = 0; i < urls.length; i += 8) {
  await Promise.all(urls.slice(i, i + 8).map(async url => {
    const { status, error } = await probe(url);
    const where = [...sources.get(url)].join(", ");
    if ([404, 410].includes(status) || ["ENOTFOUND", "EAI_AGAIN"].includes(error)) gone.push(`${url} -> ${status || error} (in ${where})`);
    else if (!(status >= 200 && status < 400)) manual.push(`${url} -> ${status || error} (in ${where})`);
  }));
}
const lines = ["## Article sources", "", `${urls.length} external source links checked.`, "",
  ...(gone.length ? ["Gone, fix or replace:", ...gone.map(line => `- ${line}`), ""] : ["No dead sources.", ""]),
  ...(manual.length ? ["Refused an automated check, open by hand:", ...manual.map(line => `- ${line}`)] : [])];
console.log(lines.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
if (gone.length) process.exit(1);
