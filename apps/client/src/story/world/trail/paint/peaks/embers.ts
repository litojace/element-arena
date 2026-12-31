/**
 * The canyon's rain of embers (chapter 6, "Ember Rain"): sparks coming down
 * on the west wind, each at the head of its own fading tail, and what the
 * ones before them did to the sand.
 */
import {
  bloom,
  css,
  hash01,
  mix,
  pen,
  rng,
  texture,
  fbm,
  clamp01,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  DUSK,
  PEAKS,
  under,
} from "../../../../comic/scenery/paint/peaks-light";
import type { Stand } from "../stand";
import type { Zone } from "./zones";

/** How far a spark drifts east for each unit it falls. */
const DRIFT = 0.42;

export function emberRain(c: Ctx, { x, x0, x1 }: Zone) {
  const r = rng(977);
  const reach = (x1 - x0) / 2 + 20;
  for (let i = 0; i < 74; i++) {
    const u = (r() - 0.5) * 2,
      px = x + u * reach,
      py = 96 + r() * 400;
    const near = r();
    const size = 1.3 + near * 2.2,
      tail = 16 + near * 34;
    // Fewer and fainter toward the scene's ends.
    const a = (1 - u * u) * (0.55 + near * 0.45);
    if (a < 0.12) continue;
    const g = c.createLinearGradient(px, py, px - tail * DRIFT, py - tail);
    g.addColorStop(0, css(PEAKS.lava, a * 0.85));
    g.addColorStop(1, css(PEAKS.lavaDeep, 0));
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px - tail * DRIFT, py - tail);
    c.lineCap = "round";
    c.lineWidth = pen(size * 1.5);
    c.strokeStyle = g;
    c.stroke();
    bloom(c, px, py, size * 4.4, size * 4.4, PEAKS.lava, a * 0.5);
    c.beginPath();
    c.ellipse(px, py, size * 0.8, size, 0.4, 0, Math.PI * 2);
    c.fillStyle = css(mix(PEAKS.lava, PEAKS.lavaCore, 0.4 + near * 0.6), a);
    c.fill();
  }
}

/** Sand burnt black where one landed, a few coals still red in it. */
export function scorch(c: Ctx, { x, y, k, seed }: Stand) {
  const w = 48 * k,
    h = 13 * k,
    cy = y - h;
  texture(c, x - w, cy - h, w * 2, h * 2, 1.3, (px, py) => {
    const d = Math.hypot((px - x) / w, (py - cy) / h);
    const edge = d + (fbm(px / 9, py / 4, seed, 3) - 0.5) * 0.7;
    return [
      ...under(DUSK, PEAKS.basaltDeep, 0.06),
      clamp01((0.86 - edge) * 2.6) * 215,
    ];
  });
  for (let i = 0; i < 9; i++) {
    const a = hash01(i, seed) * Math.PI * 2,
      d = Math.sqrt(hash01(i, seed + 1)) * 0.5;
    const ex = x + Math.cos(a) * d * w,
      ey = cy + Math.sin(a) * d * h,
      s = (1.2 + hash01(i, seed + 2) * 1.5) * k;
    bloom(c, ex, ey, s * 4, s * 2.6, PEAKS.lava, 0.5);
    c.beginPath();
    c.ellipse(ex, ey, s, s * 0.6, 0, 0, Math.PI * 2);
    c.fillStyle = css(PEAKS.lava, 0.95);
    c.fill();
  }
}
