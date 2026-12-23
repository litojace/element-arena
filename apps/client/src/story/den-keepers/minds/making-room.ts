/**
 * Friends come in, or go (docs/den-keepers.md, "Friends come in"): the stage
 * shows the den anew, and some are behind the fighters now. Where everyone
 * who can only be on the floor stands best, a short way from where it is:
 * they keep their order along the wall, so each can get there in turn with
 * nobody stuck behind another. Pure.
 */
import { ALONG, HASTE, SPEED, UP } from "../moves/gaits";
import type { Leg } from "../moves/paths";
import type { Slot } from "../rooms/slots";
import { behindFighters, type Sight } from "../sight";
import { overlap } from "../rooms/fits";
import { choose, type Choices } from "./choices";
import { floorOnly, sideBySide } from "./opening";
import type { Life } from "./life";

/** A second on its way costs this much of what hiding does (./opening.ts). */
const PER_SECOND = 0.12;
/** And setting out at all: nobody shuffles a step for next to nothing. */
const SETS_OUT = 0.4;
/** With more than this behind the fighters it is as good as gone. */
const OUT_OF_SIGHT = 0.65;
/** How much is behind the fighters of the one who is hidden most. */
const mostHidden = (sight: Sight, at: ReadonlyMap<Life, Slot>) =>
  Math.max(0, ...[...at.values()].map((s) => behindFighters(sight, s.box)));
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

/**
 * Whether they can get there one after another: nobody waits for the place
 * of one who waits, in the end, for its own.
 */
export function inTurnThere(at: ReadonlyMap<Life, Slot>) {
  let waiting = [...at].filter(([life, to]) => to.id !== livesAt(life).id);
  while (waiting.length) {
    const still = waiting.filter(([life, to]) =>
      waiting.some(
        ([other]) => other !== life && overlap(livesAt(other).takes, to.takes),
      ),
    );
    if (still.length === waiting.length) return false;
    waiting = still;
  }
  return true;
}

/** Down on the floor, or out of sight up there, and no other place is free. */
const hasNoWall = (asked: Choices, life: Life) =>
  !!UP[life.id] &&
  (livesAt(life).surface.kind === "floor" ||
    behindFighters(asked.sight, livesAt(life).box) > OUT_OF_SIGHT) &&
  !choose(asked, life, life.at);

/** The place each is to have now, for those who aren't there. */
export function roomForAll(asked: Choices): Map<Life, Slot> {
  const { sight, lives } = asked,
    fromTheLeft = [...lives].sort((a, b) => livesAt(a).x - livesAt(b).x),
    needIt = fromTheLeft.filter(floorOnly),
    all = fromTheLeft.filter((l) => floorOnly(l) || hasNoWall(asked, l));
  const costs = (life: Life, place: Slot) =>
    place.id === livesAt(life).id
      ? 0
      : SETS_OUT + PER_SECOND * secondsTo(life, place);
  // Whoever has walls as well does without before the others do; and only
  // where they don't fit in their order do they change places.
  const ways = [
      { row: all, as: "in order" },
      { row: needIt, as: "in order" },
      { row: needIt, as: "any order" },
    ] as const,
    placed = ways
      .map(({ row, as }) => ({ row, at: sideBySide(sight, row, costs, as) }))
      .filter(({ row, at }) => at.size === row.length && inTurnThere(at))
      .map(({ at }) => ({ at, worst: mostHidden(sight, at) })),
    least = Math.min(...placed.map((p) => p.worst)),
    at =
      placed.find((p) => p.worst <= Math.max(OUT_OF_SIGHT, least))?.at ??
      sideBySide(sight, needIt, costs);
  return new Map([...at].filter(([life, to]) => to.id !== livesAt(life).id));
}
