/**
 * What lies past the finale's hall, behind its roots and its old arches: the
 * round gallery that ran under the Coliseum's first floor, arch after arch,
 * paler and bluer the deeper it goes, with a night's light hanging in its
 * dust. It gives the hall its depth.
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  mix,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { MOONBEAMS } from "./moonbeams";
import { OPENS, footAt } from "./place";

/** The air in it: dark under the roof, pale where the light hangs. */
const DARK: RGB = [38, 36, 66];
const AIR: RGB = [112, 122, 178];
const FLOOR: RGB = [74, 72, 112];

/** Two rows of its arches, the farther first. */
const ROWS = [
  { gap: 118, pier: 20, spring: 262, foot: 366, stone: 0.62, seed: 1851 },
  { gap: 196, pier: 36, spring: 246, foot: 384, stone: 0.4, seed: 1853 },
] as const;

/** How much night light hangs in the air at a place. */
function lightAt(x: number, y: number) {
  const up = clamp01((y - 40) / 190);
  const low = 1 - clamp01((y - 330) / 90) * 0.45;
  const near = MOONBEAMS.reduce(
    (most, { lands }) => Math.max(most, Math.exp(-(((x - lands) / 230) ** 2))),
    0,
  );
  const dust = fbm(x / 190, y / 90, 1861, 4) - 0.5;
  return clamp01((0.34 + near * 0.62 + dust * 0.5) * up * low);
}
const airAt = (x: number, y: number): RGB => mix(DARK, AIR, lightAt(x, y));

export function farGallery(c: Ctx, width: number) {
  const from = OPENS - 30,
    foot = 470;
  c.beginPath();
  c.rect(from, -26, width - from, foot + 26);
  grain(c, { x: from, y: -26, w: width - from, h: foot + 26 }, 2.5, (x, y) => {
    const ground = clamp01((y - 352) / 14);
    const mottled = fbm(x / 60, y / 12, 1863, 3) - 0.5;
    return mix(
      airAt(x, y),
      mix(FLOOR, DARK, clamp01(0.3 - mottled)),
      ground * 0.85,
    );
  });
  for (const row of ROWS) arcade(c, row, from, width);
}

/** One row: its wall over the arches, its piers, and here and there a gap
 *  where one fell in. */
function arcade(
  c: Ctx,
  { gap, pier, spring, foot, stone, seed }: (typeof ROWS)[number],
  from: number,
  width: number,
) {
  const top = spring - gap * 0.72;
  const r = (gap - pier) / 2;
  c.beginPath();
  c.rect(from, top, width - from, foot - top);
  for (let i = 0, x = from - gap * 0.3; x < width + gap; x += gap, i++) {
    // Where one has fallen, the air stands open to the roof.
    const fell = hash01(i, seed) > 0.8;
    c.moveTo(x + pier / 2, foot);
    if (fell) {
      c.lineTo(x + pier / 2 + 3, spring + 26);
      c.lineTo(x + pier / 2 - 7, spring - 8);
      c.lineTo(x + pier / 2 + 8, top - 1);
      c.lineTo(x + gap - pier / 2 - 14, top - 1);
      c.lineTo(x + gap - pier / 2 + 5, spring - 22);
    } else {
      c.lineTo(x + pier / 2, spring);
      c.arc(x + gap / 2, spring, r, Math.PI, 0);
    }
    c.lineTo(x + gap - pier / 2, foot);
    c.closePath();
  }
  c.save();
  c.clip("evenodd");
  c.beginPath();
  c.rect(from, top, width - from, foot - top);
  grain(c, { x: from, y: top, w: width - from, h: foot - top }, 2, (x, y) => {
    const course = Math.abs((((y - top) / 15) % 1) - 0.5) > 0.44 ? -0.12 : 0;
    const pits = fbm(x / 9, y / 7, seed, 3) - 0.5;
    const k = stone + pits * 0.3 + course;
    return mix(DARK, airAt(x, y), clamp01(k));
  });
  c.restore();
}

/** The dust that lies between the gallery and the hall, over its foot. */
export function galleryMist(c: Ctx, width: number) {
  for (let x = OPENS + 60; x < width; x += 150)
    bloom(c, x, footAt(x) - 26, 170, 40, AIR, 0.16);
  c.fillStyle = css(AIR, 0.05);
  c.fillRect(OPENS, 60, width - OPENS, 340);
}
