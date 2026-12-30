/**
 * Two skills as the game draws them, for a film's distance: the static
 * Voltkit glides on (skill-fx/voltkit/static-glide.ts) and the bubble of
 * slow amber Mossloth makes (skill-fx/mossloth/sloth-time.ts).
 */
import { rng } from "../../../apps/client/src/lobby-dens/kit";

type Point = { readonly x: number; readonly y: number };
const INK = "#3b2a08";
/** One small bolt, standing about (x, y). */
export function bolt(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  turn: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  c.globalAlpha = alpha;
  c.beginPath();
  for (const [i, [px, py]] of (
    [
      [3, -12],
      [-6, 2],
      [-0.6, 2],
      [-3, 12],
      [6.4, -3],
      [1, -3],
      [6, -12],
    ] as const
  ).entries())
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  c.closePath();
  c.lineJoin = "round";
  c.lineWidth = 3;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = "#ffe14a";
  c.fill();
  c.restore();
}
/** Static off a glider's feet: `at` says where they were at any time, and the
 *  print it pushed off `from`. The sparks jump there, and stay behind. */
export function drawStaticTrail(
  c: CanvasRenderingContext2D,
  t: number,
  at: (t: number) => (Point & { from: Point }) | undefined,
) {
  const EVERY = 0.075,
    LASTS = 0.6;
  for (let i = Math.floor(t / EVERY); i > (t - LASTS) / EVERY; i--) {
    const born = i * EVERY,
      from = at(born)?.from;
    if (!from) continue;
    const luck = rng(i * 13 + 5);
    const age = (t - born) / LASTS,
      k = Math.min(1, age / 0.55),
      hops = 4 * k * (1 - k);
    bolt(
      c,
      from.x + (luck() - 0.5) * (12 + 44 * k),
      from.y - 8 - (16 + 18 * luck()) * hops + (luck() - 0.5) * 8,
      0.7 + luck() * 0.8,
      luck() * 6 + k * 2,
      Math.min(1, age * 8) * Math.min(1, (1 - age) * 3),
    );
  }
  const now = at(t);
  if (!now) return;
  // The light it runs on, flat under the feet.
  c.save();
  c.translate(now.x, now.y);
  c.scale(1, 0.24);
  for (const [r, a] of [
    [64, 0.3],
    [46, 0.45],
  ]) {
    c.strokeStyle = "#fff3a0";
    c.globalAlpha = a * (0.85 + 0.15 * Math.sin(t * 9 + r));
    c.lineWidth = 7;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.stroke();
  }
  c.restore();
}

export interface SlowBubble {
  x: number;
  y: number;
  round: number;
  /** So much of its size it has, and how much of it is seen. */
  grown: number;
  shown: number;
  /** So much taller than wide: it gives. */
  long: number;
}
/** The bubble round (x, y), with the hours on its rim. */
export function drawSlowBubble(
  c: CanvasRenderingContext2D,
  t: number,
  { x, y, round, grown, shown: alpha, long }: SlowBubble,
) {
  if (alpha <= 0 || grown <= 0) return;
  const r = round * grown;
  c.save();
  c.translate(x, y);
  c.scale(1 / Math.sqrt(long), long);
  c.globalAlpha = alpha;
  const g = c.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.2, 0, 0, r);
  g.addColorStop(0, "rgba(255,226,150,.1)");
  g.addColorStop(0.75, "rgba(246,178,60,.2)");
  g.addColorStop(1, "rgba(201,122,30,.45)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
  for (const [w, color] of [
    [9, "#6a3a0c"],
    [6.4, "#c97a1e"],
    [3.6, "#f6b23c"],
  ] as const) {
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.fillStyle = "#6a3a0c";
    c.beginPath();
    c.arc(
      Math.cos(a) * r * 0.87,
      Math.sin(a) * r * 0.87,
      i % 3 ? 1.8 : 3.2,
      0,
      7,
    );
    c.fill();
  }
  // Two hands that creep far too slowly, up in its corner of the light.
  c.lineCap = "round";
  c.lineWidth = 6;
  c.strokeStyle = "rgba(255,240,192,.9)";
  c.beginPath();
  c.arc(0, 0, r * 0.76, Math.PI * 1.12, Math.PI * 1.38);
  c.stroke();
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, 0, r * 0.76, Math.PI * 1.43, Math.PI * 1.5);
  c.stroke();
  c.globalAlpha = alpha * 0.8;
  c.lineWidth = 2.4;
  c.beginPath();
  c.arc(0, 0, r * (1.1 + 0.04 * Math.sin(t * 1.4)), 0.3, 1.2);
  c.stroke();
  c.restore();
}
