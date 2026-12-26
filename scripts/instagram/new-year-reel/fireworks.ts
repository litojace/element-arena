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
  /** The heart's colour (the inner ring), when it differs from the outer. */
  inner?: string;
}
const LIFE = 2.1;

/** Where a spark is at age `a`: flung out, slowing, then drooping. */
function spark(b: Burst, i: number, a: number, layer: number) {
  const n = layer ? Math.round(b.n * 0.6) : b.n;
  const ang = (i / n) * Math.PI * 2 + hash(i, b.salt + layer * 9) * 0.22;
  const v =
    b.r * (layer ? 0.52 : 1) * (0.82 + 0.22 * hash(i, b.salt + 1 + layer));
  const out = 1 - Math.exp(-a * 3);
  return {
    x: b.x + Math.cos(ang) * v * out,
    y: b.y + Math.sin(ang) * v * out * 0.94 + 70 * a * a,
  };
}

/** How bright a burst is (0 to 1) at time t: a quick soft rise, a long fall. */
export const burstLight = (b: Burst, t: number) =>
  ease(t, b.t, b.t + 0.2) * (1 - ease(t, b.t + 0.25, b.t + 1.4));

/** A colour lifted toward white, for a spark's bright head. */
const lift = (rgb: string, k: number) =>
  rgb
    .split(",")
    .map((v) => Math.round(+v + (255 - +v) * k))
    .join(",");

export function drawBurst(g: G, b: Burst, t: number) {
  const a = t - b.t;
  if (a < 0 || a > LIFE) return;
  // On the very frame the rocket goes, a hot point of light at its nose,
  // swelling into the burst over the next few frames.
  const pop = 1 - clamp01(a / 0.16);
  if (pop > 0) {
    glow(g, b.x, b.y, 26 + 60 * (1 - pop), "255,236,190", 0.95 * pop);
    glow(g, b.x, b.y, 10 + 20 * (1 - pop), "255,255,240", pop);
  }
  const fade = clamp01(a / 0.08) * clamp01((LIFE - a) / 1.0);
  const light = burstLight(b, t);
  const heart = b.inner ?? lift(b.rgb, 0.5);
  const big = b.r > 300 ? 1.45 : 1;
  glow(g, b.x, b.y, b.r * 1.5, b.rgb, 0.3 * light);
  glow(g, b.x, b.y, b.r * 0.5, heart, 0.34 * light);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const layer of [0, 1]) {
    const n = layer ? Math.round(b.n * 0.6) : b.n;
    const rgb = layer ? heart : b.rgb;
    for (let i = 0; i < n; i++) {
      // A trail: the spark's last few tenths of a second, dimming behind it.
      const steps = 6;
      let prev = spark(b, i, Math.max(0, a - 0.3), layer);
      for (let k = 1; k <= steps; k++) {
        const ak = Math.max(0, a - 0.3 + (0.3 * k) / steps);
        const p = spark(b, i, ak, layer);
        const al = (k / steps) * 0.8 * fade;
        g.strokeStyle = `rgba(${rgb},${al})`;
        g.lineWidth = (1.2 + (2.2 * k) / steps) * big;
        g.beginPath();
        g.moveTo(prev.x, prev.y);
        g.lineTo(p.x, p.y);
        g.stroke();
        prev = p;
      }
      // Bright heads in the spark's own colour; as they slow they twinkle,
      // each on its own beat, a smooth swell under 3 a second.
      const late = clamp01((a - 0.6) / 0.5);
      const twinkle = 1 - late * 0.5 * (1 + Math.sin(a * 15 + i * 1.7));
      g.fillStyle = `rgba(${lift(rgb, 0.6)},${0.95 * fade * twinkle})`;
      g.beginPath();
      g.arc(prev.x, prev.y, (layer ? 2.4 : 3.2) * big, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** A rocket's climb: a spark at its head and a falling trail of embers. */
export function drawTrail(
  g: G,
  x: number,
  y: number,
  fromY: number,
  t: number,
) {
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
