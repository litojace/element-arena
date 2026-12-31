// Lightning as the scene sees it: jagged lines through the air, each a run of
// places, gold (1) or blue (-1), whole or a branch.
import type { Vec } from "../../poster";

export interface Bolt {
  from: Vec;
  to: Vec;
  /** 1 gold, -1 blue. */
  side: 1 | -1;
  /** How thick it starts; it ends a third of that. */
  wide: number;
  seed: number;
  branches?: number;
}
/** The scene's shader reads this many places; a width of 0 ends a line. */
export const JOINTS = 160;
const STEPS = 11;

/** A repeatable -1 to 1. */
const dice = (n: number) => {
  const v = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};
const between = (a: Vec, b: Vec, k: number): Vec => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];
function jagged({ from, to, seed }: Bolt, steps: number): Vec[] {
  const long = Math.hypot(...from.map((v, i) => to[i] - v));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const k = i / steps,
      // Tied down at both ends, a wide bend in the middle and a jag at each joint.
      loose = Math.min(1, 5 * k, 5 * (1 - k)) * long,
      at = between(from, to, k);
    return at.map(
      (v, axis) =>
        v +
        loose *
          (axis === 2 ? 0.3 : 1) *
          (0.05 * dice(seed * 13 + i * 3 + axis) +
            0.06 * Math.sin(k * 5 + seed * 2.1 + axis * 1.7)),
    ) as Vec;
  });
}
/** Every bolt's joints for the shader, and which side each is on. */
export function boltJoints(bolts: Bolt[]) {
  const joints: number[][] = [],
    sides: number[] = [],
    line = (bolt: Bolt, steps: number) => {
      const places = jagged(bolt, steps);
      places.forEach((p, i) => {
        joints.push([...p, bolt.wide * (1 - 0.62 * (i / steps))]);
        sides.push(bolt.side);
      });
      joints.push([0, 0, 0, 0]);
      sides.push(0);
      return places;
    };
  for (const bolt of bolts) {
    const places = line(bolt, STEPS);
    for (let b = 0; b < (bolt.branches ?? 0); b++) {
      const at = 2 + b * 3,
        root = places[at],
        ahead = places[at + 2],
        off = b % 2 ? 1 : -1;
      line(
        {
          ...bolt,
          from: root,
          to: [
            root[0] + (ahead[0] - root[0]) * 1.1 + off * 1.5,
            root[1] + (ahead[1] - root[1]) * 1.3 - 0.4,
            root[2],
          ],
          wide: bolt.wide * 0.45,
          seed: bolt.seed + 7 * (b + 1),
        },
        4,
      );
    }
  }
  if (joints.length > JOINTS)
    throw Error(
      `boltJoints: ${joints.length} joints, the scene reads ${JOINTS}`,
    );
  while (joints.length < JOINTS) {
    joints.push([0, 0, 0, 0]);
    sides.push(0);
  }
  // Two numbers a joint: a uniform list is of vectors here.
  return { joints, sides: sides.map((side) => [side, 0]) };
}
