import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const dataPath = "data/links.json";
const links = existsSync(dataPath) ? JSON.parse(readFileSync(dataPath, "utf-8")) : [];

const now = Date.now();
const expired = links.filter((l) => l.expires_at && new Date(l.expires_at).getTime() <= now);
const remaining = links.filter((l) => !(l.expires_at && new Date(l.expires_at).getTime() <= now));

for (const link of expired) {
  const redirectDir = `redirects/${link.slug}`;
  if (existsSync(redirectDir)) {
    rmSync(redirectDir, { recursive: true, force: true });
  }
}

const out = process.env.GITHUB_OUTPUT;
if (expired.length > 0) {
  writeFileSync(dataPath, JSON.stringify(remaining, null, 2) + "\n");
  console.log(`Pruned ${expired.length} expired link(s): ${expired.map((l) => l.slug).join(", ")}`);
  if (out) appendFileSync(out, `pruned=true\ncount=${expired.length}\n`);
} else {
  console.log("No expired links to prune.");
  if (out) appendFileSync(out, `pruned=false\ncount=0\n`);
}
