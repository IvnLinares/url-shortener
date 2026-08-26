import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

function parseField(body, label) {
  const re = new RegExp(`### ${label}\\s*\\n+([^\\n#]*)`, "i");
  const match = body.match(re);
  if (!match) return "";
  const value = match[1].trim();
  return value === "_No response_" ? "" : value;
}

function fail(message) {
  const out = process.env.GITHUB_OUTPUT;
  if (out) appendFileSync(out, `status=error\nmessage=${message}\n`);
  console.error(message);
  process.exit(0);
}

const body = process.env.ISSUE_BODY || "";
const slug = parseField(body, "Slug a eliminar");

if (!slug) {
  fail("⚠️ No se especificó ningún slug para eliminar.");
}

const dataPath = "data/links.json";
const links = existsSync(dataPath) ? JSON.parse(readFileSync(dataPath, "utf-8")) : [];

const exists = links.some((l) => l.slug === slug);
if (!exists) {
  fail(`⚠️ No existe ningún link con el slug "${slug}".`);
}

const remaining = links.filter((l) => l.slug !== slug);
writeFileSync(dataPath, JSON.stringify(remaining, null, 2) + "\n");

const redirectDir = `redirects/${slug}`;
if (existsSync(redirectDir)) {
  rmSync(redirectDir, { recursive: true, force: true });
}

const out = process.env.GITHUB_OUTPUT;
if (out) appendFileSync(out, `status=ok\nslug=${slug}\n`);
console.log(`Deleted short link: ${slug}`);
