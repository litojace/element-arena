/**
 * Paints the skill and rite tiles once, as the pictures the game ships
 * (docs/skill-tiles.md):
 *
 *   npx tsx scripts/skill-tiles/paint.mts
 *
 * Only tiles whose drawing has changed are painted again. PW_CHROMIUM names
 * another Chromium than Playwright's own.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire, registerHooks } from "node:module";

// The effects the drawings call import their painted sheets, which only the
// game's build can read: here a picture is its address.
registerHooks({
  load: (url, context, next) =>
    url.endsWith(".webp")
      ? {
          format: "module",
          source: `export default ${JSON.stringify(url)}`,
          shortCircuit: true,
        }
      : next(url, context),
});
const { PAINTED, printOf, tiles } = await import("./tiles");

const { chromium } = createRequire(import.meta.url)("playwright");
/** Sharp at 3x on the largest card (about 105 px), and in every button. */
const SIZE = 320;
const QUALITY = 0.9;
const PRINTS = `${PAINTED}prints.json`;

mkdirSync(PAINTED, { recursive: true });
const before: Record<string, string> = existsSync(PRINTS)
  ? JSON.parse(readFileSync(PRINTS, "utf8"))
  : {};
const all = tiles();
for (const file of readdirSync(PAINTED))
  if (file.endsWith(".webp") && !all.has(file.slice(5, -5)))
    rmSync(PAINTED + file);

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage();
let painted = 0;
for (const [id, svg] of all) {
  const file = `${PAINTED}tile-${id}.webp`;
  if (before[id] === printOf(svg) && existsSync(file)) continue;
  const data: string = await page.evaluate(
    async ([svg, size, quality]: [string, number, number]) => {
      const image = new Image();
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
        svg.replace("<svg ", `<svg width="${size}" height="${size}" `),
      )}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      canvas.getContext("2d")!.drawImage(image, 0, 0, size, size);
      return canvas.toDataURL("image/webp", quality);
    },
    [svg, SIZE, QUALITY],
  );
  if (!data.startsWith("data:image/webp;base64,"))
    throw new Error(`skill-tiles: this browser wrote no WebP for "${id}"`);
  writeFileSync(file, Buffer.from(data.slice(data.indexOf(",") + 1), "base64"));
  painted++;
}
await browser.close();
writeFileSync(
  PRINTS,
  `${JSON.stringify(Object.fromEntries([...all].map(([id, svg]) => [id, printOf(svg)])), null, 2)}\n`,
);
console.log(`skill-tiles: painted ${painted} of ${all.size}`);
