/**
 * How each small Keeper moves (docs/den-keepers.md, "What each one does"):
 * its parts in groups, the loop each runs all the time (den-keepers.css),
 * its acts, and its answer to a tap. One file each; the same code plays
 * them all.
 */
import type { RestingView } from "../rooms/slots";
import type { BodyId } from "../who";
import { cragmuff } from "./cragmuff";
import { crackle } from "./crackle";
import { fizz } from "./fizz";
import { inkOnWall, inkPeeking, inkpurr } from "./inkpurr";
import type { KeeperHabit, KeeperMoments } from "./kit";
import { lumiwick } from "./lumiwick";
import { prismell } from "./prismell";
import { snoozaku } from "./snoozaku";
import { tidelotl, tidelotlOut } from "./tidelotl";

export type {
  KeeperAct,
  KeeperLoop,
  KeeperMoments,
  KeeperMove,
  KeeperSeat,
} from "./kit";
export { faceMove, lasts, WHOLE, within } from "./kit";

export const HABITS: Record<BodyId, KeeperHabit> = {
  grumblecrag: cragmuff,
  tidewyrm: tidelotl,
  gloomshade: inkpurr,
  somnara: snoozaku,
  prismatail: prismell,
  emberwing: lumiwick,
  fizz,
  crackle,
};
/** Where a Keeper isn't in its resting picture, its moments are others. */
const ELSEWHERE: Partial<
  Record<BodyId, Partial<Record<RestingView, KeeperMoments>>>
> = {
  gloomshade: { wall: inkOnWall, peek: inkPeeking },
  tidewyrm: { bubble: tidelotlOut },
};

/** Its moments as it looks at rest in `view`. */
export function momentsOf(id: BodyId, view: RestingView): KeeperMoments {
  const moments = view === "rest" ? HABITS[id] : ELSEWHERE[id]?.[view];
  if (!moments) throw new Error(`den keepers: ${id} never rests in ${view}`);
  return moments;
}
