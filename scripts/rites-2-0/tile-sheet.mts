/**
 * The skill tiles beside the fight, for a look (docs/rites-2-0/drawing-tiles.md):
 *
 *   npx tsx scripts/rites-2-0/tile-sheet.mts <out.png> <champion>...
 *
 * A champion has two rows, the fight over the new tile, and each tile once
 * more as the fight's button shows it: round, at 64 and 44 px. With SIZE=512
 * the tiles are large enough to check every small mark.
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { CHARACTERS } from "../../packages/shared/src/index";
import { skillTile } from "../../apps/client/src/skill-things/tile";

const { chromium } = createRequire(import.meta.url)("playwright");
const [out, ...champions] = process.argv.slice(2);
const SIZE = Number(process.env.SIZE) || 256;
const FIGHT = new URL("../../docs/rites-2-0/fight/", import.meta.url).pathname;

const picture = (type: string, body: Buffer, size: number, round = false) =>
  `<img style="width:${size}px;height:${size}px;${round ? "border-radius:50%" : ""}" src="data:image/${type};base64,${body.toString("base64")}">`;
const blank = `<i style="width:${SIZE}px;height:${SIZE}px"></i>`;

const cells = champions.flatMap((id) => {
  const champion = CHARACTERS[id as keyof typeof CHARACTERS];
  if (!champion) throw new Error(`tile-sheet: no champion "${id}"`);
  return [champion.basic, ...champion.skills].map((ability) => {
    const fight = `${FIGHT}${ability.id}.webp`;
    const svg = skillTile(ability.name);
    const tile = (size: number, round = false) =>
      svg ? picture("svg+xml", Buffer.from(svg), size, round) : blank;
    return `<div>${existsSync(fight) ? picture("webp", readFileSync(fight), SIZE) : blank}${tile(SIZE)}<p>${tile(64, true)}${tile(44, true)}<b>${ability.name}</b></p></div>`;
  });
});
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage({
  viewport: { width: 5 * (SIZE + 10) + 10, height: 800 },
});
await page.setContent(
  `<style>body{margin:0;padding:10px;background:#f4ead5;color:#0d0d0f;font:15px sans-serif;display:grid;grid-template-columns:repeat(5,${SIZE}px);gap:10px}img,i{display:block;margin-bottom:6px}p{display:flex;gap:8px;align-items:center;margin:0 0 8px}</style>${cells.join("")}`,
);
await page.locator("body").screenshot({ path: out });
await browser.close();
