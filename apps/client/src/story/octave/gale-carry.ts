/**
 * The Octave's gale on your own screen: the room pushes you a little every
 * tick it blows, after your input moved you (note-moves.ts, `holdTheRing`),
 * so the replay of your inputs does the same.
 */
import {
  RULES,
  move,
  type Fighter,
  type Snapshot,
} from "../../../../../packages/shared/src/index";
import { galePush } from "../../../../../packages/shared/src/story/octave-game";

/** The tick ending at `time`; those up to the snapshot's are in it already. */
export function carryGale(
  p: Fighter,
  state: Pick<Snapshot, "story" | "time">,
  time: number,
) {
  if (time <= state.time + 1e-6) return;
  const push = galePush(state.story?.octave, time);
  if (push) move(p, push.x / RULES.tick, push.y / RULES.tick);
}
