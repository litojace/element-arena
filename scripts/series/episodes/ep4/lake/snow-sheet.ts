/**
 * The rough middle of the lake: a sheet of old snow lies on the ice, as thick
 * as a finger. Light on top, a thin blue side under its rim, a soft shade on
 * the ice, and a few loose clumps before it. The box comes to rest on its tip.
 */
import {
  clamp01,
  fbm,
  hash01,
  hex,
  mix,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas } from "../../../engine/paint";
import { CM, lying, type Surface } from "../../ep2/kitchen/surfaces";
import { clearedAt, type Clearing, type Part } from "./ground";
import { roughFrom } from "./map";

/** How thick it lies, in units. */
const THICK = 0.034;
/** It is laid in slices, each a little higher and a little smaller: a round
 *  rim, and a clump is a small mound. */
const SLICES = [0.2, 0.42, 0.62, 0.8, 0.93] as const;
/** So much smaller its top is than its foot, in units. */
const ROUND = 0.03;
const COLORS = {
  top: hex("#f8fbff"),
  hollow: hex("#cbdaf0"),
  side: hex("#86a3cf"),
  shade: hex("#0b1c36"),
} as const;
/** A lens sees the ice at a slant: what is to look round is this much deeper
 *  than it is wide. */
const SLANT = 2.6;
/** So far before its rim a clump may lie, in units. */
const LOOSE = 0.85;
/** Its shade on the ice reaches so far, in units. */
const SHADED = 0.07;
/** No part of it is left of here, nor any clump. */
const FIRST = roughFrom(-1.35) - 1.4;

/** Units inside the sheet; over the ice below 0. Large bows, small ones on
 *  them. */
const insideAt = (x: number, y: number) =>
  x -
  roughFrom(y) -
  0.72 +
  (fbm(x * 1.5, (y * 1.5) / SLANT, 83, 3) - 0.5) * 1.1 +
  (fbm(x * 5.5, (y * 5.5) / SLANT, 29, 3) - 0.5) * 0.3;

/** Right before the box none lies: it would hang in the box's mirror. */
const BARE = { across: [24.6, 26.7], deep: [-2.2, 0.6] } as const;
const isBare = (x: number, y: number) =>
  x > BARE.across[0] &&
  x < BARE.across[1] &&
  y > BARE.deep[0] &&
  y < BARE.deep[1];
interface Clump {
  x: number;
  y: number;
  size: number;
}
const CELL = 0.24;
/** The clumps before the rim: the nearer to it the more. */
function clumpsIn({ across, deep }: Part): Clump[] {
  const found: Clump[] = [],
    tall = CELL * SLANT;
  // (Far off they are smaller than a pixel.)
  for (
    let row = Math.floor(Math.max(deep[0], -14) / tall) - 1;
    row * tall < deep[1] + tall;
    row++
  )
    for (
      let col = Math.floor(Math.max(across[0], FIRST) / CELL) - 1;
      col * CELL < across[1] + CELL;
      col++
    ) {
      const x = (col + hash01(col, row)) * CELL,
        y = (row + hash01(row, col + 91)) * tall,
        before = -insideAt(x, y);
      if (before < 0 || before > LOOSE || isBare(x, y)) continue;
      const rare = 0.42 * (1 - before / LOOSE) ** 1.6;
      if (hash01(col + 17, row + 5) < rare)
        found.push({ x, y, size: 0.012 + 0.03 * hash01(col, row + 33) ** 2 });
    }
  return found;
}
/** How deep each pixel lies inside the sheet or a clump. */
function paintInside(part: Part, melted?: Clearing) {
  const { across, deep, dense } = part,
    a = CM * dense,
    width = Math.max(1, Math.round((across[1] - across[0]) * a)),
    height = Math.max(1, Math.round((deep[1] - deep[0]) * a)),
    inside = new Float32Array(width * height);
  for (let py = 0; py < height; py++)
    for (let px = 0; px < width; px++) {
      const x = across[0] + px / a,
        y = deep[0] + py / a;
      inside[py * width + px] = x < FIRST ? -LOOSE : insideAt(x, y);
    }
  for (const { x, y, size } of clumpsIn(part)) {
    const mx = (x - across[0]) * a,
      my = (y - deep[0]) * a,
      r = (size + SHADED) * a,
      long = r * SLANT;
    for (
      let py = Math.max(0, Math.floor(my - long));
      py <= Math.min(height - 1, my + long);
      py++
    )
      for (
        let px = Math.max(0, Math.floor(mx - r));
        px <= Math.min(width - 1, mx + r);
        px++
      ) {
        const off = Math.hypot(px - mx, (py - my) / SLANT) / a,
          at = py * width + px;
        inside[at] = Math.max(inside[at], size - off);
      }
  }
  if (melted)
    for (let py = 0; py < height; py++)
      for (let px = 0; px < width; px++) {
        const gone = clearedAt(across[0] + px / a, deep[0] + py / a, melted),
          at = py * width + px;
        inside[at] = Math.min(inside[at], 0.5 - gone);
      }
  return { inside, width, height };
}
/** What a pixel shows, so deep inside: its color and how much of it. */
type Shows = (inside: number, x: number, y: number) => readonly [RGB, number];
const RIM = 40;
const isSnow = (inside: number) => clamp01(inside * RIM + 0.5);
const topShows: Shows = (inside, x, y) => {
  const wave = fbm(x * 2.1, (y * 2.1) / SLANT, 47, 3),
    hollow = clamp01((0.54 - wave) * 3) * clamp01(inside / 0.12);
  return [mix(COLORS.top, COLORS.hollow, hollow), isSnow(inside - ROUND)];
};
const sideShows =
  (high: number): Shows =>
  (inside) => [
    mix(COLORS.side, COLORS.top, high ** 2.4),
    isSnow(inside - ROUND * high ** 2),
  ];
/** On the ice right before the rim. */
const shadeShows: Shows = (inside) => [
  COLORS.shade,
  0.34 * clamp01(1 + inside / SHADED) ** 2,
];
export function layOfSnow(part: Part, melted?: Clearing): Surface[] {
  const { across, deep, dense } = part;
  if (across[1] < FIRST) return [];
  const a = CM * dense,
    { inside, width, height } = paintInside(part, melted);
  if (!inside.some((it) => it > -SHADED)) return [];
  const paint = (shows: Shows) => {
    const { canvas, c } = newCanvas(width, height),
      image = c.createImageData(width, height);
    for (let i = 0; i < inside.length; i++) {
      if (inside[i] <= -SHADED) continue;
      const px = i % width,
        [color, k] = shows(
          inside[i],
          across[0] + px / a,
          deep[0] + (i - px) / width / a,
        );
      for (let n = 0; n < 3; n++) image.data[i * 4 + n] = color[n];
      image.data[i * 4 + 3] = 255 * k;
    }
    c.putImageData(image, 0, 0);
    return canvas;
  };
  const at = (art: HTMLCanvasElement, up: number): Surface => ({
    ...{ art, corners: lying(across, deep, up) },
  });
  return [
    at(paint(shadeShows), 0),
    ...SLICES.map((k) => at(paint(sideShows(k)), THICK * k)),
    at(paint(topShows), THICK),
  ];
}
