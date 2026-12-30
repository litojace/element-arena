import * as THREE from "three";
import { MOODS, type Mood } from "./moods";

const AWAY = new THREE.Vector3(0, 1, 0);

/** Brows that take the mood of the face, a moment after it. */
export class Brows {
  private want: Mood["brows"] = MOODS.calm.brows;
  private now = { ...MOODS.calm.brows };
  private home: number;

  private constructor(
    private right: THREE.Bone,
    private left: THREE.Bone,
  ) {
    this.home = right.position.z;
  }

  /** null for a model whose brows are only painted. */
  static on(bones: Map<string, THREE.Bone>) {
    const right = bones.get("browR"),
      left = bones.get("browL");
    return right && left ? new Brows(right, left) : null;
  }

  feel(mood: Mood) {
    this.want = mood.brows;
  }

  update(dt: number) {
    const k = 1 - Math.exp(-dt * 16);
    this.now.frown += (this.want.frown - this.now.frown) * k;
    this.now.lift += (this.want.lift - this.now.lift) * k;
    for (const [bone, side] of [
      [this.right, 1],
      [this.left, -1],
    ] as const) {
      bone.quaternion.setFromAxisAngle(AWAY, -this.now.frown * side);
      bone.position.z = this.home + this.now.lift;
    }
  }
}
