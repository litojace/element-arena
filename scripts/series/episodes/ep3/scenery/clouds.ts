/** Night clouds, painted once each way: dark, and with the moon on them. */
import {
  clamp01,
  fbm,
  hex,
  mix,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas } from "../../../engine/paint";

export interface CloudArt {
  dark: HTMLCanvasElement;
  moonlit: HTMLCanvasElement;
  /** Where its left end is before it slides. */
  from: number;
  /** In the picture's pixels. */
  wide: number;
  high: number;
}
export interface CloudPlan {
  /** Where it begins, left of the picture; 0 if left out. */
  from?: number;
  wide: number;
  high: number;
  seed: number;
  /** How large its puffs are, in pixels. */
  puff: number;
  /** 0 a few wisps to 1 a closed sky. */
  thick: number;
  /** Where the bank ends on its right, if it does. */
  ends?: number;
}
/** Painted this much smaller: clouds are soft. */
const SMALLER = 2;
/** The bank's end is as ragged as this, in pixels. */
const RAGGED = 420,
  FADES = 210;
const DARK = { deep: hex("#10132d"), top: hex("#262b52") },
  MOONLIT = { deep: hex("#4a5484"), top: hex("#e6ecff") };

export function paintClouds(plan: CloudPlan): CloudArt {
  const w = Math.ceil(plan.wide / SMALLER),
    h = Math.ceil(plan.high / SMALLER),
    { puff, seed, thick, from = 0 } = plan;
  const dense = (x: number, y: number) =>
    fbm(x / puff, y / (puff * 0.55), seed, 5);
  const art = [DARK, MOONLIT].map((colors) => {
    const { canvas, c } = newCanvas(w, h);
    return { ...{ canvas, c, colors }, pixels: c.createImageData(w, h) };
  });
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = from + i * SMALLER,
        y = j * SMALLER,
        here = dense(x, y);
      let covers = clamp01((here - (0.62 - thick * 0.4)) * 4.6);
      if (plan.ends !== undefined) {
        const rim = (fbm(x / 300, y / 190, seed + 5, 4) - 0.5) * RAGGED;
        covers *= clamp01((plan.ends + rim - x) / FADES);
      }
      if (!covers) continue;
      // Lit from the upper right, where the moon is: the side that thins out
      // that way is a puff's top.
      const top = clamp01(
        0.42 + (here - dense(x + puff * 0.12, y - puff * 0.12)) * 5,
      );
      // (A thin rim lets the light through.)
      const lit = clamp01(top * 0.75 + (1 - covers) * 0.5);
      for (const { pixels, colors } of art) {
        const color = mix(colors.deep, colors.top, lit),
          at = (j * w + i) * 4;
        pixels.data.set([...color, covers * 255], at);
      }
    }
  const [dark, moonlit] = art.map(({ canvas, c, pixels }) => {
    c.putImageData(pixels, 0, 0);
    return canvas;
  });
  return { dark, moonlit, from, wide: plan.wide, high: plan.high };
}
