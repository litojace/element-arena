/**
 * Chapter 7's phase, "One Beat", on screen (docs/story/chapter-7.md on
 * claude/story-design, section 8; the server's apps/server/src/story/
 * keepers/storm-twins-beat.ts): the boss bar reads "· OUT OF SYNC" and
 * counts the strikes in sync, and once a go is lost the answer arrow points
 * at Fizz, whose strikes are the player's, while they are far from it.
 * The ribbon, its pips and the ring at the end: storm-twins-fx.ts.
 */
import type { RaidState } from "../../../../../packages/shared/src/raid";
import type { KeeperView } from "./keeper-view";

/** The arrow shows this far from Fizz (px): past it a shot may still reach, a swipe can't. */
const FAR = 260;

function fizzAhead(raid: RaidState, from: { x: number; y: number }) {
  const { beat, tries } = raid.story ?? {};
  const at = beat?.fizzAt;
  if (!at || !tries || beat.rangAt !== undefined) return undefined;
  return Math.hypot(at.x - from.x, at.y - from.y) > FAR ? at : undefined;
}

export const STORM_TWINS_VIEW: KeeperView = {
  holding: "story.keeper.outOfSync",
  answer: fizzAhead,
};
