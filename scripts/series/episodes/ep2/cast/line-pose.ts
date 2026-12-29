/** One of the cast in one of its lines, before anything moves: a set of them is
 *  what draw-lines.mts draws. */
import type { CharacterId } from "@arena/shared";
import type { Actor } from "./actors";
import type { Place } from "../kitchen/lens";

export interface LinePose {
  /** Its number in plan/shots.md. */
  shot: number;
  line: string;
  pose: Omit<Actor, "id" | "at">;
  /** Seen along the bench, from the door, in place of from the front. */
  from?: "B";
  /** Where it stands, if that matters. */
  at?: Place;
}
export interface LineSet {
  who: CharacterId;
  poses: readonly LinePose[];
}
/** The pose a set has for a shot, for whoever stages it. */
export function poseIn(poses: readonly LinePose[], shot: number, nth = 0) {
  const found = poses.filter((it) => it.shot === shot)[nth];
  if (!found)
    throw new Error(`No pose ${nth + 1} for shot ${shot} in this set`);
  return found.pose;
}
