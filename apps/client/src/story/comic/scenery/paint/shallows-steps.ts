/**
 * Tidelotl's stonework close up (chapter 2, panels 10, 15 and 16): a face
 * of cut blocks, wet and mossy where the tide has been, and the sunken
 * colonnade's columns.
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
