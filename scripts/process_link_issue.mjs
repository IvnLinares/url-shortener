import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { appendFileSync } from "node:fs";

const SLUG_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const CUSTOM_SLUG_RE = /^[a-zA-Z0-9_-]{3,32}$/;

function parseField(body, label) {
  const re = new RegExp(`### ${label}\\s*\\n+([^\\n#]*)`, "i");
  const match = body.match(re);
  if (!match) return "";
  const value = match[1].trim();
  return value === "_No response_" ? "" : value;
}

function generateSlug() {
  let out = "";
  for (let i = 0; i < 7; i++) {
    out += SLUG_ALPHABET[randomBytes(1)[0] % SLUG_ALPHABET.length];
  }
  return out;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fail(message) {
  const out = process.env.GITHUB_OUTPUT;
  if (out) appendFileSync(out, `status=error\nmessage=${message}\n`);
  console.error(message);
  process.exit(0); // don't fail the workflow run, just report on the issue
}

// Best-effort preview of the target page. The Action fetches a URL the issue author chose, with no
// credentials attached and a short timeout, so a hostile target can at worst waste a few seconds of
// a public, unauthenticated runner — not exfiltrate anything.
async function fetchPreview(targetUrl) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; url-shortener-bot/1.0)" },
    });
    clearTimeout(timeout);
    const html = (await res.text()).slice(0, 100_000);
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i);
    return {
      title: titleMatch ? titleMatch[1].trim().slice(0, 200) : null,
      description: descMatch ? descMatch[1].trim().slice(0, 300) : null,
    };
  } catch {
    return { title: null, description: null };
  }
}

const body = process.env.ISSUE_BODY || "";
const pagesBase = (process.env.PAGES_BASE_PATH || "").replace(/\/$/, "");
const pagesUrl = process.env.PAGES_URL || "";

let url = parseField(body, "URL original");
let slug = parseField(body, "Slug personalizado \\(opcional\\)");
const expiresInDaysRaw = parseField(body, "Expira en X d\\u00edas \\(opcional\\)");

try {
  // eslint-disable-next-line no-new
  new URL(url);
} catch {
  fail(`⚠️ La URL "${url}" no es válida. Edita el issue y vuelve a abrirlo.`);
}

let expiresAt = null;
if (expiresInDaysRaw) {
  const days = Number(expiresInDaysRaw);
  if (!Number.isInteger(days) || days <= 0) {
    fail(`⚠️ "Expira en X días" debe ser un número entero positivo (recibido: "${expiresInDaysRaw}").`);
  }
  expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

const dataPath = "data/links.json";
const links = existsSync(dataPath) ? JSON.parse(readFileSync(dataPath, "utf-8")) : [];

if (slug) {
  if (!CUSTOM_SLUG_RE.test(slug)) {
    fail(`⚠️ El slug "${slug}" no es válido (3-32 caracteres: letras, números, "-" o "_").`);
  }
  if (links.some((l) => l.slug === slug)) {
    fail(`⚠️ El slug "${slug}" ya está en uso, elige otro.`);
  }
} else {
  do {
    slug = generateSlug();
  } while (links.some((l) => l.slug === slug));
}

const shortUrl = `${pagesUrl}${pagesBase}/${slug}/`;
const preview = await fetchPreview(url);

links.push({
  slug,
  original_url: url,
  created_at: new Date().toISOString(),
  expires_at: expiresAt,
  click_count: 0,
});
writeFileSync(dataPath, JSON.stringify(links, null, 2) + "\n");

const redirectDir = `redirects/${slug}`;
mkdirSync(redirectDir, { recursive: true });

const ogTitle = escapeHtml(preview.title || url);
const ogDescription = preview.description ? escapeHtml(preview.description) : null;

writeFileSync(
  `${redirectDir}/index.html`,
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="refresh" content="0; url=${url}" />
    <meta name="robots" content="noindex, nofollow" />
    <title>${ogTitle}</title>
    <meta property="og:title" content="${ogTitle}" />
    ${ogDescription ? `<meta property="og:description" content="${ogDescription}" />\n    ` : ""}<meta property="og:url" content="${shortUrl}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary" />
    <link rel="canonical" href="${url}" />
  </head>
  <body>
    <p>Redirecting to <a href="${url}">${url}</a>...</p>
    <script>window.location.replace(${JSON.stringify(url)});</script>
  </body>
</html>
`
);

const out = process.env.GITHUB_OUTPUT;
if (out) {
  appendFileSync(out, `status=ok\nslug=${slug}\nshort_url=${shortUrl}\noriginal_url=${url}\n`);
}
console.log(`Created short link: ${shortUrl} -> ${url}`);
