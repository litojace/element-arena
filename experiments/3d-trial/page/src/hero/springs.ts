import * as THREE from "three";
import type { HeroModel } from "./model";

interface Soft {
  bone: THREE.Bone;
  /** Where the part points at rest, in the bones' own axes (x right, y away, z up). */
  tip: THREE.Vector3;
  stiff: number;
  damp: number;
  give: number;
  most: number;
  turn: THREE.Vector3;
  spin: THREE.Vector3;
}

const PARTS: [string, [number, number, number], number, number, number, number][] = [
  // bone, tip, stiffness, damping, give, most (radians)
  ["earR", [0.3, 0, 0.95], 210, 13, 0.62, 0.5],
  ["earL", [-0.3, 0, 0.95], 210, 13, 0.62, 0.5],
  ["scarf", [0.1, -0.35, -0.95], 90, 7, 0.75, 0.9],
  ["wingR", [0.9, 0.3, -0.3], 160, 10, 0.5, 0.45],
  ["wingL", [-0.9, 0.3, -0.3], 160, 10, 0.5, 0.45],
  ["tail1", [0.2, 0.9, 0.2], 150, 12, 0.22, 0.3],
  ["tail2", [0.5, 0.6, 0.5], 130, 10, 0.28, 0.35],
  ["tail3", [0.2, 0.2, 0.95], 110, 9, 0.34, 0.4],
  ["tail4", [0, 0, 1], 95, 8, 0.4, 0.45],
  ["tail5", [0, 0, 1], 80, 7, 0.46, 0.5],
];

/** Ears, tail, scarf and wings that lag behind the body and swing to rest. */
export class Springs {
  private parts: Soft[];
  private last = new THREE.Vector3();
  private speed = new THREE.Vector3();
  private push = new THREE.Vector3();
  private fresh = true;

  constructor(private model: HeroModel) {
    this.parts = PARTS.map(([name, tip, stiff, damp, give, most]) => {
      const bone = model.bones.get(name);
      if (!bone) throw new Error(`springs: no bone ${name}`);
      return { bone, tip: new THREE.Vector3(...tip).normalize(), stiff, damp, give, most, turn: new THREE.Vector3(), spin: new THREE.Vector3() };
    });
  }

  /** After the clips have posed the bones. heading: which way he faces, in radians. */
  update(dt: number, heading: number, twist: number) {
    const chest = this.model.bones.get("chest")!.getWorldPosition(new THREE.Vector3());
    if (this.fresh) this.last.copy(chest);
    this.fresh = false;
    const now = chest.clone().sub(this.last).divideScalar(dt),
      jerk = now.clone().sub(this.speed).divideScalar(dt).clampLength(0, 60);
    this.last.copy(chest);
    this.speed.copy(now);
    // What the parts feel: thrown back by a start, streaming in the run's own wind.
    this.push.copy(jerk).multiplyScalar(-1).addScaledVector(now, -3.2);
    this.push.applyAxisAngle(new THREE.Vector3(0, 1, 0), -heading);
    const f = new THREE.Vector3(this.push.x, -this.push.z, this.push.y),
      torque = new THREE.Vector3(),
      q = new THREE.Quaternion(),
      steps = Math.ceil(dt / 0.009),
      h = dt / steps;
    for (const p of this.parts) {
      torque.crossVectors(p.tip, f).multiplyScalar(p.give);
      torque.z -= twist * 16 * p.give * Math.abs(p.tip.y);
      for (let i = 0; i < steps; i++) {
        p.spin.addScaledVector(torque, h).addScaledVector(p.turn, -p.stiff * h).multiplyScalar(Math.exp(-p.damp * h));
        p.turn.addScaledVector(p.spin, h);
      }
      p.turn.clampLength(0, p.most);
      const a = p.turn.length();
      if (a > 0.0005) p.bone.quaternion.premultiply(q.setFromAxisAngle(torque.copy(p.turn).divideScalar(a), a));
    }
  }
}
