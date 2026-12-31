import { isKept, type KeptLayer } from "../pet-redesign/moves/kept";
import type { Joint, PetBone } from "./pet-rig";

/** How long one move takes to give way to the next that cuts it short (s). */
const EASE_SECONDS = 0.16;
/** The way each kept part leaves: shut like a curtain, or lifted. */
const LEAVES: Partial<Record<KeptLayer, "sx" | "sy">> = {
  shade: "sy",
  peep: "sy",
  closeL: "sx",
  closeR: "sx",
};
const JOINT_MOVES = ["x", "y", "r", "sx", "sy"] as const;
type PoseOf = Record<PetBone, Joint>;

/**
 * A tap answers at once, also in the middle of a move: the new move starts on
 * that very frame and the old one's pose melts into it, so a head drawn into
 * its shell comes out instead of being out.
 */
export class PoseEase {
  private last: PoseOf | null = null;
  private from: PoseOf | null = null;
  private left = 0;
  private trick: string | null = null;
  private at = 0;
  reset() {
    this.last = this.from = this.trick = null;
    this.left = this.at = 0;
  }
  /** `P` as posed this frame for `trick`, `at` through it (0-1); eased in place. */
  step(P: PoseOf, trick: string | null, at: number, dt: number) {
    const cut =
      !!this.trick &&
      this.at < 0.97 &&
      (trick !== this.trick || at < this.at - 0.01);
    if (cut && this.last) {
      this.from = this.last;
      this.left = EASE_SECONDS;
    }
    this.trick = trick;
    this.at = at;
    if (this.from && this.left > 0) this.melt(P, this.from, this.left);
    else this.from = null;
    this.left = Math.max(0, this.left - dt);
    // Kept only while a move runs: nothing is copied for a pet at rest.
    this.last = trick || this.from ? copyOf(P) : null;
  }
  private melt(P: PoseOf, from: PoseOf, left: number) {
    const k = left / EASE_SECONDS,
      old = k * k * (3 - 2 * k);
    for (const bone of Object.keys(P) as PetBone[]) {
      const now = P[bone],
        was = from[bone];
      if (isKept(bone)) {
        // (Closed eyes are the new move's own.)
        if (!was.shown || now.shown || bone.startsWith("eyes")) continue;
        Object.assign(now, was);
        const way = LEAVES[bone];
        if (way) now[way] = was[way] * old;
        continue;
      }
      for (const key of JOINT_MOVES) now[key] += (was[key] - now[key]) * old;
    }
  }
}
const copyOf = (P: PoseOf) =>
  Object.fromEntries(
    Object.entries(P).map(([bone, joint]) => [bone, { ...joint }]),
  ) as PoseOf;
