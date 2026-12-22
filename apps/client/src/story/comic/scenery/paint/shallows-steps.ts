/**
 * Tidelotl's stonework close up (chapter 2, panels 10, 15 and 16): a face
 * of cut blocks, wet and mossy where the tide has been, and the sunken
 * colonnade's columns. Floors and stairs are shallows-paving.ts.
 */
import {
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
} from "./brush";
import { SHALLOWS } from "./shallows-palette";
import { mossed } from "./shallows-moss";

type Pts = readonly (readonly [number, number])[];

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
