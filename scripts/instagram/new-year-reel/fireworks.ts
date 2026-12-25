/**
 * Fireworks: a burst is sparks flung from one point, slowing, falling a
 * little, each leaving a short fading trail. Everything fades in and out
 * (CLAUDE.md, "Effects fade in and out"): the sky's glow from a burst
 * ramps up over a fifth of a second and down over a second, so nothing
 * flashes.
 */
import { clamp01, ease, glow, hash, type G } from "../christmas-reel/kit";

export interface Burst {
  t: number;
  x: number;
  y: number;
  r: number;
  rgb: string;
  n: number;
  salt: number;
}
const LIFE = 2.1;

/** Where a spark is at age `a`. */
function spark(b: Burst, i: number, a: number) {
  const ang = (i / b.n) * Math.PI * 2 + hash(i, b.salt) * 0.25;
  const v = b.r * (0.75 + 0.3 * hash(i, b.salt + 1));
  const out = 1 - Math.exp(-a * 3.2);
  return {
    x: b.x + Math.cos(ang) * v * out,
    y: b.y + Math.sin(ang) * v * out * 0.92 + 38 * a * a,
  };
}

/** How bright a burst is (0 to 1) at time t: a quick soft rise, a long fall. */
export const burstLight = (b: Burst, t: number) =>
  ease(t, b.t, b.t + 0.2) * (1 - ease(t, b.t + 0.25, b.t + 1.3));

export function drawBurst(g: G, b: Burst, t: number) {
  const a = t - b.t;
  if (a <= 0 || a > LIFE) return;
  const fade = clamp01(a / 0.08) * clamp01((LIFE - a) / 0.9);
  glow(g, b.x, b.y, b.r * 1.6, b.rgb, 0.3 * burstLight(b, t));
  glow(g, b.x, b.y, b.r * 0.5, "255,250,230", 0.35 * burstLight(b, t));
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  for (let i = 0; i < b.n; i++) {
    const head = spark(b, i, a);
    const tail = spark(b, i, Math.max(0, a - 0.16));
    const twinkle = 0.75 + 0.25 * Math.sin(a * 9 + i);
    g.strokeStyle = `rgba(${b.rgb},${0.95 * fade * twinkle})`;
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(tail.x, tail.y);
    g.lineTo(head.x, head.y);
    g.stroke();
    g.fillStyle = `rgba(255,250,235,${0.9 * fade * twinkle})`;
    g.beginPath();
    g.arc(head.x, head.y, 2.2, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** A rocket's climb: a spark at its head and a falling trail of embers. */
export function drawTrail(g: G, x: number, y: number, fromY: number, t: number) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 14; i++) {
    const k = i / 14;
    const ty = y + (fromY - y) * k * 0.5;
    const tx = x + Math.sin(t * 20 + i) * 3 * k;
    g.fillStyle = `rgba(255,${200 - 80 * k},${120 - 60 * k},${0.8 * (1 - k)})`;
    g.beginPath();
    g.arc(tx, ty + k * 12, 3 - 2 * k, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  glow(g, x, y, 40, "255,210,140", 0.6);
}
