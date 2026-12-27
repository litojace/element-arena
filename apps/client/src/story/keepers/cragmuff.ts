/**
 * Chapter 1's phase, "Hold the Mountain", on screen (docs/story/
 * 03-chapter-1.md on claude/story-design, "T8"; the server's
 * apps/server/src/story/keepers/cragmuff.ts): the boss braces, a Shared
 * Meteor forms on it, and the beat waits for the player to walk in.
 *
 * - the boss bar's title reads "· HOLDING";
 * - the circle's pips count the boss's own;
 * - after two goes without the player, the green answer arrow points at
 *   the circle.
 *
 * The allies' look at the player after the first go is the server's: it
 * turns their aim, which sets the way they face. Its dust:
 * cragmuff-dust-fx.ts.
 */
import { RULES } from "../../../../../packages/shared/src/index";
import type {
  RaidState,
  RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { KeeperView } from "./keeper-view";

/** The goes without the player after which the answer arrow shows (design: "the third time"). */
export const KEEPER_ARROW_AFTER = 2;

/** The phase's circle: the Shared Meteor on the boss, while it holds. */
export function keeperCircle(raid: RaidState): RaidWarning | undefined {
  if (!raid.story?.holding) return undefined;
  return raid.warnings.find(
    (w) => w.kind === "share" && w.targetId === raid.bossId,
  );
}

/** Inside the circle as the server counts it (the fighter's edge in it). */
const inCircle = (w: RaidWarning, at: { x: number; y: number }) =>
  Math.hypot(at.x - w.x, at.y - w.y) < w.radius + RULES.radius;

/**
 * Where the answer arrow points during the phase: the circle, once it has
 * landed KEEPER_ARROW_AFTER times without the player, while they stand
 * outside it. On every screen: the circle may be in sight and still unread.
 */
export function keeperAnswer(
  raid: RaidState,
  from: { x: number; y: number },
): { x: number; y: number } | undefined {
  if ((raid.story?.tries ?? 0) < KEEPER_ARROW_AFTER) return undefined;
  const w = keeperCircle(raid);
  if (!w || inCircle(w, from)) return undefined;
  return { x: w.x, y: w.y };
}

export const CRAGMUFF_VIEW: KeeperView = {
  holding: "story.keeper.holding",
  answer: keeperAnswer,
  // The boss carries its share too.
  extraPips: (raid, w) => (keeperCircle(raid) === w ? 1 : 0),
};
