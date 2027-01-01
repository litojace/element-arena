import { isKept } from "../pet-redesign/moves/kept";
import type { Joint, PetBone } from "./pet-rig";

/** How long one move takes to give way to the next that cuts it short (s). */
const EASE_SECONDS = 0.16;
const JOINT_MOVES = ["x", "y", "r", "sx", "sy"] as const;
type PoseOf = Record<PetBone, Joint>;

/**
 * A tap answers at once, also in the middle of a move: the new move starts on
 * that very frame and the old one's pose melts into it, so a head drawn into
 * its shell comes out instead of being out.
 */
export class PoseEase {
  /** Written in turn, so a running move makes no garbage each frame. */
  private readonly kept: readonly [Partial<PoseOf>, Partial<PoseOf>] = [{}, {}];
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
    this.last = trick || this.from ? this.keep(P) : null;
  }
  /** `P` as it is now, in the copy the melt isn't reading. */
  private keep(P: PoseOf) {
    const [one, two] = this.kept;
    return copyInto(this.from === one ? two : one, P);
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
        now.shown = was.shown * old;
        continue;
      }
      for (const key of JOINT_MOVES) now[key] += (was[key] - now[key]) * old;
    }
  }
}
function copyInto(kept: Partial<PoseOf>, P: PoseOf) {
  for (const bone in P) {
    const joint = P[bone as PetBone];
    const was = kept[bone as PetBone];
    if (was) Object.assign(was, joint);
    else kept[bone as PetBone] = { ...joint };
  }
  return kept as PoseOf;
}
