// What he has just done to the lanterns: his breath on its way to the nearest
// one, that one's flame torn flat, and smoke over the one already out.
import type { See, Vec } from "../../poster";

const PALE = "214 206 255",
  WHITE = "240 236 255",
  SPARK = "255 176 84";
export type Spot = { x: number; y: number };
type Seen = Spot & { unit: number };
/** The flame from its outside in: how long, how high, its color. */
const FLAME = [
  [1.15, 0.3, "#f0641e"],
  [0.86, 0.2, "#ffa52e"],
  [0.5, 0.11, "#fff2b0"],
] as const;
const SPARKS = 26;
const chance = (n: number) => {
  const v = Math.sin(n * 91.7) * 43758.5453;
  return v - Math.floor(v);
};
/** A soft band along `at` (0 to 1), as wide and as thick as asked there. */
function band(
  c: CanvasRenderingContext2D,
  at: (k: number) => Spot,
  wide: (k: number) => number,
  thick: (k: number) => number,
) {
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps,
      { x, y } = at(k),
      r = Math.max(wide(k), 0.5),
      soft = c.createRadialGradient(x, y, 0, x, y, r);
    soft.addColorStop(0, `rgb(${PALE} / ${thick(k)})`);
    soft.addColorStop(1, `rgb(${PALE} / 0)`);
    c.fillStyle = soft;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
/** How high a thread of smoke goes, in the scene's units. */
const RISES = 3.4;
/** Smoke off a wick: thin and straight at first, then curling and wide. */
export function smokes(
  c: CanvasRenderingContext2D,
  see: See,
  lamps: { roof: Vec; wick: Vec }[],
) {
  c.save();
  lamps.forEach(({ roof, wick }, i) => {
    const foot = see(roof),
      end = see(wick),
      unit = foot.unit,
      side = chance(i + 3) < 0.5 ? -1 : 1;
    for (const thread of [0, 1])
      band(
        c,
        (k) => ({
          x:
            foot.x +
            unit *
              (side *
                Math.sin(k * 7 + thread * 1.5 + i) *
                0.34 *
                k *
                (1 - 0.3 * k) +
                0.5 * k * k),
          y: foot.y - unit * RISES * k * (1 - 0.12 * thread),
        }),
        (k) => unit * (0.05 + 0.2 * k),
        (k) => 0.17 * (1 - k) ** 1.2 * Math.min(1, k * 14 + 0.3),
      );
    const ember = c.createRadialGradient(
      end.x,
      end.y,
      0,
      end.x,
      end.y,
      unit * 0.16,
    );
    ember.addColorStop(0, `rgb(${SPARK} / 0.75)`);
    ember.addColorStop(1, `rgb(${SPARK} / 0)`);
    c.fillStyle = ember;
    c.fillRect(end.x - unit, end.y - unit, unit * 2, unit * 2);
  });
  c.restore();
}
/** The flame he has just caught, blown flat out of its lamp, and the sparks torn off it. */
export function dying(c: CanvasRenderingContext2D, mouth: Spot, wick: Seen) {
  const { x, y, unit } = wick,
    way = Math.atan2(y - mouth.y, x - mouth.x);
  c.save();
  c.translate(x, y);
  const halo = c.createRadialGradient(0, 0, 0, 0, 0, unit * 1.5);
  halo.addColorStop(0, `rgb(${SPARK} / 0.55)`);
  halo.addColorStop(1, `rgb(${SPARK} / 0)`);
  c.fillStyle = halo;
  c.fillRect(-unit * 2, -unit * 2, unit * 4, unit * 4);
  c.rotate(way);
  c.scale(unit, unit);
  for (const [long, high, color] of FLAME) {
    c.beginPath();
    c.moveTo(-0.16, 0.02);
    c.bezierCurveTo(
      -0.14,
      -high,
      long * 0.35,
      -high * 1.1,
      long * 0.6,
      -high * 0.35,
    );
    c.bezierCurveTo(
      long * 0.72,
      0,
      long * 0.88,
      -high * 0.5,
      long,
      -high * 0.9,
    );
    c.bezierCurveTo(
      long * 0.92,
      high * 0.5,
      long * 0.5,
      high * 0.95,
      0.1,
      high * 0.7,
    );
    c.bezierCurveTo(-0.06, high * 0.6, -0.16, high * 0.3, -0.16, 0.02);
    c.fillStyle = color;
    c.fill();
  }
  for (let i = 0; i < SPARKS; i++) {
    const k = chance(i + 1),
      far = 0.8 + 2.6 * k,
      off = (chance(i + 40) - 0.5) * (0.4 + 0.75 * k) - 0.16 * k,
      long = 0.05 + 0.13 * chance(i + 80),
      high = 0.022 + 0.03 * chance(i + 120);
    c.save();
    c.translate(far, off);
    c.rotate((chance(i + 160) - 0.5) * 0.7);
    c.fillStyle = `rgb(${SPARK} / 0.35)`;
    c.beginPath();
    c.ellipse(0, 0, long * 1.6, high * 2.4, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = i % 3 ? "#ffb347" : "#fff0b8";
    c.beginPath();
    c.ellipse(0, 0, long, high, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();
}
/** Lines of his breath, the pen's own: how far over or under the middle one at its end, from where to where along it, how strong. */
const LINES = [
  [-0.62, 0.42, 0.74, 0.5],
  [-0.2, 0.3, 0.98, 0.7],
  [0.26, 0.4, 0.9, 0.6],
  [0.66, 0.38, 0.68, 0.5],
] as const;
const PUFFS = 34;
/** Out of his lips, narrow there and wide at the lamp: soft puffs, and lines that curl at their ends. */
export function breath(c: CanvasRenderingContext2D, mouth: Seen, lamp: Spot) {
  const dx = lamp.x - mouth.x,
    dy = lamp.y - mouth.y,
    { unit } = mouth,
    /** Half as wide as it is there. */
    wide = (k: number) => 0.09 + 0.62 * k ** 0.85;
  c.save();
  c.translate(mouth.x, mouth.y);
  c.rotate(Math.atan2(dy, dx));
  c.scale(unit, unit);
  const long = Math.hypot(dx, dy) / unit;
  for (let i = 0; i <= PUFFS; i++) {
    const k = i / PUFFS,
      r = wide(k) * (0.8 + 0.4 * chance(i + 7)),
      x = k * long * 0.97,
      y = (chance(i + 60) - 0.5) * wide(k) * 0.9,
      soft = c.createRadialGradient(x, y - r * 0.15, 0, x, y, r),
      strong = 0.3 * Math.min(1, 0.5 + k * 5) * (1 - k) ** 0.7;
    soft.addColorStop(0, `rgb(${PALE} / ${strong})`);
    soft.addColorStop(0.55, `rgb(${PALE} / ${strong * 0.7})`);
    soft.addColorStop(1, `rgb(${PALE} / 0)`);
    c.fillStyle = soft;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.lineCap = "round";
  for (const [off, from, to, strong] of LINES) {
    const x0 = from * long,
      x1 = to * long,
      y = (k: number) => off * wide(k) * 1.15,
      curl = 0.17 + 0.05 * Math.abs(off),
      up = off < 0 ? -1 : 1,
      fade = c.createLinearGradient(x0, 0, x1, 0);
    fade.addColorStop(0, `rgb(${WHITE} / 0)`);
    fade.addColorStop(0.4, `rgb(${WHITE} / ${strong})`);
    fade.addColorStop(1, `rgb(${WHITE} / ${strong})`);
    c.strokeStyle = fade;
    c.lineWidth = 0.055;
    c.beginPath();
    c.moveTo(x0, y(from));
    c.quadraticCurveTo((x0 + x1) / 2, y((from + to) / 2) * 0.8, x1, y(to));
    c.arc(
      x1,
      y(to) + up * curl,
      curl,
      (-up * Math.PI) / 2,
      up * Math.PI * 0.75,
      up < 0,
    );
    c.stroke();
  }
  c.restore();
}
