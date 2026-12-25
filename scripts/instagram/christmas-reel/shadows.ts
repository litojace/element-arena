/**
 * Every shadow in the film, one kind for all: soft, blue-violet, no outline,
 * darkest where the thing touches the ground. The tree is the light, so a
 * box's shadow leans away from the trunk.
 */
import { clamp01, ellipse, type G } from "./kit";
import type { Actor } from "./cast";
import type { Box } from "./props";

const TRUNK_X = 540;
/** How flat a round shadow lies on the ground. */
const FLAT = 0.24;

/** A round shadow, gone at its rim. */
function pool(g: G, x: number, y: number, rx: number, dark: number) {
  g.save();
  g.translate(x, y);
  g.scale(1, FLAT);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  f.addColorStop(0, `rgba(46,58,116,${dark})`);
  f.addColorStop(0.5, `rgba(52,64,124,${dark * 0.66})`);
  f.addColorStop(1, "rgba(58,72,134,0)");
  ellipse(g, 0, 0, rx, rx, f);
  g.restore();
}
/** Under a round thing standing at (x, foot): the pool, and the dark of the
 *  contact in its middle. */
export function roundShadow(
  g: G,
  x: number,
  foot: number,
  rx: number,
  dark = 0.72,
) {
  pool(g, x, foot, rx, dark);
  pool(g, x, foot, rx * 0.52, dark * 0.62);
}
/** A friend's (`wide` of their size, its middle `back` behind or before
 *  them): it stays on the ground, smaller and fainter as they leave it. */
export function friendShadow(g: G, a: Actor, wide = 0.27, back = 0) {
  const up = clamp01((-a.pose.y * a.at.size) / 100 / 70);
  const k = 1 - 0.45 * up;
  const x =
    a.at.x +
    back * a.at.size +
    (a.at.flip ? -1 : 1) * a.pose.x * (a.at.size / 100);
  // The art's soles end a little above its foot line: the dark sits there.
  const soles = a.at.y - a.at.size * 0.024;
  roundShadow(g, x, soles, a.at.size * wide * 1.2 * k, 0.72 * k);
}

const path = (g: G, points: [number, number][]) => {
  g.beginPath();
  for (const p of points) g.lineTo(...p);
};
/** A box's: a soft shade leaning away from the trunk, and a thin dark line
 *  along the two edges that rest on the snow. Drawn before the box. */
export function boxShadow(g: G, b: Box) {
  const { x, foot, w, dx, dy } = b;
  const away = x + w / 2 < TRUNK_X ? -1 : 1;
  const lean = away * Math.min(26, w * 0.16);
  g.save();
  g.filter = "blur(8px)";
  path(g, [
    [x - 4 + Math.min(0, lean), foot + 9],
    [x + w + 4 + lean, foot + 9],
    [x + w + dx + 8 + Math.max(0, lean), foot - dy + 7],
    [x + dx, foot - dy],
  ]);
  g.closePath();
  g.fillStyle = "rgba(52,64,124,.5)";
  g.fill();
  g.filter = "blur(2px)";
  path(g, [
    [x - 1, foot + 1.5],
    [x + w, foot + 1.5],
    [x + w + dx + 1, foot - dy + 1.5],
  ]);
  g.strokeStyle = "rgba(34,42,92,.85)";
  g.lineWidth = 6;
  g.lineJoin = "round";
  g.stroke();
  g.restore();
}
/** A shadow that lies on a box's top, never past its edge. */
export function shadowOnBox(g: G, b: Box, x: number, y: number, rx: number) {
  const top = b.foot - b.h;
  g.save();
  path(g, [
    [b.x, top],
    [b.x + b.dx, top - b.dy],
    [b.x + b.w + b.dx, top - b.dy],
    [b.x + b.w, top],
  ]);
  g.closePath();
  g.clip();
  roundShadow(g, x, y, rx, 0.8);
  g.restore();
}
