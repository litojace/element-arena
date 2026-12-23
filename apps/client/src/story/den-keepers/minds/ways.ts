/**
 * The way one goes (docs/den-keepers.md, "Who is in front"): its legs, all
 * it passes on them and when, and whether another on its way is in it: two
 * never go through each other, one waits.
 */
import { ALONG, UP } from "../moves/gaits";
import { pathTo, type Leg } from "../moves/paths";
import { rideOf } from "../moves/ride";
import { boxOf, overlap } from "../rooms/fits";
import { onTrackOf, type Slot } from "../rooms/slots";
import type { Box, RoomMap } from "../rooms/types";
import {
  behindFighters,
  grown,
  mayRest,
  outOfSight,
  WELL_SEEN,
  type Sight,
} from "../sight";
import type { BodyId } from "../who";
import { canGet, freeFor, inTheAir, STEPS_AWAY, type Choices } from "./choices";
import { flightTo } from "./flights";
import type { Life, Passing } from "./life";

/** How far a stroll goes, with nowhere better to be, if it can turn there. */
const STROLL = 320;
/**
 * It goes so far to turn round in the open: further with one fighter on the
 * stage, never across the whole room. A party hides the rest of the way, and
 * leaves no room to keep the others waiting.
 */
const WORTH_IT = { alone: 700, party: STROLL };
/**
 * Nearer than the first of these it would only shuffle: it is back on its
 * track by then. The second, where there is no room for more.
 */
const TURNS_AT = [110, 44] as const;
/** Between two places it could turn at. */
const TURNS_APART = 10;
/** A stroll turns round with at least so much of it in sight. */
const HALF = 0.5;
/** So much of it behind a sleeper as it turns, rather than wait for a sitter. */
export const MOSTLY_CLEAR = 0.35;
/** At most this much behind a fighter as it turns: a packed party's gaps. */
export const SEEN_TURNING = 0.6;
/** So much of it behind whoever rests there as it turns, but in a crowd. */
export const TURNS_CLEAR = 0.2;
/** Between two on their way. */
const ROOM = 4;

export function wayTo(
  { sight, lives }: Choices,
  room: RoomMap,
  life: Life,
  to: Slot,
  scoots?: true,
): Leg[] {
  const bow = flightTo(
    sight,
    to,
    life.at,
    inTheAir(lives, life),
    life.overHeads,
  );
  return pathTo({ id: life.id, room, from: life.at, to, scoots, bow });
}

/** Where its body is, moment by moment, ms from its start. */
export function passes(id: BodyId, legs: readonly Leg[]): Passing[] {
  let begun = 0;
  return rideOf(id, legs).flatMap(({ way, samples, ms }) => {
    const at = begun;
    begun += ms;
    return samples.map((s) => ({
      after: at + s.t * ms,
      box: boxOf(id, way === "seep", s.x, s.y),
    }));
  });
}
export const sweepOf = (id: BodyId, legs: readonly Leg[]): Passing[] =>
  passes(id, legs).map((p) => ({ ...p, box: grown(p.box, ROOM) }));
const flies = (life: Life) => life.at.surface.kind === "air";

/** One may follow another, or cross its way, this long after it, ms. */
const BEHIND_BY = 1500;
/**
 * Whether two on their way are ever at one place at about one time. In the
 * air at any time: whoever calls on a friend stays there for a while first.
 */
const theyMeet = (a: Life, sweep: readonly Passing[], now: number) =>
  a.sweep.some((p) =>
    sweep.some(
      (q) =>
        (flies(a) || Math.abs(a.left + p.after - now - q.after) < BEHIND_BY) &&
        overlap(p.box, q.box),
    ),
  );
/** Where one on its way is just now. */
const passingNow = ({ sweep, left }: Life, now: number) =>
  (sweep.find((p) => left + p.after >= now) ?? sweep[sweep.length - 1])?.box;
/** Those on their way who would walk into `stopped`, held up for `ms`. */
export function heldUp(
  lives: readonly Life[],
  stopped: Life,
  now: number,
  ms: number,
) {
  const at = passingNow(stopped, now);
  return lives.filter(
    (l) =>
      at &&
      l !== stopped &&
      l.going &&
      flies(l) === flies(stopped) &&
      l.sweep.some(({ after, box }) => {
        const then = l.left + after - now;
        return then > 0 && then < ms + BEHIND_BY && overlap(box, at);
      }),
  );
}

/** Down on the floor as it goes, whatever low top it lives on. */
const onFoot = ({ id, at }: Life) =>
  ALONG[id] !== "fly" && (at.surface.kind === "floor" || !UP[id]);
/** On the walkers' track itself, behind the row of those at rest (./stops.ts). */
export const onTrack = ({ surface, y }: Slot) => y === surface.rows?.track;
/** The boxes of those at rest in that row, and of the places they keep. */
export const inTheRow = (lives: readonly Life[], but: Life): Box[] =>
  lives
    .filter((l) => l !== but)
    .flatMap(({ at, home }) => (home && home !== at ? [at, home] : [at]))
    .filter((s) => s.surface.kind === "floor" && !onTrack(s))
    .map((s) => s.box);
/** Whether someone else on the move would meet this one, or sits in its way. */
export const inTheWay = (
  lives: readonly Life[],
  life: Life,
  sweep: readonly Passing[],
  now: number,
) =>
  lives.some(
    (l) =>
      l !== life &&
      flies(l) === flies(life) &&
      (l.going
        ? theyMeet(l, sweep, now)
        : onTrack(l.at) && sweep.some((p) => overlap(l.at.box, p.box))),
  );

const backAgain = (out: readonly Leg[]) =>
  [...out].reverse().map((l): Leg => ({ ...l, from: l.to, to: l.from }));

/**
 * Out and back, when every place in sight is taken (docs/den-keepers.md,
 * "Between the fighters"): a walker turns round on the lane's track, behind
 * whoever rests there; the others where nobody is. Never behind a fighter: it
 * would go in on one side and come out of the same one.
 */
export function strollOf(
  asked: Choices,
  room: RoomMap,
  life: Life,
): Leg[] | undefined {
  const { sight, random } = asked,
    walks = onFoot(life),
    places = walks
      ? onItsTrack(room, life)
      : freeFor(asked, life, life.at, STEPS_AWAY, life.turns),
    away = (s: Slot) => Math.abs(s.x - life.at.x),
    shown =
      behindFighters(sight, life.at.box) > HALF
        ? rightOut(sight, places, away)
        : seenAt(sight, places, SEEN_TURNING),
    turns = within(
      STROLL,
      walks ? wellClear(asked, life, shown, away) : inSight(sight, shown),
      away,
    ),
    // Any of them it can get to: from a random one on, round the list.
    from = Math.floor(random() * turns.length),
    turn = [...turns.slice(from), ...turns.slice(0, from)].find((t) =>
      canGet(asked, life, t, life.at),
    );
  if (!turn) return undefined;
  const out = wayTo(asked, room, life, turn);
  return [...out, ...backAgain(out)];
}
/** Those it gets to without passing anyone who sits on the track. */
function thisSide(lives: readonly Life[], life: Life, places: readonly Slot[]) {
  const sitters = lives.filter((l) => l !== life && !l.going && onTrack(l.at));
  return places.filter((s) => {
    const half = (s.box[2] - s.box[0]) / 2 + ROOM,
      from = Math.min(s.x, life.at.x) - half,
      to = Math.max(s.x, life.at.x) + half;
    return sitters.every(({ at }) => at.box[2] < from || at.box[0] > to);
  });
}
/** Where at most so much of it is behind a fighter as it turns. */
const seenAt = (sight: Sight, places: readonly Slot[], most: number) =>
  places.filter((s) => behindFighters(sight, s.box) <= most);
/**
 * Whoever is hidden comes right out, where that isn't half the room away; the
 * nearest such places, for it is in the way of others who are hidden too.
 */
function rightOut(
  sight: Sight,
  places: readonly Slot[],
  away: (s: Slot) => number,
) {
  const near = seenAt(sight, places, WELL_SEEN).filter(
      (s) => away(s) < STROLL && mayRest(sight, s.shown),
    ),
    least = Math.min(...near.map(away));
  return near.length
    ? near.filter((s) => away(s) <= least + ANY_OF)
    : seenAt(sight, places, SEEN_TURNING);
}
/** How much of a body those at rest on the floor stand before, side to side. */
export const stoodBefore = (box: Box, resting: readonly Box[]) =>
  Math.max(
    0,
    ...resting.map(
      (b) =>
        (Math.min(b[2], box[2]) - Math.max(b[0], box[0])) / (box[2] - box[0]),
    ),
  );
/**
 * Where nobody at rest is before it as it turns, if such a place is not too
 * far: a proper walk away, or else nearer; then where they hide least of it.
 * On this side of whoever sits on the track, if there is one: past it, it
 * would wait for them to go.
 */
function wellClear(
  { lives, sight }: Choices,
  life: Life,
  places: readonly Slot[],
  away: (s: Slot) => number,
) {
  const reach = sight.fighters.length > 1 ? WORTH_IT.party : WORTH_IT.alone,
    resting = inTheRow(lives, life),
    behind = (s: Slot) => stoodBefore(s.box, resting),
    clear = places.filter((s) => away(s) < reach && behind(s) <= TURNS_CLEAR),
    walked = (some: readonly Slot[]) =>
      TURNS_AT.map((least) =>
        inSight(
          sight,
          some.filter((s) => away(s) > least),
        ),
      ).find((some) => some.length) ?? [],
    freely = thisSide(lives, life, places),
    open = [clear.filter((s) => freely.includes(s)), freely, clear]
      .map(walked)
      .find((some) => some.some((s) => behind(s) <= MOSTLY_CLEAR)),
    any = open ?? walked(places),
    least = Math.min(...any.map(behind));
  return any.filter((s) => behind(s) <= Math.max(TURNS_CLEAR, least + 0.1));
}
/** So much further than the nearest is as good: not one spot every time. */
const ANY_OF = 90;
/** Those no further than `reach`, or else the nearest few beyond it. */
function within(
  reach: number,
  places: readonly Slot[],
  away: (s: Slot) => number,
) {
  const near = places.filter((s) => away(s) < reach);
  if (near.length) return near;
  const least = Math.min(...places.map(away));
  return places.filter((s) => away(s) <= least + ANY_OF);
}
/** Where one may stop; where there is none, where most of it shows. */
function inSight(sight: Sight, places: readonly Slot[]) {
  const clear = places.filter((s) => mayRest(sight, s.shown));
  if (clear.length) return clear;
  const most = Math.min(HALF, ...places.map((s) => outOfSight(sight, s.box)));
  return places.filter((s) => outOfSight(sight, s.box) <= most);
}
/** Where it could turn round on the floor it goes along. */
const onItsTrack = (room: RoomMap, { id, at, slots }: Life): Slot[] => {
  const floor = at.surface.rows
    ? at.surface
    : slots.find((s) => s.surface.rows)?.surface;
  return floor ? onTrackOf(id, room, floor, TURNS_APART) : [];
};
