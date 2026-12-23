/**
 * Friends come in, or go (docs/den-keepers.md, "Friends come in"): the stage
 * shows the den anew, and some are behind the fighters now. Where everyone
 * who can only be on the floor stands best, a short way from where it is:
 * they keep their order along the wall, so each can get there in turn with
 * nobody stuck behind another. Pure.
 */
import { ALONG, HASTE, SPEED } from "../moves/gaits";
import type { Leg } from "../moves/paths";
import type { Slot } from "../rooms/slots";
import { overlap } from "../rooms/fits";
import { choose, type Choices } from "./choices";
import { floorOnly, sideBySide } from "./opening";
import type { Life } from "./life";

/** A second on its way costs this much of what hiding does (./opening.ts). */
const PER_SECOND = 0.12;
/** And setting out at all: nobody shuffles a step for next to nothing. */
const SETS_OUT = 0.4;
/** Where it lives: its tub's or cloud's place, wherever it is itself. */
export const livesAt = (life: Life): Slot => life.home ?? life.at;

/** The seconds it takes someone to move there, its tub and all. */
function secondsTo(life: Life, place: Slot) {
  const from = livesAt(life),
    speeds = SPEED[life.id],
    speed = (life.home && speeds.scoot) || speeds[ALONG[life.id]];
  if (!speed)
    throw new Error(`den keepers: ${life.id} has no speed along the floor`);
  return Math.hypot(place.x - from.x, place.y - from.y) / speed;
}

/** On its way there it makes haste: the others wait for its place. */
export const inHaste = (legs: readonly Leg[]): Leg[] =>
  legs.map((l) => ({ ...l, haste: HASTE }));

/** Whether one is where another is to be. */
export const inAGoal = (lives: readonly Life[], life: Life) =>
  !life.going &&
  lives.some(
    ({ id, goal }) =>
      id !== life.id &&
      goal &&
      [life.at, livesAt(life)].some((s) => overlap(s.takes, goal.takes)),
  );

/** Down on the floor for want of any free place on a wall. */
const stuckDown = (asked: Choices, life: Life) =>
  !floorOnly(life) &&
  livesAt(life).surface.kind === "floor" &&
  !choose(asked, life, life.at);

/** The place each is to have now, for those who aren't there. */
export function roomForAll(asked: Choices): Map<Life, Slot> {
  const { sight, lives } = asked,
    fromTheLeft = [...lives].sort((a, b) => livesAt(a).x - livesAt(b).x),
    needIt = fromTheLeft.filter(floorOnly),
    all = fromTheLeft.filter((l) => floorOnly(l) || stuckDown(asked, l));
  const costs = (life: Life, place: Slot) =>
    place.id === livesAt(life).id
      ? 0
      : SETS_OUT + PER_SECOND * secondsTo(life, place);
  // Whoever has walls as well does without before the others do; and only
  // where they don't fit in their order do they change places.
  const at =
    [all, needIt]
      .map((row) => ({ row, at: sideBySide(sight, row, costs, "in order") }))
      .find(({ row, at }) => at.size === row.length)?.at ??
    sideBySide(sight, needIt, costs);
  return new Map([...at].filter(([life, to]) => to.id !== livesAt(life).id));
}
