/**
 * The runway's spotlights: three moving heads under the stage's truss, each
 * a cone of light to a pool on the ground, following whoever is on the
 * runway.
 */
import type { figureStamp, FigureLook } from "./plaza-figure";
import { spotlightsSeen, type SeenBox } from "./plaza-in-view";
import { inRunway, LED, STAGE } from "./plaza-scene-layout";
import type { Pt } from "./plaza-scene-types";

/** Somebody the lights can follow, and how they were drawn. */
interface Lit extends Pt {
  z?: number;
  look?: FigureLook;
}

/** A light's pool on the ground, its widest (px round its middle). */
const POOL = 73;
/** Where the runway's spotlights hang and what they follow: whoever is
 *  on the runway, or two slow idle sweeps of the stage. */
function spotRig(bodies: readonly Lit[], time: number) {
  const stars = bodies.filter((b) => inRunway(b));
  const heads = [LED.x0 + 40, (LED.x0 + LED.x1) / 2, LED.x1 - 40],
    hy = LED.y0 - 14;
  const targets = stars.length
    ? stars.map((b) => ({ x: b.x, y: b.y, z: b.z || 0, on: 1 }))
    : [0, 1].map((k) => ({
        x: (STAGE.x0 + STAGE.x1) / 2 + Math.sin(time * 0.7 + k * 2.4) * 150,
        y: STAGE.y0 + 50 + Math.cos(time * 0.9 + k) * 22,
        z: 0,
        on: 0.55,
      }));
  const headOf = (k: number) =>
    heads[stars.length ? (k === 0 ? 1 : k % 2 ? 0 : 2) : k ? 2 : 0];
  return { stars, heads, hy, targets, headOf };
}
/** A cone of light from (hx, hy) to a pool around t. */
function spotCone(
  g: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  t: Pt & { on: number },
  w: number,
  a0: number,
  a1: number,
) {
  const gr = g.createLinearGradient(hx, hy, t.x, t.y);
  gr.addColorStop(0, `rgba(255,246,210,${a0})`);
  gr.addColorStop(1, `rgba(255,246,210,${a1})`);
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(hx - 8, hy);
  g.lineTo(hx + 8, hy);
  g.lineTo(t.x + w, t.y);
  g.ellipse(t.x, t.y, w, w * 0.38, 0, 0, Math.PI);
  g.lineTo(t.x - w, t.y);
  g.closePath();
  g.fill();
}
/** After the night grading: the spotlights shine (they were drawn with
 *  everything else and darkened with it), and whoever stands in one is
 *  lit — the body as drawn this frame (its `look`: sprite or rig, posed)
 *  again over the darkened one, part way to daylight, so they read
 *  clearly without glaring. */
export function drawSpotlightsNight(
  g: CanvasRenderingContext2D,
  bodies: readonly Lit[],
  time: number,
  n: number,
  figure: ReturnType<typeof figureStamp>,
  seen: SeenBox,
) {
  const { stars, heads, hy, targets, headOf } = spotRig(bodies, time);
  g.save();
  g.globalCompositeOperation = "lighter";
  const lit = spotlightsSeen(seen, heads, hy, targets, POOL) ? targets : [];
  lit.forEach((t, k) => {
    const hx = headOf(k),
      w = 58;
    spotCone(g, hx, hy, t, w, 0.16 * n * t.on, 0.05 * n * t.on);
    const pool = g.createRadialGradient(t.x, t.y, 4, t.x, t.y, w * 1.25);
    pool.addColorStop(0, `rgba(255,244,205,${0.3 * n * t.on})`);
    pool.addColorStop(1, "rgba(255,244,205,0)");
    g.fillStyle = pool;
    g.beginPath();
    g.ellipse(t.x, t.y, w * 1.25, w * 0.52, 0, 0, 7);
    g.fill();
    g.fillStyle = `rgba(255,250,225,${0.75 * n * t.on})`;
    g.beginPath();
    g.arc(hx, hy + 2, 6, 0, 7);
    g.fill();
  });
  g.globalCompositeOperation = "source-over";
  for (const b of [...stars].sort((a, c) => a.y - c.y)) {
    // (Not drawn this frame: nothing to light.) One picture, put
    // together whole, so the parts of a body on its rig stay solid.
    if (b.look?.time === time) figure.stamp(g, b.look, 0.6 * n);
  }
  g.restore();
}
/** The heads and their light, by day and before the night's grading. */
export function drawSpotlights(
  g: CanvasRenderingContext2D,
  bodies: readonly Lit[],
  time: number,
  seen: SeenBox,
) {
  const { heads, hy, targets, headOf } = spotRig(bodies, time);
  if (!spotlightsSeen(seen, heads, hy, targets, POOL)) return;
  // The moving heads hang under the truss bar, in front of the screen.
  heads.forEach((hx) => {
    g.fillStyle = "#1a1a24";
    g.fillRect(hx - 2, hy - 10, 4, 6);
    g.fillStyle = "#2b2b38";
    g.beginPath();
    g.roundRect(hx - 9, hy - 6, 18, 13, 4);
    g.fill();
  });
  g.save();
  g.globalCompositeOperation = "lighter";
  targets.forEach((t, k) => {
    const hx = headOf(k),
      w = 58;
    spotCone(g, hx, hy, t, w, 0.28 * t.on, 0.06 * t.on);
    const pool = g.createRadialGradient(t.x, t.y, 4, t.x, t.y, w * 1.2);
    pool.addColorStop(0, `rgba(255,248,215,${0.32 * t.on})`);
    pool.addColorStop(1, "rgba(255,248,215,0)");
    g.fillStyle = pool;
    g.beginPath();
    g.ellipse(t.x, t.y, w * 1.2, w * 0.5, 0, 0, 7);
    g.fill();
    for (let i = 0; i < 6; i++) {
      const f = (time * 0.3 + i / 6 + k * 0.13) % 1,
        px = hx + (t.x - hx) * f + Math.sin(time * 2 + i * 3) * 12 * f,
        py = hy + (t.y - hy) * f;
      g.fillStyle = `rgba(255,255,240,${0.5 * t.on * (1 - Math.abs(f - 0.5) * 2)})`;
      g.beginPath();
      g.arc(px, py, 1.6, 0, 7);
      g.fill();
    }
    g.fillStyle = `rgba(255,250,225,${0.9 * t.on})`;
    g.beginPath();
    g.arc(hx, hy + 2, 7, 0, 7);
    g.fill();
  });
  g.restore();
}
