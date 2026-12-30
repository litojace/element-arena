import * as THREE from "three";

export type Side = "R" | "L";
/** What a hand does. */
export type Grasp = keyof typeof GRASPS;

/** curl: how far the three fingers fold towards the palm (radians), from his body outwards; spread: 1 as sculpted, wide,
 *  0 side by side; thumb: how far it folds over the palm (radians). */
interface Pose {
  curl: readonly [number, number, number];
  spread: number;
  thumb: number;
}
const GRASPS = {
  rest: { curl: [0.5, 0.42, 0.5], spread: 0.3, thumb: 0.35 },
  fist: { curl: [1.45, 1.5, 1.45], spread: 0, thumb: 1.0 },
  /** Round a ball of light. */
  hold: { curl: [0.8, 0.7, 0.8], spread: 0.75, thumb: 0.45 },
  open: { curl: [-0.16, -0.2, -0.16], spread: 1.15, thumb: -0.2 },
} as const satisfies Record<string, Pose>;

/** Radians between two fingers as sculpted (blender/designs/hand.py, SPLAY). */
const SPLAY = (25 * Math.PI) / 180;
const FINGERS = ["finger1", "finger2", "finger3"] as const;
const QUICK = 26,
  SLOW = 11;

/** One hand's bones and the ways it bends, worked out from where its bones rest. */
class Hand {
  private now = { curl: [0, 0, 0], spread: 1, thumb: 0 };
  private held: { as: Grasp; left: number } | null = null;
  private fingers: THREE.Bone[];
  private thumb: THREE.Bone;
  /** The lines they turn round. */
  private curlAxis: THREE.Vector3;
  private spreadAxis: THREE.Vector3;
  private fold: THREE.Vector3;

  constructor(bones: Map<string, THREE.Bone>, side: Side) {
    const bone = (n: string) => {
      const b = bones.get(n + side);
      if (!b) throw new Error(`hands: no bone ${n + side} among ${[...bones.keys()].join(", ")}`);
      return b;
    };
    this.fingers = FINGERS.map(bone);
    this.thumb = bone("thumb");
    const [first, middle, last] = this.fingers.map((b) => b.position) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
    const across = last.clone().sub(first).normalize();
    const along = middle.clone().addScaledVector(across, -middle.dot(across)).normalize();
    const palm = across.clone().cross(along).multiplyScalar(side === "R" ? 1 : -1);
    // The thumb points away from the last finger and forward: it folds in over the palm.
    const thumb = along.clone().multiplyScalar(0.6).addScaledVector(across, -0.8);
    this.fold = thumb.cross(palm.clone().multiplyScalar(0.75).addScaledVector(across, 0.65)).normalize();
    this.curlAxis = along.clone().cross(palm).normalize();
    this.spreadAxis = along.clone().cross(across).normalize();
  }

  hold(as: Grasp, seconds: number) {
    this.held = { as, left: seconds };
  }

  /** resting: what the hand does while nothing else is asked of it; stir: a small living movement. */
  update(dt: number, resting: Grasp, stir: number) {
    if (this.held && (this.held.left -= dt) <= 0) this.held = null;
    const want: Pose = GRASPS[this.held?.as ?? resting],
      k = 1 - Math.exp(-dt * (this.held ? QUICK : SLOW));
    this.now.curl = this.now.curl.map((c, i) => c + (want.curl[i]! - c) * k);
    this.now.spread += (want.spread - this.now.spread) * k;
    this.now.thumb += (want.thumb - this.now.thumb) * k;
    this.bend(stir);
  }

  pose(as: Grasp) {
    const p: Pose = GRASPS[as];
    this.now = { curl: [...p.curl], spread: p.spread, thumb: p.thumb };
    this.bend(0);
  }

  private bend(stir: number) {
    this.fingers.forEach((b, i) => {
      const out = i - 1;
      b.quaternion
        .setFromAxisAngle(this.curlAxis, this.now.curl[i]! + Math.sin(stir - i * 0.7) * 0.07)
        .multiply(TURN.setFromAxisAngle(this.spreadAxis, (this.now.spread - 1) * SPLAY * out));
    });
    this.thumb.quaternion.setFromAxisAngle(this.fold, this.now.thumb + Math.sin(stir + 0.8) * 0.04);
  }
}
const TURN = new THREE.Quaternion();

/** Fingers that close and open on top of the clips, which stop at the wrist. */
export class Hands {
  private stir = 0;

  private constructor(private sides: Record<Side, Hand>) {}

  /** null for a model whose hands are mitts. */
  static on(bones: Map<string, THREE.Bone>) {
    return bones.has("finger1R") ? new Hands({ R: new Hand(bones, "R"), L: new Hand(bones, "L") }) : null;
  }

  hold(side: Side | "both", as: Grasp, seconds: number) {
    for (const s of side === "both" ? (["R", "L"] as const) : [side]) this.sides[s].hold(as, seconds);
  }

  /** For stills: both hands like this, at once. */
  pose(as: Grasp) {
    this.sides.R.pose(as);
    this.sides.L.pose(as);
  }

  /** After the clips have posed the bones. pace: 0 standing, 1 at full run. */
  update(dt: number, pace: number) {
    this.stir += dt * 1.9;
    const resting: Grasp = pace > 0.35 ? "fist" : "rest";
    this.sides.R.update(dt, resting, this.stir);
    this.sides.L.update(dt, resting, this.stir + 1.3);
  }
}
