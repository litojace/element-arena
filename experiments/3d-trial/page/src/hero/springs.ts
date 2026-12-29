import * as THREE from "three";
import type { HeroModel } from "./model";

/** A bone that swings: its name, where it points at rest, stiffness, damping, give, and the most it turns (radians). */
export type Swing = [
  bone: string,
  tip: [number, number, number],
  stiff: number,
  damp: number,
  give: number,
  most: number,
];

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

/** Ears, tail, scarf and wings that lag behind the body and swing to rest. */
export class Springs {
  private parts: Soft[];
  private last = new THREE.Vector3();
  private speed = new THREE.Vector3();
  private push = new THREE.Vector3();
  private fresh = true;

  constructor(
    private model: HeroModel,
    swings: Swing[],
  ) {
    this.parts = swings.map(([name, tip, stiff, damp, give, most]) => {
      const bone = model.bones.get(name);
      if (!bone) throw new Error(`springs: no bone ${name}`);
      return {
        bone,
        tip: new THREE.Vector3(...tip).normalize(),
        stiff,
        damp,
        give,
        most,
        turn: new THREE.Vector3(),
        spin: new THREE.Vector3(),
      };
    });
  }

  /** After the clips have posed the bones. heading: which way he faces, in radians. */
  update(dt: number, heading: number, twist: number) {
    const chest = this.model.bones
      .get("chest")!
      .getWorldPosition(new THREE.Vector3());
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
        p.spin
          .addScaledVector(torque, h)
          .addScaledVector(p.turn, -p.stiff * h)
          .multiplyScalar(Math.exp(-p.damp * h));
        p.turn.addScaledVector(p.spin, h);
      }
      p.turn.clampLength(0, p.most);
      const a = p.turn.length();
      if (a > 0.0005)
        p.bone.quaternion.premultiply(
          q.setFromAxisAngle(torque.copy(p.turn).divideScalar(a), a),
        );
    }
  }
}
