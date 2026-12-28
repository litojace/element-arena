// A boss's breath: a thin jet where it leaves him that swells into one cloud,
// round heads lit warm from above, lilac underneath. Cragmuff snorts it,
// Snoozaku snores it.
type Spot = { x: number; y: number; unit: number };
export interface Jet {
  /** From where it leaves him to the middle of its cloud: across and down. */
  way: readonly [number, number];
  /** How wide the cloud is. */
  wide: number;
  tones: Tones;
}
/** The cloud's heads, about its middle, in its own width: the largest first. */
const HEADS = [
  [0, 0, 0.42],
  [0.42, -0.14, 0.34],
  [-0.4, 0.02, 0.3],
  [0.14, -0.36, 0.3],
  [0.74, 0.06, 0.24],
  [0.3, 0.22, 0.28],
  [-0.24, -0.24, 0.24],
  [1.04, -0.12, 0.13],
  [0.72, -0.4, 0.12],
] as const;
/** Its colors from its shaded side to its lit heads, as the light where he is makes them. */
export type Tones = readonly [string, string, string, string];
export const SUNNY: Tones = [
    "186 160 186",
    "232 212 208",
    "250 236 220",
    "255 251 242",
  ],
  MOONLIT: Tones = ["112 112 206", "184 192 244", "220 228 255", "252 253 255"];
/** Each color's layer: how strong, how large its heads are, how far they are moved, how much of each is solid. */
const LAYERS = [
  [0.7, 1.1, 0, 0.05, 0.6],
  [0.95, 1, 0, 0, 0.62],
  [0.85, 0.9, -0.05, -0.12, 0.35],
  [0.8, 0.78, -0.12, -0.26, 0.1],
] as const;
const STEPS = 90;

/** A round soft-edged spot, solid out to a share of its radius. */
function spot(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  strong: number,
  solid: number,
) {
  const soft = c.createRadialGradient(x, y, 0, x, y, r);
  soft.addColorStop(0, `rgb(${color} / ${strong})`);
  soft.addColorStop(solid, `rgb(${color} / ${strong * 0.92})`);
  soft.addColorStop(1, `rgb(${color} / 0)`);
  c.fillStyle = soft;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
export function jet(
  c: CanvasRenderingContext2D,
  { x, y, unit }: Spot,
  { way: [dx, dy], wide, tones }: Jet,
) {
  c.save();
  const cloud = wide * unit,
    // Its loose heads fly on ahead of it.
    ahead = Math.sign(dx);
  for (const [i, [strong, large, mx, my, solid]] of LAYERS.entries()) {
    const color = tones[i];
    for (let step = 0; step < STEPS; step++) {
      const t = step / (STEPS - 1),
        // It leaves him level, then falls into its cloud.
        r = (0.05 + 0.3 * t ** 1.1) * large * cloud;
      spot(
        c,
        x + dx * unit * t * 0.9 + mx * r,
        y + dy * unit * t ** 1.35 + my * r,
        r,
        color,
        strong * (0.1 + 0.5 * t),
        solid,
      );
    }
    for (const [hx, hy, size] of HEADS) {
      const r = size * cloud * large;
      spot(
        c,
        x + dx * unit + hx * ahead * cloud + mx * r,
        y + dy * unit + hy * cloud + my * r,
        r,
        color,
        strong,
        solid,
      );
    }
  }
  c.restore();
}
