// What he has just done to the lanterns: his breath on its way to the nearest
// one, and a thread of smoke and a last spark over each that is out.
import type { See, Vec } from "../../poster";

const PALE = "214 206 255",
  SPARK = "255 176 84";
type Spot = { x: number; y: number };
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
/** Streaks of his breath: how far over or under the middle one, how long, how strong. */
const STREAKS = [
  [0, 1, 0.3],
  [-0.34, 0.84, 0.2],
  [0.36, 0.78, 0.2],
] as const;
/** From his mouth to the lamp, opening as it goes. */
export function breath(
  c: CanvasRenderingContext2D,
  mouth: Spot & { unit: number },
  lamp: Spot,
) {
  c.save();
  const { unit } = mouth,
    dx = lamp.x - mouth.x,
    dy = lamp.y - mouth.y;
  for (const [off, long, strong] of STREAKS)
    band(
      c,
      (k) => {
        const on = 0.06 + k * long * 0.86;
        return {
          x: mouth.x + dx * on,
          y:
            mouth.y +
            dy * on +
            unit * (off * on * 2.2 + 0.5 * Math.sin(on * Math.PI)),
        };
      },
      (k) => unit * (0.04 + 0.13 * Math.sin(k * Math.PI)),
      (k) => strong * 0.42 * Math.sin(k * Math.PI),
    );
  c.restore();
}
