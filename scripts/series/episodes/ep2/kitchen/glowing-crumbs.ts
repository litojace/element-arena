/** What the blast spits out still glowing: crumbs that fall, bounce and go
 *  out, and light what they pass. */
import { clamp, ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";

type C = CanvasRenderingContext2D;
/** Units a second; high enough to clear Cindrake's flame. `floor`: how high what it falls on is. */
const CRUMBS = [
  { x: 2, y: -0.12, up: 3.3, floor: 0.24, big: 0.034, lasts: 1.6 },
  { x: 1.35, y: -0.38, up: 3.6, floor: 0.24, big: 0.028, lasts: 1.45 },
  { x: 2.6, y: -0.3, up: 2.9, floor: 0.24, big: 0.023, lasts: 1.3 },
] as const;
const FALLS = 7,
  /** What a bounce leaves of its speed, upward and along. */
  BOUNCES = { up: 0.42, along: 0.55, count: 3 } as const;

/** `age` seconds after it left `from`. */
function crumbAt(it: (typeof CRUMBS)[number], from: Place, age: number): Place {
  let at = { ...from },
    [vx, vy, vu] = [it.x, it.y, it.up] as number[],
    left = age;
  for (let hop = 0; hop <= BOUNCES.count; hop++) {
    const high = at.up - it.floor,
      falls = (vu + Math.sqrt(vu * vu + 2 * FALLS * high)) / FALLS,
      t = Math.min(left, falls);
    at = {
      x: at.x + vx * t,
      y: at.y + vy * t,
      up: Math.max(it.floor, at.up + vu * t - (FALLS / 2) * t * t),
    };
    left -= t;
    if (left <= 0) break;
    vu = Math.abs(vu - FALLS * falls) * BOUNCES.up;
    vx *= BOUNCES.along;
    vy *= BOUNCES.along;
  }
  return at;
}
function pool(c: C, x: number, y: number, r: number, flat: number, k: number) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(255,170,70,${k})`);
  g.addColorStop(1, "rgba(255,110,30,0)");
  c.save();
  c.translate(x, y);
  c.scale(1, flat);
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
export function drawGlowingCrumbs(c: C, lens: Lens, from: Place, age: number) {
  if (age <= 0) return;
  for (const it of CRUMBS) {
    const hot = 1 - ease(age, it.lasts * 0.45, it.lasts),
      at = crumbAt(it, from, age),
      on = lands(lens, { ...at, up: it.floor }),
      { x, y, size } = lands(lens, at),
      r = it.big * size,
      near = 1 - clamp((at.up - it.floor) / 0.7);
    pool(c, on.x, on.y, r * 7, 0.42, 0.55 * hot * near);
    c.save();
    c.translate(x, y - r * 0.6);
    c.save();
    c.globalCompositeOperation = "lighter";
    pool(c, 0, 0, r * 4, 1, 0.75 * hot);
    c.restore();
    c.rotate(9 * age * Math.sign(it.y));
    c.beginPath();
    for (const [px, py] of [
      ...[[-1, 0.35] as const, [-0.45, -0.75] as const],
      ...[[0.45, -0.7] as const, [1, 0.15] as const, [0.35, 0.75] as const],
    ])
      c.lineTo(px * r, py * r);
    c.closePath();
    c.lineJoin = "round";
    c.lineWidth = r * 0.4;
    c.strokeStyle = "#4a1c10";
    c.fillStyle = "#5a3020";
    c.stroke();
    c.fill();
    c.globalAlpha = hot;
    c.fillStyle = "#ffb03c";
    c.fill();
    c.fillStyle = "#fff0b4";
    c.beginPath();
    c.arc(-0.1 * r, 0, 0.4 * r, 0, 7);
    c.fill();
    c.restore();
  }
}
