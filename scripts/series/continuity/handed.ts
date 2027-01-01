/**
 * Where a paw lets go of a thing, or takes it: between those two frames the
 * thing goes no further than in the frames beside them. One that is out of the
 * paw here and lies over there in the next frame has jumped.
 */
import { FPS } from "../engine/scene";
import type { Spot } from "./jumps";

/** One thing in one frame; no place where nobody can tell it. */
export interface HandedThing {
  who: string;
  at?: Spot;
  heldBy?: string;
}
export interface HandedShot {
  shot: string;
  frames: readonly (readonly HandedThing[])[];
}
export interface HandOver {
  shot: string;
  /** The first frame in which it is so. */
  frame: number;
  who: string;
  what: string;
  /** None if its place in one of the two frames isn't known. */
  far?: number;
  jumps: boolean;
}
/** So far is never seen as a jump, in champion's heights: as far as a nut goes
 *  into icing. */
const SAME = 0.025;

const between = (a?: HandedThing, b?: HandedThing) =>
  a?.at && b?.at
    ? Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y, a.at.up - b.at.up)
    : undefined;
const by = ({ heldBy }: HandedThing) =>
  heldBy ? `held by ${heldBy}` : "on its own";

export function handOversIn({ shot, frames }: HandedShot): HandOver[] {
  const names = new Set(frames.flatMap((it) => it.map(({ who }) => who)));
  return [...names].flatMap((who) => {
    const track = frames.map((it) => it.find((one) => one.who === who));
    return track.slice(1).flatMap((now, i): HandOver[] => {
      const was = track[i];
      if (!was || !now) return [];
      const far = between(was, now),
        beside = Math.max(
          between(track[i - 1], was) ?? 0,
          between(now, track[i + 2]) ?? 0,
        );
      const jumps = far !== undefined && far > Math.max(SAME, beside);
      if (was.heldBy === now.heldBy && !jumps) return [];
      return [
        {
          ...{ shot, frame: i + 1, who, far, jumps },
          what: `${by(was)}, then ${by(now)}`,
        },
      ];
    });
  });
}
/** Prints them all; true if none of them jumps. */
export function reportHandOvers(shots: readonly HandedShot[]) {
  const all = shots.flatMap(handOversIn);
  for (const { shot, frame, who, what, far, jumps } of all)
    console.log(
      `${jumps ? "JUMPS" : "handed"} ${shot} frame ${frame} (${(frame / FPS).toFixed(2)} s), ${who}: ${what}, ${
        far === undefined ? "its place not known: look" : far.toFixed(3)
      }`,
    );
  return !all.some(({ jumps }) => jumps);
}
