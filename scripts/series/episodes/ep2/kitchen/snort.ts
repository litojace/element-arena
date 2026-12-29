/** A short snort out of two nostrils: a puff of hot breath from each, and small
 *  sparks that shoot down at the lid under them and go out on it. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

interface Spot {
  x: number;
  y: number;
}
/** One spark: a hot head and a thin, short tail. */
function drawSpark(c: Pen, tail: Spot, tip: Spot, r: number) {
  const glow = c.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 5 * r);
  glow.addColorStop(0, "rgba(255,196,84,.75)");
  glow.addColorStop(1, "rgba(255,120,20,0)");
  c.fillStyle = glow;
  c.fillRect(tip.x - 5 * r, tip.y - 5 * r, 10 * r, 10 * r);
  for (const [color, wide] of [
    ["#ff8a1f", 1.7],
    ["#fffbe6", 1.05],
  ] as const) {
    Object.assign(c, { strokeStyle: color, lineWidth: r * wide });
    c.beginPath();
    c.moveTo(tail.x, tail.y);
    c.lineTo(tip.x, tip.y);
    c.stroke();
  }
}
/** Hot breath: a few soft lumps that grow and thin out. */
function drawPuff(c: Pen, at: Spot, r: number, seen: number) {
  c.globalAlpha = seen;
  for (const [x, y, big] of [
    [0, 0, 1],
    [-0.7, 0.35, 0.72],
    [0.6, 0.3, 0.66],
  ] as const) {
    const [cx, cy] = [at.x + x * r, at.y + y * r],
      soft = c.createRadialGradient(cx, cy, 0, cx, cy, big * r);
    soft.addColorStop(0, "rgba(255,246,232,1)");
    soft.addColorStop(0.6, "rgba(255,238,220,.85)");
    soft.addColorStop(1, "rgba(255,226,200,0)");
    c.fillStyle = soft;
    c.beginPath();
    c.arc(cx, cy, big * r, 0, 7);
    c.fill();
  }
}
const COUNT = 16,
  LASTS = 0.3,
  /** How far down the two puffs go, in degrees under level. */
  PUFFS = [8, 34] as const;
export function drawSnort(
  c: Pen,
  lens: Lens,
  /** Seconds after it. */
  age: number,
  {
    nose,
    way,
  }: {
    /** Its nostrils, and how high the lid under them is. */
    nose: Place & { lid: number };
    /** Which way it points: -1 to the left. */
    way: 1 | -1;
  },
) {
  if (age <= 0 || age >= LASTS) return;
  const luck = rng(57),
    { x, y, size } = lands(lens, nose),
    lid = lands(lens, { ...nose, up: nose.lid }).y,
    from = (degrees: number, far: number): Spot => {
      const a = (degrees * Math.PI) / 180;
      return {
        x: x + way * size * far * Math.cos(a),
        y: Math.min(lid, y + size * far * Math.sin(a)),
      };
    },
    whole = age / LASTS;
  c.save();
  c.lineCap = "round";
  for (const down of PUFFS)
    drawPuff(
      c,
      from(down, 0.04 + 0.08 * ease(whole, 0, 0.5)),
      size * (0.02 + 0.045 * whole),
      0.95 * ease(whole, 0, 0.1) * (1 - ease(whole, 0.45, 1)),
    );
  for (let i = 0; i < COUNT; i++) {
    const [far, down, late, thick] = [luck(), luck(), luck(), luck()],
      own = (age - 0.1 * late) / (LASTS - 0.1);
    if (own <= 0 || own >= 1) continue;
    const at = (k: number) =>
      from(4 + 46 * down, 0.03 + (0.06 + 0.13 * far) * (1 - (1 - k) ** 2.2));
    c.globalAlpha = ease(own, 0, 0.08) * (1 - ease(own, 0.5, 1));
    drawSpark(
      c,
      at(Math.max(0, own - 0.12)),
      at(own),
      size * (0.004 + 0.014 * thick ** 3),
    );
  }
  c.restore();
}
