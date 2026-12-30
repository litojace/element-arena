import * as THREE from "three";
import type { Eyes } from "./face";
import type { Mouth } from "./mouth";

/** How far the inner ends go down (radians) and both brows go up (his units). */
interface Set {
  frown: number;
  lift: number;
}
const CALM: Set = { frown: 0, lift: 0 };
const BY_EYES: Partial<Record<Eyes, Set>> = {
  happy: { frown: -0.22, lift: 0.016 },
  hurt: { frown: -0.42, lift: 0.008 },
  charged: { frown: 0.24, lift: -0.008 },
};
const BY_MOUTH: Partial<Record<Mouth, Set>> = {
  shout: { frown: 0.2, lift: -0.004 },
  teeth: { frown: 0.26, lift: -0.01 },
  firm: { frown: 0.2, lift: -0.008 },
  ajar: { frown: 0.12, lift: 0 },
};
const AWAY = new THREE.Vector3(0, 1, 0);

/** Brows that take the mood of the face, a moment after it. */
export class Brows {
  private want = CALM;
  private now = { ...CALM };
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

  show(eyes: Eyes, mouth: Mouth) {
    this.want = BY_EYES[eyes] ?? BY_MOUTH[mouth] ?? CALM;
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
