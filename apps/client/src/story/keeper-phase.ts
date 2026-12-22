/**
 * What a story Keeper's phase shows in its raid room (docs/story/
 * 03-chapter-1.md on claude/story-design, "T8"; the server's
 * `raid.story`, apps/server/src/story/keepers/cragmuff.ts): the boss holds,
 * a Shared Meteor forms on it, and the beat waits for the player to walk
 * in. Read live from the snapshot, never stored.
 *
 * - the boss bar's title reads "· HOLDING" (raid-hud.ts);
 * - the circle's pips count the boss's own (raid-ui.ts);
 * - after two goes without the player, the green answer arrow points at
 *   the circle (battle/answer-bearing.ts);
 * - the callout is the phase's line (story-lines.ts).
 *
 * The allies' look at the player after the first go is the server's: it
 * turns their aim, which sets the way they face.
 */
import { RULES } from "../../../../packages/shared/src/index";
import type {
  RaidState,
  RaidWarning,
} from "../../../../packages/shared/src/raid";

/** The goes without the player after which the answer arrow shows (design: "the third time"). */
export const KEEPER_ARROW_AFTER = 2;

/** The boss holds: its phase is on. */
export const keeperHolding = (raid: RaidState | undefined) =>
  !!raid?.story?.holding;

/** The phase's circle: the Shared Meteor on the boss, while it holds. */
export function keeperCircle(raid: RaidState): RaidWarning | undefined {
  if (!keeperHolding(raid)) return undefined;
  return raid.warnings.find(
    (w) => w.kind === "share" && w.targetId === raid.bossId,
  );
}

/**
 * The lit pips on a Shared Meteor: the raiders standing in it, and on the
 * phase's circle the boss's own as well (it carries its share too).
 */
export function sharePipsLit(raid: RaidState, w: RaidWarning) {
  return (w.sharers ?? 0) + (keeperCircle(raid) === w ? 1 : 0);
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
