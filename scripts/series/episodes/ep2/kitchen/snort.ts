/** A short snort of sparks out of two nostrils: they shoot ahead, spread over
 *  what is before them and go out as they fall. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

interface Spot {
  x: number;
  y: number;
}
/** One spark: round and hot ahead, a thin tail behind, a glow about it. */
function drawSpark(c: Pen, tail: Spot, tip: Spot, r: number) {
  const way = Math.atan2(tip.y - tail.y, tip.x - tail.x),
    long = Math.hypot(tip.x - tail.x, tip.y - tail.y) + 2 * r,
    glow = c.createRadialGradient(0, 0, 0, 0, 0, 4 * r);
  glow.addColorStop(0, "rgba(255,150,40,.55)");
  glow.addColorStop(1, "rgba(255,120,20,0)");
  c.save();
  c.translate(tip.x, tip.y);
  c.rotate(way);
  c.fillStyle = glow;
  c.fillRect(-4 * r, -4 * r, 8 * r, 8 * r);
  for (const [color, big] of [
    ["#e8590c", 1.5],
    ["#ffb52e", 1],
    ["#fff6cf", 0.5],
  ] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, r * big, -Math.PI / 2, Math.PI / 2);
    c.lineTo(-long * big * 0.7, 0);
    c.closePath();
    c.fill();
  }
  c.restore();
}
const COUNT = 18,
  LASTS = 0.42;
export function drawSnort(
  c: Pen,
  lens: Lens,
  /** Seconds after it. */
  age: number,
  /** The nose, and which way it points: -1 to the left. */
  { nose, way }: { nose: Place; way: 1 | -1 },
) {
  if (age <= 0 || age >= LASTS) return;
  const luck = rng(57),
    { x, y, size } = lands(lens, nose);
  c.save();
  for (let i = 0; i < COUNT; i++) {
    const [far, high, late, thick] = [luck(), luck(), luck(), luck()],
      own = (age - 0.08 * late) / (LASTS - 0.08);
    if (own <= 0) continue;
    const at = (k: number) => ({
        x: x + way * size * (0.06 + (0.04 + 0.26 * far) * (1 - (1 - k) ** 2.4)),
        y: y + size * ((high - 0.8) * 0.34 * k + 0.18 * k * k),
      }),
      tip = at(own),
      tail = at(Math.max(0, own - 0.06 - 0.1 * thick));
    c.globalAlpha = ease(own, 0, 0.08) * (1 - ease(own, 0.55, 1));
    drawSpark(c, tail, tip, size * (0.007 + 0.013 * thick) * (1 - 0.4 * own));
  }
  c.restore();
}
