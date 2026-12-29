import * as THREE from "three";
import { layout } from "./layout";

interface Round {
  x: number;
  z: number;
  r: number;
}

/** What blocks the way, in the world's own metres. */
const rounds: Round[] = [
  { x: layout.pond.x, z: layout.pond.z, r: layout.pond.r + 0.02 },
  ...layout.pieces.flatMap((p) => {
    const a = THREE.MathUtils.degToRad(p.turn),
      k = p.size ?? 1;
    return (p.solid ?? []).map(([x = 0, z = 0, r = 0]) => ({ x: p.x + (x * Math.cos(a) + z * Math.sin(a)) * k, z: p.z + (z * Math.cos(a) - x * Math.sin(a)) * k, r }));
  }),
  ...layout.dummies.map((d) => ({ x: d.x, z: d.z, r: 0.42 })),
];

/** Moves a round body of radius r out of whatever it stands in. */
export function stayClear(at: THREE.Vector3, r: number) {
  for (const o of rounds) {
    const dx = at.x - o.x,
      dz = at.z - o.z,
      l = Math.hypot(dx, dz) || 0.001,
      gap = o.r + r - l;
    if (gap > 0) {
      at.x += (dx / l) * gap;
      at.z += (dz / l) * gap;
    }
  }
  const { x, north, south } = layout.field;
  at.x = THREE.MathUtils.clamp(at.x, -x + 0.2, x - 0.2);
  at.z = THREE.MathUtils.clamp(at.z, north + 0.75, south - 0.2);
}
