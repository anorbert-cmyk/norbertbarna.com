const express = require("express");
const compression = require("compression");
const fs = require("fs");
const path = require("path");
const { createContactRouter } = require("./lib/contact");
const { createCommentsRouter } = require("./lib/comments");
const { createCspReportRouter } = require("./lib/csp-report");
const { createAdminRouter } = require("./lib/admin/router");
const { createTrafficCounter } = require("./lib/admin/traffic");
const { getStore } = require("./lib/admin/store");
const { SEARCH_PATH, markdownNegotiation, searchHandler } = require("./lib/agent-search");
const { createAgentAnalytics } = require("./lib/agent-analytics");

const GOOGLE_SITE_VERIFICATION = "";
const GSC_TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,100}$/;
const GSC_PLACEHOLDER = /replace_with|placeholder|example_token|your_gsc|changeme/i;

function googleSiteVerificationToken() {
  const token = String(
    process.env.GOOGLE_SITE_VERIFICATION ||
      process.env.GSC_VERIFICATION ||
      GOOGLE_SITE_VERIFICATION ||
      ""
  ).trim();
  if (!GSC_TOKEN_PATTERN.test(token) || GSC_PLACEHOLDER.test(token)) return "";
  return token;
}

function injectGoogleSiteVerification(html) {
  const token = googleSiteVerificationToken();
  if (!token || /name=["']google-site-verification["']/i.test(html)) return html;
  return html.replace(
    /<meta charset="utf-8"\s*\/>/i,
    `<meta charset="utf-8"/>\n<meta name="google-site-verification" content="${token}"/>`
  );
}

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");

// Enable gzip compression
app.use(compression());

const TURNSTILE_PAGES = new Set(["/contact", "/hu/kapcsolat", "/de/kontakt"]);

// Which commit this release was built from. Railway sets RAILWAY_GIT_COMMIT_SHA
// on every GitHub-connected deploy; the Post-deploy and Live QA workflows wait
// for this header to match the commit they ran for before checking the site.
const RELEASE = process.env.RAILWAY_GIT_COMMIT_SHA || process.env.RELEASE_SHA || "";

// The rule set every page names in its Speculation-Rules header.
const SPECULATION_RULES_URL = "/assets/speculation-rules.json";

// Browsers post policy violations here (lib/csp-report.js): the Reporting API
// through Reporting-Endpoints and report-to, older ones through report-uri.
// The URL is relative, so preview hosts report to themselves. "default" also
// collects the deprecation and intervention reports browsers send unasked.
const CSP_REPORT_PATH = "/api/csp-report";
const REPORTING_ENDPOINTS = `csp="${CSP_REPORT_PATH}", default="${CSP_REPORT_PATH}"`;
const CSP_REPORTING = [`report-uri ${CSP_REPORT_PATH}`, "report-to csp"];

// Cross-Origin-Resource-Policy decides who may embed a response as a no-cors
// subresource (an <img>, a <script>, a stylesheet). Pages, scripts, styles,
// fonts, case-study media and every API answer are for this origin only.
// What other sites and their readers are meant to load stays open: the social
// preview images (og:image, JSON-LD), the icons a bookmark or feed reader
// shows next to the site's name, and the crawler files (robots.txt, llms.txt,
// the sitemap, the IndexNow key, the RSS feeds, the search for agents).
// Navigations, crawlers and
// server-side fetches never consult this header.
const CROSS_ORIGIN_RESOURCE =
  /^\/(?:assets\/images\/og\/|assets\/icons\/|favicon\.ico$|robots\.txt$|llms(?:-full)?\.txt$|sitemap\.xml$|[a-f0-9]{32}\.txt$|\.well-known\/search$|(?:hu\/irasok|writing|de\/wissen)\/feed\.xml$)/;

// Security headers
app.use((req, res, next) => {
  if (RELEASE) res.setHeader("X-Release", RELEASE);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  // The site uses no sensor, camera, payment or ad-measurement API; deny them
  // all so a future third-party script cannot opt in silently.
  res.setHeader(
    "Permissions-Policy",
    "accelerometer=(), browsing-topics=(), camera=(), geolocation=(), gyroscope=(), interest-cohort=(), magnetometer=(), microphone=(), payment=(), usb=()"
  );
  // No popup or OAuth flow needs an opener; isolate the browsing context group.
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Resource-Policy", CROSS_ORIGIN_RESOURCE.test(req.path) ? "cross-origin" : "same-origin");
  // Two years, every subdomain, and consent to the browsers' preload list.
  res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  // The admin (/admin) is a separate single-page app: its own bundle only, no
  // inline script, never framed, never indexed.
  if (req.path === "/admin" || req.path.startsWith("/admin/")) {
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
    );
    return next();
  }
  // Pages tell the browser to fetch the next page's HTML when a visitor rests
  // the pointer on an internal link or starts to press it (Speculation Rules;
  // browsers without support ignore the header). Prefetch only: the next page
  // runs no script before the visitor arrives, and lib/admin/traffic.js does
  // not count requests that carry Sec-Purpose: prefetch.
  if (!/^\/(?:assets|api)\//.test(req.path)) {
    res.setHeader("Speculation-Rules", `"${SPECULATION_RULES_URL}"`);
    res.vary("Accept");
  }
  // The contact pages alone load Cloudflare Turnstile (script and iframe).
  const turnstile = TURNSTILE_PAGES.has(req.path);
  res.setHeader("Reporting-Endpoints", REPORTING_ENDPOINTS);
  // Trusted Types: no first-party script writes an HTML string to the DOM, so
  // every page refuses string-to-code sinks (innerHTML, script.src, eval) and
  // allows no policy at all. The contact pages are the exception. contact.js
  // injects Turnstile through its "contact-turnstile" policy, and Turnstile's
  // own script is Cloudflare's code, which changes without notice; a sink in
  // it that enforcement refused would stop the form from sending. There the
  // same rule is report-only: nothing breaks, and whatever Turnstile needs
  // shows up in the reports before it is enforced.
  const trustedTypes = ["require-trusted-types-for 'script'", `trusted-types ${turnstile ? "contact-turnstile" : "'none'"}`];
  if (turnstile) {
    res.setHeader("Content-Security-Policy-Report-Only", [...trustedTypes, ...CSP_REPORTING].join("; "));
  }
  // Plain http only exists on localhost (tests, local preview), where an
  // upgrade would point every asset at a port that does not speak TLS.
  const local = req.hostname === "localhost" || req.hostname === "127.0.0.1";
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      // Exactly four executable inline scripts exist: the has-js / has-touch
      // class setter (first script on every page except About and 404), the
      // home mast morph gate inside .home-mast in index.html, the arrival
      // pre-curtain gate (first in the head of the two homes and the fourteen
      // cases) and the case-opening pending gate (after it on the cases). Hash
      // them so no other inline script can run. JSON-LD blocks are data, not
      // scripts, and need no hash. check-server fails when a body changes.
      // 'report-sample' puts the first characters of a blocked script in its report.
      `script-src 'self' 'report-sample' 'sha256-ZDVNXKWTQo91hI71gIGtTUMR9uPAICIond3wbhrzux0=' 'sha256-ajNAYd+0yNgPcpVjs2eysG1wKi43JcdHSYQTNWQc3WE=' 'sha256-kFAFn3NkiuErEZDGYIGhtN8V/TAKmruXqYqBGtzpn/k=' 'sha256-omJdRt4l13xsZ2235O8IiiERzUD4GMpSC1kV3l1j1Sc='${turnstile ? " https://challenges.cloudflare.com" : ""}`,
      // Inline style attributes and GSAP-driven styles need 'unsafe-inline';
      // fonts are self-hosted (assets/fonts) and base.css still embeds
      // the menu icon as a data: font. Google Fonts is no longer referenced by any page.
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "img-src 'self' data:",
      "media-src 'self'",
      "connect-src 'self' https://eu.i.posthog.com",
      "object-src 'none'",
      // No page has a <base> element; none may be injected.
      "base-uri 'none'",
      "frame-ancestors 'self'",
      "form-action 'self'",
      // Cloudflare Turnstile runs on the three contact pages only.
      ...(turnstile ? ["frame-src https://challenges.cloudflare.com"] : [...trustedTypes]),
      ...(local ? [] : ["upgrade-insecure-requests"]),
      ...CSP_REPORTING,
    ].join("; ")
  );
  next();
});

// One canonical URL per page. The same map is used by both host and path
// canonicalization so an apex + legacy request never needs two redirects.
const WORK_SLUGS = ["benker", "bitpanda", "instructure", "kineticare", "onrobot", "raiffeisen", "sportsgambit", "tulok-wood-art"];
const REDIRECTS = {
  "/index.html": "/",
  "/index": "/",
  "/favicon.ico": "/assets/icons/68f923d010d274634c966a6e_favicon.png",
  "/works.html": "/works",
  "/works/": "/works",
  "/about.html": "/about",
  "/about/": "/about",
  "/ai-integration.html": "/ai-integration",
  "/ai-integration/": "/ai-integration",
  "/hu/ai-tanacsadas-fejlesztes.html": "/hu/ai-tanacsadas-fejlesztes",
  "/hu/ai-tanacsadas-fejlesztes/": "/hu/ai-tanacsadas-fejlesztes",
  // The Hungarian AI offer moved to the phrases people search for (2026-10-21).
  "/hu/ai-integracio": "/hu/ai-tanacsadas-fejlesztes",
  "/hu/ai-integracio.html": "/hu/ai-tanacsadas-fejlesztes",
  "/hu/ai-integracio/": "/hu/ai-tanacsadas-fejlesztes",
  "/privacy.html": "/privacy",
  "/privacy/": "/privacy",
  "/hu/adatvedelem.html": "/hu/adatvedelem",
  "/hu/adatvedelem/": "/hu/adatvedelem",
  "/work/raiffesen": "/work/raiffeisen",
  "/work/raiffesen/": "/work/raiffeisen",
  "/work/raiffesen.html": "/work/raiffeisen",
};
// Pages added with the Hungarian mirror and the contact form (2026-10-06)
// need the same .html and trailing-slash variants as every other page.
for (const page of ["/contact", "/hu/kapcsolat", "/web-development", "/hu/webfejlesztes", "/mvp-development", "/hu/mvp-fejlesztes", "/de/mvp-entwicklung", "/hu/munkak", "/hu/rolam", ...WORK_SLUGS.map((slug) => `/hu/munka/${slug}`),
  // German pages (2026-10-21): the entry page lives at de/index.html like /hu.
  "/de/webentwicklung", "/de/ki-beratung-entwicklung", "/de/datenschutz", "/de/kontakt", "/de/ueber-mich",
  // German works and case studies (2026-10-22).
  "/de/arbeiten", ...WORK_SLUGS.map((slug) => `/de/arbeit/${slug}`)]) {
  REDIRECTS[`${page}.html`] = page;
  REDIRECTS[`${page}/`] = page;
}
// Writing (Írások): list pages and articles generated by
// scripts/build-writing.mjs. Their .html, /index and trailing-slash variants
// 301 to the clean URL by pattern, so a new article needs no server change.
const WRITING_SECTIONS = ["/hu/irasok", "/writing", "/de/wissen"];
for (const section of WRITING_SECTIONS) {
  for (const variant of ["/", "/index", "/index.html", ".html"]) REDIRECTS[`${section}${variant}`] = section;
}
const WRITING_VARIANT = /^(\/(?:hu\/irasok|writing|de\/wissen)\/[a-z0-9]+(?:-[a-z0-9]+)*)(?:\.html|\/)$/;
const LANGUAGE_HOMES = ["/hu", "/de"];
for (const home of LANGUAGE_HOMES) {
  REDIRECTS[`${home}/`] = home;
  REDIRECTS[`${home}/index`] = home;
  REDIRECTS[`${home}/index.html`] = home;
}
for (const slug of WORK_SLUGS) {
  REDIRECTS[`/work/${slug}.html`] = `/work/${slug}`;
  REDIRECTS[`/work/${slug}/`] = `/work/${slug}`;
  REDIRECTS[`/${slug}`] = `/work/${slug}`;
  REDIRECTS[`/${slug}/`] = `/work/${slug}`;
  REDIRECTS[`/${slug}.html`] = `/work/${slug}`;
}

function querySuffix(req) {
  const queryIndex = req.originalUrl.indexOf("?");
  return queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : "";
}

// Canonical host: www.barnanorbert.com. Apex always 301s to www (any path,
// not homepage-only). Railway preview hosts stay on *.up.railway.app unless
// CANONICAL_REDIRECT=1. Localhost never redirects.
const CANONICAL_HOST = "www.barnanorbert.com";

function redirectToCanonical(req, res) {
  const pathName = REDIRECTS[req.path] || req.path.match(WRITING_VARIANT)?.[1] || req.path;
  return res.redirect(301, `https://${CANONICAL_HOST}${pathName}${querySuffix(req)}`);
}

app.use((req, res, next) => {
  const host = req.hostname;
  if (host === "localhost" || host === "127.0.0.1") return next();
  // Railway terminates TLS and reports the scheme the visitor used. A plain
  // http request on the canonical host must not become a duplicate 200 page.
  if (host === CANONICAL_HOST) {
    return req.get("x-forwarded-proto") === "http" ? redirectToCanonical(req, res) : next();
  }
  if (host === "barnanorbert.com") {
    return redirectToCanonical(req, res);
  }
  if (process.env.CANONICAL_REDIRECT === "1" && host.endsWith(".up.railway.app")) {
    return redirectToCanonical(req, res);
  }
  next();
});

// Redirects: legacy .html URLs, /index, and bare /{slug} → /work/{slug}.
// Also the fixed /work/raiffesen misspelling. One canonical URL per page.
app.use((req, res, next) => {
  const target = REDIRECTS[req.path] || req.path.match(WRITING_VARIANT)?.[1];
  if (target) {
    return res.redirect(301, `${target}${querySuffix(req)}`);
  }
  next();
});

// AI agent traffic as PostHog events (lib/agent-analytics.js): searches,
// Markdown requests and AI crawler page fetches. It reads the finished
// response only and is silent outside the deployed site.
const agentAnalytics = createAgentAnalytics();
app.use(agentAnalytics.middleware);

// Search for agents (lib/agent-search.js): the question in, the most relevant
// passages of the site out, as Markdown. It reads no file named by the
// request, so it sits before the private-path filter, which refuses every
// other path that starts with a dot.
app.use(SEARCH_PATH, (req, res, next) => (req.path === "/" ? searchHandler()(req, res).catch(next) : next()));

// The page mount below serves the repo root, so explicitly refuse paths that
// are deployment internals rather than site content (server source, manifests,
// docs, dotfiles). Decode first: express.static decodes percent-encoding when
// resolving, so the filter must see the same path it would serve.
const PRIVATE_PATH =
  /^\/(?:\.|node_modules(?:\/|$)|docs(?:\/|$)|admin-ui(?:\/|$)|scripts(?:\/|$)|tests(?:\/|$)|test-results(?:\/|$)|playwright-report(?:\/|$)|blob-report(?:\/|$)|indicators(?:\/|$)|server\.js$|playwright\.config\.mjs$|package(?:-lock)?\.json$|railway\.json$|nixpacks\.toml$|dockerfile$|claude\.md$|readme\.md$|design\.md$|agents\.md$|tools(?:\/|$)|lib(?:\/|$)|content(?:\/|$))/i;
app.use((req, res, next) => {
  let decoded;
  try {
    decoded = decodeURIComponent(req.path);
  } catch {
    return res.status(400).send("Bad request");
  }
  const slashPath = decoded.replaceAll("\\", "/");
  if (slashPath.includes("\0") || /(?:^|\/)\.{1,2}(?:\/|$)/.test(slashPath)) {
    return sendNotFound(res, req);
  }
  const normalizedPath = path.posix.normalize(slashPath);
  if (PRIVATE_PATH.test(normalizedPath)) return sendNotFound(res, req);
  next();
});

// Contact form: proof-of-work challenge and the Resend relay. Mounted after
// the private-path filter so /api can never expose repository files.
// A delivered message is also counted, anonymously (server_contact_form_submitted).
app.use("/api/contact", createContactRouter({ onDelivered: agentAnalytics.contactDelivered }));

// Policy violation reports from browsers; logged, never stored.
app.use(CSP_REPORT_PATH, createCspReportRouter());

// Shared storage for comments, admin sessions and the traffic counters:
// Postgres when DATABASE_URL is set, in memory otherwise (lib/admin/store.js).
const store = getStore();

// Reader comments on the articles; every comment waits for moderation.
app.use("/api/comments", createCommentsRouter({ store }));

// The admin: API behind a signed-in session, then the built single-page app
// (admin-ui/ is its source, admin/ the committed build).
app.use("/admin/api", createAdminRouter({ store }));
const ADMIN_ROOT = path.join(__dirname, "admin");
app.get(["/admin", "/admin/", "/admin/index.html"], (req, res, next) => {
  if (req.path !== "/admin") return res.redirect(302, "/admin");
  res.setHeader("Cache-Control", "no-store");
  res.sendFile(path.join(ADMIN_ROOT, "index.html"), (err) => {
    if (err) next(err.status === 404 || err.code === "ENOENT" ? undefined : err);
  });
});
app.use(
  "/admin/assets",
  express.static(path.join(ADMIN_ROOT, "assets"), {
    // Vite names every file by its content hash.
    setHeaders(res) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    },
  })
);
app.use("/admin", (req, res) => sendNotFound(res, req));

// A client that asks for text/markdown ahead of HTML gets the page as
// Markdown (lib/agent-search.js). Every other request falls through to the
// HTML below, which is why page responses vary on Accept.
app.use(markdownNegotiation());

// Cookieless daily page counters for the admin (lib/admin/traffic.js).
app.use(createTrafficCounter(store).middleware);

// A native form post (the page's script had not run, or JavaScript is off)
// must never put a message in a URL or a log, and it is never a way around
// the spam checks: the body is not read. The answer is the page itself, at
// the notice that says nothing was sent and how to reach me instead.
app.post(["/contact", "/hu/kapcsolat", "/de/kontakt"], (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.redirect(303, `${req.path}#contact-unsent`);
});

// Only release files whose names contain the first 12 characters of their
// SHA-256 digest are immutable. check-motion and check-editorial-media verify
// these release families; check-server independently verifies every digest. Upload
// ids in media file names and generated source-image hashes are not output-content hashes,
// so those assets must revalidate after a deployment.
const ASSET_ROOT = path.join(__dirname, "assets");
const CONTENT_HASHED_ASSET =
  /^(?:js\/(?:animations|media|arrival|hero-scene|home-composition|immersive-navigation|case-opening|story-motion|ai-motion|contact|physics|comments)\.[a-f0-9]{12}\.js|css\/(?:base|components|case-motion|responsive|arrival|home-composition|case-opening|editorial-sections|compact-navigation|project-index|story|ai-integration|fonts|contact|writing)\.[a-f0-9]{12}\.css|fonts\/(?:inter|funnel-display)-latin(?:-ext)?\.[a-f0-9]{12}\.woff2)$/i;

function isContentHashedAsset(filePath) {
  const relativePath = path.relative(ASSET_ROOT, filePath).split(path.sep).join("/");
  return !relativePath.startsWith("../") && CONTENT_HASHED_ASSET.test(relativePath);
}

app.use(
  "/assets",
  express.static(ASSET_ROOT, {
    setHeaders(res, filePath) {
      // Browsers only accept a speculation rule set under this media type.
      if (path.basename(filePath) === "speculation-rules.json") {
        res.setHeader("Content-Type", "application/speculationrules+json");
      }
      // Express 4's media type table predates AVIF; with nosniff the type
      // must be stated or the image is not shown.
      if (path.extname(filePath) === ".avif") res.setHeader("Content-Type", "image/avif");
      if (isContentHashedAsset(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else {
        res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      }
    },
  })
);

// The error documents themselves must never become successful, indexable pages.
const ERROR_DOCUMENT = /^\/(?:hu\/|de\/)?404(?:\.html)?$/;
app.use((req, res, next) => {
  if (ERROR_DOCUMENT.test(req.path)) return sendNotFound(res, req);
  next();
});

app.get("/", (req, res, next) => {
  if (!googleSiteVerificationToken()) return next();
  fs.readFile(path.join(__dirname, "index.html"), "utf8", (err, html) => {
    if (err) return next(err);
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.type("html").send(injectGoogleSiteVerification(html));
  });
});

// The Hungarian and German homes live at hu/index.html and de/index.html.
// express.static only tries the .html extension when a path is missing, and
// /hu and /de are directories, so route them. The writing list pages live at
// <section>/index.html in the same way.
for (const section of [...LANGUAGE_HOMES, ...WRITING_SECTIONS]) {
  app.get(section, (req, res, next) => {
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.sendFile(path.join(__dirname, section, "index.html"), (err) => {
      if (err) next(err.status === 404 || err.code === "ENOENT" ? undefined : err);
    });
  });
}

// Serve pages; extensions:["html"] maps clean URLs (/works, /work/benker)
// onto the .html files, so no custom path handling is needed.
app.use(
  express.static(__dirname, {
    extensions: ["html"],
    // A bare directory path (/work, /hu, /de) must not 301 to a trailing-slash
    // URL that then 404s; fall through to the error document in one hop.
    redirect: false,
    maxAge: 0,
    setHeaders(res, filePath) {
      if (path.extname(filePath).toLowerCase() === ".html") {
        res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      }
      // Writing RSS feeds (hu/irasok/feed.xml, writing/feed.xml, de/wissen/feed.xml).
      if (path.basename(filePath) === "feed.xml") {
        res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
        // Feeds are for readers, not search results: without this Search
        // Console lists them as "Crawled - currently not indexed".
        res.setHeader("X-Robots-Tag", "noindex");
      }
    },
  })
);

// Anything unmatched is a 404, answered in the language of the request path
// (2026-10-22): /hu/... gets hu/404.html, /de/... de/404.html, the rest 404.html.
function notFoundDocument(requestPath) {
  const prefix = /^\/(hu|de)(?:\/|$)/.exec(requestPath || "");
  return prefix ? path.join(__dirname, prefix[1], "404.html") : path.join(__dirname, "404.html");
}
function sendNotFound(res, req) {
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.status(404).sendFile(notFoundDocument(req && req.path), (err) => {
    if (err && !res.headersSent) res.status(404).send("Page not found");
  });
}
app.use((req, res) => sendNotFound(res, req));

// Express's default error handler echoes a stack trace unless NODE_ENV is
// production. Keep failures generic; the header middleware already ran.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err && Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (status === 404) return sendNotFound(res, req);
  res.setHeader("Cache-Control", "no-store");
  res.status(status).type("text").send(status >= 500 ? "Internal server error" : "Request failed");
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Portfolio running on http://localhost:${PORT}`);
  });
}

module.exports = app;
