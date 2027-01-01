/**
 * The prism lances' two crossed lanes of light, as they lie on the Lancer's
 * Court's floor (lancers-court.ts).
 */
import { COURT_BOXES } from "../lancers-court-places";
import { clamp01, fbm, mix, texture, type Ctx, type RGB } from "./brush";
import { COURT, COURT_VIEW as V, LANES, offLane } from "./lancers-court-plan";
import { PROM } from "./promenade-palette";
import { groundAt } from "./promenade-view";

/** The crossed lanes of light themselves, on the floor (a box of its own). */
export function lanesOfLight(c: Ctx) {
  const { x: bx, y: by, w, h } = COURT_BOXES.lanes;
  const n = PROM.prism.length;
  texture(c, 0, 0, w, h, 1.5, (px, py) => {
    const { x, d } = groundAt(V, bx + px, by + py);
    let col: RGB = PROM.white,
      a = 0;
    for (const slope of LANES) {
      const off = offLane(slope, x, d);
      const edge = clamp01((1 - Math.abs(off)) * 7);
      if (!edge) continue;
      // The colors lie side by side across it, white-hot down the middle.
      const at = ((off + 1) / 2) * n - 0.5;
      const i = Math.max(0, Math.min(n - 2, Math.floor(at)));
      const band = mix(PROM.prism[i], PROM.prism[i + 1], clamp01(at - i));
      const hot = clamp01(1 - Math.abs(off) * 2.2);
      const mine = mix(band, PROM.white, hot * 0.9);
      const flow = 0.78 + fbm(x / 210, d / 210, 73, 2) * 0.32;
      const k = edge * flow * 0.86;
      col = a ? mix(col, mine, k / (k + a)) : mine;
      a = Math.max(a, k);
    }
    const ends = clamp01((COURT.back - 60 - d) / 240);
    const sides =
      clamp01(px / 260) *
      clamp01((w - px) / 260) *
      clamp01((h - py) / 26 + 0.4);
    return [...col, Math.round(clamp01(a) * ends * sides * 255)];
  });
}
