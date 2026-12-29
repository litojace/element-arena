/** A staged shot (shots/) that moves: its still, told by the moment. */
import type { FaceTable } from "../../../engine/faces";
import type { Actor } from "../cast/roof-actors";
import type { RoofThings } from "../props/roof-things";
import type { Shown } from "../roof-stage";
import type { RoofShot } from "../shots/shot";

export interface Clip {
  shot: RoofShot;
  seconds: number;
  /** It goes on from the shot before, with no cut: so many seconds of the same
   *  rain have fallen there. */
  goesOnAfter?: number;
  /** Faces its still doesn't have. */
  faces?: FaceTable;
  /** What differs from its still at `t`. */
  moves(
    t: number,
    still: ReturnType<RoofShot["staged"]>,
    ready: RoofThings,
  ): Partial<Omit<Shown, "actors" | "state">> & {
    who: readonly Actor[];
    state?: Partial<Shown["state"]>;
  };
}
/** The staged shot of that number. */
export function shotOf(shots: readonly RoofShot[], number: number): RoofShot {
  const shot = shots.find((it) => it.shot === number);
  if (!shot) throw new Error(`Clip: shot ${number} is not staged`);
  return shot;
}
