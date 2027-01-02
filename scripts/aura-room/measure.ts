/**
 * How low each champion hangs at each distance from its middle, from every
 * side: what an aura on the floor must stay clear of (a tail, a wing, a cape).
 * In aura units round the middle of its floor, from its classic art.
 *
 *   PW_CHROMIUM=<chromium> npx tsx scripts/aura-room/measure.ts
 *
 * Writes tests/unit/low-edges.json, which tests/unit/champions-belt.test.ts reads (through
 * low-edges.ts).
 * Run it again when a champion's own art changes.
 */
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src";
import { AURA_ART_SCALE } from "../../apps/client/src/aura-size";
import {
  creatureSvgRenderer,
  groundEllipse,
} from "../../apps/client/src/creature-design";
import { footprintScale } from "../../apps/client/src/ground";

const OUT = "tests/unit/low-edges.json";
/** From one side to the other, in aura units, and the step between. */
const REACH = { to: 100, step: 2 };
/** Pixels an art unit. */
const PX = 3;
const VIEWS = ["down", "left", "up"] as const;

/** Each column's lowest drawn pixel, in px from the top; -1 for none. */
const lowest = async ([svg, w, h]: readonly [string, number, number]) => {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [w, h];
  const to = canvas.getContext("2d")!;
  to.drawImage(image, 0, 0);
  const { data } = to.getImageData(0, 0, w, h);
  return Array.from({ length: w }, (_, x) => {
    for (let y = h - 1; y >= 0; y--)
      if (data[(y * w + x) * 4 + 3] > 128) return y;
    return -1;
  });
};

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage();
const edges: Record<string, Record<string, (number | null)[]>> = {};
for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
  const unit = AURA_ART_SCALE * footprintScale(id),
    { cx, cy } = groundEllipse(id);
  // Room for the widest reach, whatever the champion's size.
  const half = (REACH.to + REACH.step) * unit,
    box = { x: cx - half, y: -60, w: half * 2, h: 280 },
    [w, h] = [Math.round(box.w * PX), box.h * PX];
  edges[id] = {};
  for (const view of VIEWS) {
    const svg = creatureSvgRenderer(
      id,
      view,
      "normal",
      null,
    )(undefined, `${box.x} ${box.y} ${box.w} ${box.h}`)
      .replace(/<ellipse class="fighter-shadow"[^>]*\/>/, "")
      .replace("<svg", `<svg width="${w}" height="${h}"`);
    const columns = await page.evaluate(lowest, [svg, w, h] as const);
    edges[id][view] = [];
    for (let x = -REACH.to; x <= REACH.to; x += REACH.step) {
      const from = Math.floor((half + (x - REACH.step / 2) * unit) * PX),
        to = Math.ceil((half + (x + REACH.step / 2) * unit) * PX),
        low = Math.max(...columns.slice(from, to));
      edges[id][view].push(
        low < 0
          ? null
          : Math.round(((cy - (box.y + low / PX)) / unit) * 10) / 10,
      );
    }
  }
}
await browser.close();
writeFileSync(OUT, JSON.stringify({ ...REACH, edges }) + "\n");
