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
