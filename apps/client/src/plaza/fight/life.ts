/**
 * What lives on the pond in the close-up, over the painted scene: the
 * moving water and the light on it, a duck about its day, dragonflies by day,
 * fireflies and the far lamps by night. On Low only the water, its light and
 * the lamps; all of it calmer with Reduce motion. Everything fades in and out.
 */
import { LILIES } from "./backdrop";
import { dragonflies, duck } from "./creatures";
import { HORIZON, LAMPS, nearScale, viewFit } from "./scene-frame";
import { PIECES } from "./pieces";
import { glow, wrap, type Scene } from "./scene";
import { type createFightWater, drawLaps, drawLightPath } from "./fight-water";

type G = CanvasRenderingContext2D;

export function drawLife(
  g: G,
  s: Scene,
  lilies: (g: G, s: Scene) => void,
  water: ReturnType<typeof createFightWater>,
) {
  water.draw(g, s);
  if (s.night > 0) lampLight(g, s);
  if (!s.low)
    LILIES.forEach(([lx, ly, size, id], i) => {
      if (size < 0.6) return;
      const r = PIECES[id].w * 0.5 * size * nearScale(s.w, s.h);
      drawLaps(g, s, i, lx * s.w, ly * s.h + r * 0.04, r);
    });
  lilies(g, s);
  drawLightPath(g, s);
  if (s.low) return;
  duck(g, s);
  if (s.night < 0.5) dragonflies(g, s);
  else fireflies(g, s);
}

/** The far lamps lit, each with its light lying on the water under it. */
function lampLight(g: G, { w, h, time, night, low, calm }: Scene) {
  const { k, x, y } = viewFit(w, h),
    a0 = g.globalAlpha,
    hz = h * HORIZON;
  for (const [i, l] of LAMPS.entries()) {
    const lx = x + l.x * k,
      ly = y + l.y * k;
    if (lx < -60 || lx > w + 60) continue;
    g.globalAlpha = a0 * night * 0.85;
    glow(g, "255,196,104", lx, ly, 92 * k);
    g.globalAlpha = a0 * night;
    glow(g, "255,240,200", lx, ly, 17 * k);
    // Its reflection: a broken column, each piece on its own ripple.
    for (let n = 0; n < 9; n++) {
      const d = n / 8,
        wob =
          low || calm
            ? 0
            : Math.sin(time * 1.7 + n * 2.1 + i) * (1 + d * 5) * k * 2;
      g.globalAlpha = a0 * night * (0.62 - d * 0.5);
      glow(
        g,
        "255,206,120",
        lx + wob,
        hz + (34 + n * 19) * k,
        (15 + d * 20) * k,
        (5 + d * 3) * k,
      );
    }
  }
  g.globalAlpha = a0;
}

/** Fireflies over the far bank and by the reeds, each breathing its light. */
function fireflies(g: G, { w, h, time, night, calm }: Scene) {
  const hz = h * HORIZON,
    t0 = calm ? time * 0.4 : time,
    a0 = g.globalAlpha;
  for (let i = 0; i < 16; i++) {
    const t = t0 * 0.4 + i * 1.3,
      near = i % 4 === 0,
      x = near
        ? (i % 8 ? 0.93 : 0.12) * w + Math.sin(t) * w * 0.05
        : wrap(i * 0.137 + Math.sin(t) * 0.03) * w,
      y = near
        ? h * 0.62 + Math.sin(t * 1.7 + i) * h * 0.09
        : hz - 8 + Math.sin(t * 1.7 + i) * h * 0.05 + (i % 3) * h * 0.03,
      a = Math.max(0, Math.sin(t0 * 1.6 + i * 2.1));
    g.globalAlpha = a0 * a * night * 0.9;
    glow(g, "228,255,130", x, y, near ? 10 : 6.5);
    glow(g, "255,255,226", x, y, near ? 2.6 : 1.8);
  }
  g.globalAlpha = a0;
}
