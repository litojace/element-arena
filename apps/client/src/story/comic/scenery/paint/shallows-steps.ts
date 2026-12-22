/**
 * Tidelotl's stonework close up (chapter 2, panels 10, 15 and 16): treads
 * worn round at the edge, wet and weedy where the tide has been, and the
 * sunken colonnade's columns.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";
import { weedClump } from "./shallows-flats";
import { barnacle } from "./shallows-wood";

type Pts = readonly (readonly [number, number])[];

/** `col` with moss grown over it in the hollows, gone to nothing at its edge. */
export function mossed(
  col: RGB,
  x: number,
  y: number,
  seed: number,
  most: number,
) {
  const grown =
    fbm(x, y, seed, 4) + (fbm(x * 9, y * 6, seed + 1, 2) - 0.5) * 0.22;
  return mix(col, SHALLOWS.moss, clamp01((grown - 0.55) * 5) * most);
}

/**
 * A face of cut stone: blocks `block` wide with mortar between, moss where
 * it holds, `wet` (0..1) of it dark and shining with the last of the sea.
 */
export function masonry(
  c: Ctx,
  pts: Pts,
  o: { seed: number; block: number; light: number; wet?: number },
) {
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0,
    h = Math.max(...ys) - y0;
  const wet = o.wet ?? 0;
  trace(c, pts);
  c.fillStyle = css(SHALLOWS.ruin);
  c.fill();
  trace(c, pts);
  grain(c, { x: x0, y: y0, w, h }, 1, (x, y) => {
    const at = x + (fbm(y / 20, o.seed, o.seed, 2) - 0.5) * 5;
    const n = Math.floor(at / o.block + hash01(o.seed, 2));
    const into = at / o.block + hash01(o.seed, 2) - n;
    const v = (y - y0) / h;
    let col = tone(
      SHALLOWS.ruin,
      o.light +
        (hash01(n, o.seed) - 0.5) * 0.2 +
        (fbm(x / 22, y / 11, o.seed + 1, 4) - 0.5) * 0.44,
    );
    col = mossed(col, x / 46, y / 15, o.seed + 2, 0.5);
    // Wet stone: darker, with the sky lying along it.
    const damp =
      clamp01((fbm(x / 120, y / 20, o.seed + 3, 3) - 0.62 + wet * 0.5) * 5) *
      wet;
    col = mix(col, SHALLOWS.ruinDeep, damp * 0.55);
    if (fbm(x / 60, y / 3, o.seed + 4, 2) > 0.62)
      col = mix(col, SHALLOWS.foam, damp * 0.2);
    const joint = Math.min(into, 1 - into) * o.block;
    if (joint < 1.8) col = tone(col, -0.42);
    else if (joint < 4 && into < 0.5) col = tone(col, 0.14);
    if (v < 0.12) col = tone(col, 0.12);
    return [...col, 255] as [number, number, number, number];
  });
  trace(c, pts);
  ink(c, 2.4, 0.75);
}

export interface Flight {
  n: number;
  rise: number;
  run: number;
  seed: number;
  /** How wet it is, 0 to 1. */
  wet: number;
}

/** The treads of a `flight`, lowest first: far edge, then near, clockwise. */
export const treadsOf = (
  x: number,
  y: number,
  half: number,
  { n, rise, run }: Flight,
): Pts[] =>
  Array.from({ length: n }, (_, i) => {
    const hw = half * (1 - i * 0.075),
      top = y - (rise + run) * i;
    return [
      [x - hw + 14, top - rise - run],
      [x + hw - 14, top - rise - run],
      [x + hw, top - rise],
      [x - hw, top - rise],
    ];
  });

/**
 * A flight of broad steps facing the eye: `n` treads from the foot at
 * (x, y) going up and back, the lowest `half` wide each way.
 */
export function flight(c: Ctx, x: number, y: number, half: number, o: Flight) {
  const treads = treadsOf(x, y, half, o);
  // From the top down, so each tread lies in front of the riser behind it.
  for (let i = o.n - 1; i >= 0; i--) {
    const hw = half * (1 - i * 0.075),
      top = y - (o.rise + o.run) * i;
    const nextHw = half * (1 - (i + 1) * 0.075);
    masonry(c, treads[i], {
      seed: o.seed + i * 5,
      block: 150,
      light: 0.2,
      wet: o.wet,
    });
    // The shade the next riser drops on this tread.
    if (i < o.n - 1)
      castShade(
        c,
        (g) => {
          g.beginPath();
          g.rect(
            x - nextHw + 10,
            top - o.rise - o.run,
            nextHw * 2 - 10,
            o.run * 0.36,
          );
          g.fill();
        },
        5,
      );
    masonry(
      c,
      [
        [x - hw, top - o.rise],
        [x + hw, top - o.rise],
        [x + hw, top],
        [x - hw, top],
      ],
      { seed: o.seed + 2 + i * 5, block: 190, light: -0.18, wet: o.wet },
    );
    for (let k = 0; k < 16; k++) {
      const u = hash01(k, o.seed + i * 7);
      if (u > 0.62)
        barnacle(
          c,
          x + (hash01(k, i + 3) - 0.5) * hw * 1.9,
          top - hash01(k, i + 9) * o.rise * 0.6,
          2.4 + u * 3,
        );
    }
    for (let k = 0; k < 3; k++)
      weedClump(
        c,
        x + (hash01(k, i + 40) - 0.5) * hw * 1.8,
        top - o.rise + 3,
        34,
        520 + i * 4 + k,
      );
  }
}

/** One column of the sunken colonnade: drums, some gone; its foot at (x, y). */
export function brokenColumn(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  drums: number,
  seed: number,
) {
  const dh = s * 0.92;
  for (let i = 0; i < drums; i++) {
    const w = s * (0.5 - i * 0.012),
      y1 = y - i * dh,
      y0 = y1 - dh;
    const slip = (hash01(i, seed) - 0.5) * s * 0.09;
    const sag = s * 0.07;
    // The last is broken off at a slant.
    const cut = i === drums - 1 ? s * (0.18 + hash01(seed, 3) * 0.3) : 0;
    const pts: Pts = [
      [x + slip - w, y0 + cut],
      [x + slip - w * 0.2, y0 + cut * 0.15],
      [x + slip + w * 0.35, y0 + cut * 0.5],
      [x + slip + w, y0],
      [x + slip + w, y1],
      [x + slip + w * 0.6, y1 + sag * 0.8],
      [x + slip, y1 + sag],
      [x + slip - w * 0.6, y1 + sag * 0.8],
      [x + slip - w, y1],
    ];
    trace(c, pts);
    c.fillStyle = css(SHALLOWS.ruin);
    c.fill();
    trace(c, pts);
    grain(c, { x: x + slip - w, y: y0, w: w * 2, h: dh + sag }, 1, (tx, ty) => {
      const u = (tx - x - slip) / w;
      // Flutes: evenly round the shaft, so they crowd toward its sides.
      const flute = Math.sin(
        Math.asin(clamp01(Math.abs(u)) * 0.995) * 14 * Math.sign(u),
      );
      let col = tone(
        SHALLOWS.ruin,
        0.16 -
          u * 0.34 +
          flute * 0.13 +
          (fbm(tx / 9, ty / 14, seed + i, 3) - 0.5) * 0.4,
      );
      col = mossed(col, tx / (s * 0.5), ty / (s * 0.4), seed + 5, 0.5);
      // Weed as high as the tide has stood, ragged at its top.
      if (i === 0) {
        const high = dh * (0.3 + fbm(tx / 7, 0.5, seed + 8, 2) * 0.3);
        col = mix(col, SHALLOWS.weed, clamp01((ty - y1 + high) / 6) * 0.5);
      }
      // A drum is round: its edges fall into shade above and below.
      const lip = Math.min(ty - y0, y1 - ty);
      if (lip < 4) col = tone(col, -0.22 * (1 - lip / 4));
      return [...col, 255] as [number, number, number, number];
    });
    trace(c, pts);
    ink(c, 2, 0.7);
  }
}
