// The steam he snorts: a jet to each side, narrow at the nostril, swelling and
// breaking into curls that thin out. Lit warm from above, lilac underneath, and
// see-through at its ends, like the dust round him.
type Spot = { x: number; y: number; unit: number };
interface Puff {
  x: number;
  y: number;
  r: number;
  /** 0 to 1: how much of it is still there. */
  thick: number;
}
export interface Jet {
  /** -1 to the left, 1 to the right. */
  side: 1 | -1;
  /** How far it shoots, and how much of that it falls. */
  long: number;
  sink: number;
}
const LIT = "255 243 220",
  WARM = "246 214 176",
  SHADE = "176 146 178",
  STEPS = 34;
/** How many curls it breaks into. */
const CURLS = 26;
/** A repeatable 0 to 1. */
const dice = (n: number) => {
  const v = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return v - Math.floor(v);
};

function puffsOf({ x, y, unit }: Spot, { side, long, sink }: Jet): Puff[] {
  const at = (along: number, off: number, r: number, thick: number): Puff => ({
    x: x + side * along * long * unit,
    // It falls, then the heat lifts its end.
    y: y + (sink * long * along * (1.25 - 0.45 * along) + off) * unit,
    r: r * unit,
    thick,
  });
  return [
    ...Array.from({ length: STEPS }, (_, i) => {
      const t = i / (STEPS - 1);
      return at(t * 0.9, 0, 0.014 + 0.07 * t, 0.5 - 0.35 * t);
    }),
    ...Array.from({ length: CURLS }, (_, i) => {
      const t = i / (CURLS - 1),
        // Wider and wider apart, and less of it, the further it gets.
        off = (dice(i) - 0.5) * (0.06 + 0.24 * t) - 0.09 * t * t;
      return at(
        0.4 + 0.85 * t,
        off,
        0.06 + 0.07 * t + 0.05 * dice(i + 40),
        0.62 * (1 - t) ** 0.7 + 0.1,
      );
    }),
  ];
}
/** One round soft spot of a color, fading from its middle to nothing. */
function spot(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  strong: number,
) {
  const soft = c.createRadialGradient(x, y, 0, x, y, r);
  soft.addColorStop(0, `rgb(${color} / ${strong})`);
  soft.addColorStop(0.55, `rgb(${color} / ${strong * 0.72})`);
  soft.addColorStop(1, `rgb(${color} / 0)`);
  c.fillStyle = soft;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
export function jet(c: CanvasRenderingContext2D, nostril: Spot, order: Jet) {
  const puffs = puffsOf(nostril, order);
  c.save();
  for (const { x, y, r, thick } of puffs)
    spot(c, x, y + r * 0.35, r * 1.25, SHADE, thick * 0.55);
  for (const { x, y, r, thick } of puffs) spot(c, x, y, r * 1.1, WARM, thick);
  for (const { x, y, r, thick } of puffs)
    spot(c, x - r * 0.1, y - r * 0.32, r * 0.72, LIT, thick);
  c.restore();
}
