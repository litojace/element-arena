// What leaves the umbrellas over and over: little bolts off their cloth, and
// the water off Crackle's wires.
import type { Riser } from "../kit/riser";
import type { Pre } from "../twins/shape";

const rooted = (spots: [x: number, y: number, rot: number][]) =>
  spots.map(([x, y, rot], i) => ({
    key: `arc${i}`,
    piece: "arc",
    from: { x, y },
    drift: { x: 0, y: 0 },
    size: [0.65, 1.1] as [number, number],
    strong: 1,
    every: 1.5,
    lasts: 0.62,
    late: (i * 0.37) % 1,
    glow: true,
    rot,
  })) satisfies (Riser & { rot: number })[];
/** Rig units from its middle, and which way each reaches. */
export const ARC_ROOTS: Record<Pre, ReturnType<typeof rooted>> = {
  fz: rooted([
    [-48, 12, Math.PI + 0.4],
    [50, 18, 0.2],
    [-34, -10, Math.PI + 0.9],
    [36, -8, -0.8],
  ]),
  ck: rooted([
    [-29, 30, Math.PI + 0.2],
    [32, 40, 0.1],
    [-15, -4, Math.PI + 0.5],
    [17, 4, -0.5],
  ]),
};
/** Which wires drip, how often (s), and when in its round each starts. */
export const DROPS = [
  { wire: 0, every: 1.7, late: 0.1 },
  { wire: 1, every: 2.1, late: 0.45 },
  { wire: 6, every: 1.9, late: 0.75 },
  { wire: 7, every: 2.3, late: 0.3 },
];
