/** A staged shot (shots/) that moves: its still, told by the moment. How long it
 *  is, plan/cut.ts says. */
import type { FaceTable } from "../../../engine/faces";
import type { Actor } from "../../ep3/cast/roof-actors";
import type { Hour } from "../lake/hours";
import type { LakeShown } from "../lake-stage";
import type { LakeProps } from "../props/lake-props";
import { LAKE_SHOTS } from "../shots/all";
import { isPainted, keyOf, type LakeShot } from "../shots/shot";

export type Still = ReturnType<LakeShot["staged"]>;
export interface LakeClip {
  shot: LakeShot;
  /** Faces its still doesn't have. */
  faces?: FaceTable;
  /** The light changes: from that hour to the shot's own, `k` of the way. */
  turns?: { from: Hour; k(t: number): number };
  /** What differs from its still at `t`. */
  moves(
    t: number,
    still: Still,
    props: LakeProps,
  ): Partial<Omit<LakeShown, "actors">> & { who: readonly Actor[] };
}
/** The staged shot of that key: "04", "04a". */
export function shotOf(key: string): LakeShot {
  const shot = LAKE_SHOTS.find((it) => keyOf(it) === key);
  if (!shot || isPainted(shot))
    throw new Error(`Clip: no cast is staged in shot ${key}`);
  return shot;
}
