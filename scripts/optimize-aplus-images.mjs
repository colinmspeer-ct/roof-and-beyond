import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const sourceDir = process.argv[2] ?? "/workspace/roof-and-beyond-aplus-images/final";
const outputDir = new URL("../public/images/gen/", import.meta.url);
const media = await readFile(new URL("../src/content/media.ts", import.meta.url), "utf8");
const photos = [...media.matchAll(/\bfile\(\s*"([\w-]+)",\s*(\d+),\s*(\d+),/g)];
const expected = new Set(photos.map(([, name]) => `${name}.jpg`));
const originals = (await readdir(sourceDir)).filter((name) => name.endsWith(".jpg"));

if (photos.length === 0 || expected.size !== photos.length ||
    originals.length !== expected.size || originals.some((name) => !expected.has(name))) {
  throw new Error("The final JPGs must match the photo declarations in src/content/media.ts.");
}

const maxBytes = 200_000;
const formats = [
  { name: "webp", initialQuality: 82, effort: 6 },
  { name: "avif", initialQuality: 60, effort: 5 },
];

for (const [, name, width, height] of photos) {
  const source = sharp(join(sourceDir, `${name}.jpg`)).autoOrient().resize({
    width: Number(width),
    height: Number(height),
    fit: "cover",
    position: "centre",
  });

  for (const format of formats) {
    // Sharp strips source metadata by default.
    let buffer;
    for (let quality = format.initialQuality; quality >= 1; quality -= 5) {
      buffer = await source.clone().toFormat(format.name, { quality, effort: format.effort }).toBuffer();
      if (buffer.length <= maxBytes) break;
    }

    if (buffer.length > maxBytes) {
      throw new Error(`${name}.${format.name} exceeds ${maxBytes} bytes at the lowest attempted quality.`);
    }

    await writeFile(new URL(`${name}.${format.name}`, outputDir), buffer);
  }
}
