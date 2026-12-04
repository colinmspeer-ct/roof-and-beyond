#!/usr/bin/env node
/**
 * GitHub Pages has no true HTTP 301 for arbitrary paths. Write static
 * HTML redirects (meta refresh + canonical + JS) so old roof-repair
 * URLs keep working after that service is removed.
 */
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const areas = JSON.parse(readFileSync(join(root, "src/content/generated/areas.json"), "utf8"));
const origin = "https://roofnbeyond.com";

function redirectHtml(toPath, title, description) {
  const dest = `${origin}${toPath}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${dest}">
  <meta http-equiv="refresh" content="0;url=${toPath}">
  <script>location.replace(${JSON.stringify(toPath)});</script>
</head>
<body>
  <p>This page has moved to <a href="${toPath}">${title}</a>.</p>
</body>
</html>
`;
}

function writeRedirect(relDir, toPath, title, description) {
  const dir = join(root, "public", relDir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), redirectHtml(toPath, title, description));
}

writeRedirect(
  "exterior/roof-repair",
  "/exterior/roofing/",
  "Roofing",
  "This address now redirects to the Roofing service page for Roof & Beyond Home Solutions.",
);

let townCount = 0;
for (const town of areas.towns) {
  const from = `where-we-work/${town.countySlug}/${town.slug}/roof-repair`;
  const to = `/where-we-work/${town.countySlug}/${town.slug}/roofing/`;
  writeRedirect(
    from,
    to,
    `Roofing in ${town.name}`,
    `This address now redirects to the Roofing page for houses in ${town.name}, ${town.countyName}, PA.`,
  );
  townCount += 1;
}

console.log(`wrote roof-repair redirects: 1 service page + ${townCount} town pages`);
