/**
 * The water's edge of "Nobody Leaves": where the sea waits once it has gone
 * out, along the line the king's bubble must not cross. One uneven run of
 * foam from wall to wall, never the same twice, with wet sand and a thin
 * film of water on the sea's side of it. Painted once, over the seabed
 * (tidelotl-seabed.ts); tidelotl-sand.ts lets it breathe and reddens it.
 */
import { NOBODY_LEAVES } from "../../../../../packages/shared/src/story/nobody-leaves";
import { FLOOD } from "../../raid-lagoon-pieces";
import type { Ctx, MapPiece } from "../../raid-map-atlas";
import { clamp01, fbm, texture, valueNoise } from "../../world-art/brush";
import { sandEdge, thinOut, waver } from "./tidelotl-seabed";

/** The pieces' names, bottom to top. */
export const SHORE = {
  wet: "shoreWet",
  film: "shoreFilm",
  old: "shoreOldLace",
  lace: "shoreLace",
  danger: "shoreDanger",
} as const;

/** From the floor's top down to the line, and how far below it anything reaches (px). */
const LINE = NOBODY_LEAVES.reefY - FLOOD.y;
const BELOW = 34;

/** The edge at x, about the line: long tongues, small ones on them (floor px). */
export const edgeAt = (x: number) =>
  LINE + 9 * waver(x * 0.9) + 9 * (fbm(x / 74, 3.7, 811, 4) - 0.5) * 2;

type Texel = [number, number, number, number];
const texel = (r: number, g: number, b: number, a: number): Texel => [
  r,
  g,
  b,
  255 * clamp01(a),
];

/** How near a texel is to the web between foam bubbles: 1 on it, 0 in a hole. */
function web(x: number, y: number, size: number, seed: number) {
  // Stretched along the edge, and pulled about, so no cell looks laid out.
  const u =
      x / (size * 1.5) + (valueNoise(x / 31, y / 23, seed + 5) - 0.5) * 1.3,
    v = y / size + (valueNoise(x / 27, y / 29, seed + 6) - 0.5) * 1.3;
  const i = Math.floor(u),
    j = Math.floor(v);
  let first = 9,
    second = 9;
  for (let dj = -1; dj <= 1; dj++)
    for (let di = -1; di <= 1; di++) {
      const d = Math.hypot(
        i + di + valueNoise(i + di, j + dj, seed) - u,
        j + dj + valueNoise(i + di, j + dj, seed + 1) - v,
      );
      if (d < first) [first, second] = [d, first];
      else if (d < second) second = d;
    }
  return clamp01(1 - (second - first) / 0.34);
}

/** Foam, `seaward` px from its leading edge: a full lip, then a web thinning out. */
function foamAt(x: number, y: number, seaward: number, seed: number) {
  if (seaward < -1.5) return 0;
  const lip = 5 + 7 * fbm(x / 26, 1.5, seed + 9, 3),
    reach = 22 + 34 * fbm(x / 90, 8.1, seed + 10, 3);
  const solid = clamp01((lip - seaward) / 3) * clamp01((seaward + 1.5) / 1.5);
  const thins = clamp01(1 - (seaward - lip) / reach);
  return Math.max(solid, web(x, y, 11, seed) * thins ** 0.8 * 0.95);
}

/** A piece the floor's width, from its top down past the line, thin at the walls. */
const alongShore = (
  name: string,
  res: number,
  paint: (c: Ctx) => void,
): MapPiece => ({
  name,
  w: FLOOD.w,
  h: LINE + BELOW,
  ax: 0,
  ay: 0,
  res,
  draw: (c) => {
    c.save();
    sandEdge(c);
    c.clip();
    paint(c);
    thinOut(c);
    c.restore();
  },
});

const over = (
  c: Ctx,
  from: number,
  cell: number,
  color: (x: number, y: number) => Texel,
) => texture(c, 0, from, FLOOD.w, LINE + BELOW - from, cell, color);

/** Dark, soaked sand from the sea to a little past the edge. */
const drawWet = (c: Ctx) =>
  over(c, 0, 4, (x, y) => {
    const past = y - edgeAt(x) - 6 - 12 * fbm(x / 60, 5.2, 821, 3);
    return texel(98, 72, 44, 0.56 * clamp01(1 - past / 10));
  });

/** The film of water: clear at the edge, green and deeper the further out. */
const drawFilm = (c: Ctx) =>
  over(c, 0, 3, (x, y) => {
    const sea = edgeAt(x) - y;
    if (sea < 0) return texel(0, 0, 0, 0);
    const deep = clamp01(sea / 150);
    // Light in a net on the bottom, as shallow water throws it.
    const net = web(x * 0.5, y * 0.7, 17, 831) ** 3 * (1 - deep) * 0.5;
    return texel(
      112 - 62 * deep + 120 * net,
      188 - 44 * deep + 60 * net,
      184 - 30 * deep + 56 * net,
      Math.min(1, sea / 9) * (0.24 + 0.5 * deep) + net * 0.3,
    );
  });

const drawLace = (c: Ctx) => {
  // Its shade on the sand it is running up.
  over(c, LINE - 40, 2, (x, y) => {
    const past = y - edgeAt(x);
    return texel(70, 48, 26, past < -3 ? 0 : 0.42 * clamp01(1 - past / 6));
  });
  over(c, LINE - 100, 1.25, (x, y) => {
    const a = foamAt(x, y, edgeAt(x) - y, 841);
    return texel(246, 253, 250, a);
  });
};

/** The wave before: a fainter web further out. */
const drawOldLace = (c: Ctx) =>
  over(c, 0, 1.75, (x, y) => {
    const at =
      LINE - 74 + 16 * waver(x * 0.7 + 900) + 12 * fbm(x / 80, 6, 851, 3);
    return texel(236, 250, 246, 0.8 * foamAt(x, y, at - y, 853));
  });

/** The same edge in the raids' danger colour, with a soft glow about it. */
const drawDanger = (c: Ctx) =>
  over(c, LINE - 80, 1.75, (x, y) => {
    const sea = edgeAt(x) - y;
    const glow = 0.5 * Math.exp(-((sea / 17) ** 2));
    return texel(255, 64, 89, Math.max(glow, foamAt(x, y, sea, 841)));
  });

export const shorePieces = (): MapPiece[] => [
  alongShore(SHORE.wet, 0.4, drawWet),
  alongShore(SHORE.film, 0.5, drawFilm),
  alongShore(SHORE.old, 0.75, drawOldLace),
  alongShore(SHORE.lace, 1, drawLace),
  alongShore(SHORE.danger, 0.75, drawDanger),
];
