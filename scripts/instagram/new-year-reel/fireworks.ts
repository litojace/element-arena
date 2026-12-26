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

/** The inner ring's colour: a second hue, so a burst has two layers. */
const INNER: Record<string, string> = {
  "255,206,96": "255,140,80",
  "120,210,255": "220,240,255",
  "255,130,190": "255,220,120",
  "170,255,170": "255,255,200",
  "255,150,90": "255,230,150",
  "150,190,255": "255,170,220",
  "255,170,210": "255,240,200",
  "255,214,110": "255,170,90",
};

export function drawBurst(g: G, b: Burst, t: number) {
  const a = t - b.t;
  if (a <= 0 || a > LIFE) return;
  const fade = clamp01(a / 0.08) * clamp01((LIFE - a) / 1.0);
  const light = burstLight(b, t);
  glow(g, b.x, b.y, b.r * 1.5, b.rgb, 0.28 * light);
  glow(g, b.x, b.y, b.r * 0.45, "255,246,224", 0.3 * light);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const layer of [0, 1]) {
    const n = layer ? Math.round(b.n * 0.6) : b.n;
    const rgb = layer ? (INNER[b.rgb] ?? b.rgb) : b.rgb;
    for (let i = 0; i < n; i++) {
      // A trail: the spark's last few tenths of a second, dimming behind it.
      const steps = 6;
      let prev = spark(b, i, Math.max(0, a - 0.3), layer);
      for (let k = 1; k <= steps; k++) {
        const ak = Math.max(0, a - 0.3 + (0.3 * k) / steps);
        const p = spark(b, i, ak, layer);
        const al = (k / steps) * 0.8 * fade;
        g.strokeStyle = `rgba(${rgb},${al})`;
        g.lineWidth = 1.2 + (2.2 * k) / steps;
        g.beginPath();
        g.moveTo(prev.x, prev.y);
        g.lineTo(p.x, p.y);
        g.stroke();
        prev = p;
      }
      const twinkle = 0.8 + 0.2 * Math.sin(a * 8 + i);
      g.fillStyle = `rgba(255,250,232,${0.95 * fade * twinkle})`;
      g.beginPath();
      g.arc(prev.x, prev.y, layer ? 2.2 : 3, 0, Math.PI * 2);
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
