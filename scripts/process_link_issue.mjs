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

function fail(message) {
  const out = process.env.GITHUB_OUTPUT;
  if (out) appendFileSync(out, `status=error\nmessage=${message}\n`);
  console.error(message);
  process.exit(0); // don't fail the workflow run, just report on the issue
}

const body = process.env.ISSUE_BODY || "";
const pagesBase = (process.env.PAGES_BASE_PATH || "").replace(/\/$/, "");
const pagesUrl = process.env.PAGES_URL || "";

let url = parseField(body, "URL original");
let slug = parseField(body, "Slug personalizado \\(opcional\\)");

try {
  // eslint-disable-next-line no-new
  new URL(url);
} catch {
  fail(`⚠️ La URL "${url}" no es válida. Edita el issue y vuelve a abrirlo.`);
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

links.push({
  slug,
  original_url: url,
  created_at: new Date().toISOString(),
  click_count: 0,
});
writeFileSync(dataPath, JSON.stringify(links, null, 2) + "\n");

const redirectDir = `redirects/${slug}`;
mkdirSync(redirectDir, { recursive: true });
writeFileSync(
  `${redirectDir}/index.html`,
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="refresh" content="0; url=${url}" />
    <title>Redirecting…</title>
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
