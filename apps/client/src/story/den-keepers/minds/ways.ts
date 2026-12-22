/**
 * The way one goes (docs/den-keepers.md, "Who is in front"): its legs, all
 * it passes on them and when, and whether another on its way is in it: two
 * never go through each other, one waits.
 */
import { TRACK_Y } from "../moves/depth";
import { ALONG } from "../moves/gaits";
import { pathTo, type Leg } from "../moves/paths";
import { rideOf } from "../moves/ride";
import { bodyBox, overlap } from "../rooms/fits";
import type { Slot } from "../rooms/slots";
import type { Box, RoomMap } from "../rooms/types";
import { grown, mayRest, outOfSight, type Sight } from "../sight";
import type { BodyId } from "../who";
import { canGet, freeFor, inTheAir, type Choices } from "./choices";
import { flightTo } from "./flights";
import type { Life } from "./life";

/** How far a stroll goes, with nowhere better to be. */
const STROLL = 320;
/** Nearer than this it would only shuffle: it is back on its track by then. */
const TURNS_AT = 110;
/** A stroll turns round with at least so much of it in sight. */
const HALF = 0.5;
/** Between two on their way. */
const ROOM = 4;

export function wayTo(
  { sight, lives }: Choices,
  room: RoomMap,
  life: Life,
  to: Slot,
  scoots?: true,
): Leg[] {
  const bow = flightTo(sight, to, life.at, inTheAir(lives, life));
  return pathTo({ id: life.id, room, from: life.at, to, scoots, bow });
}

/** Where its body is, moment by moment, ms from its start. */
export function passes(id: BodyId, legs: readonly Leg[], on: Slot) {
  let begun = 0;
  return rideOf(id, legs).flatMap(({ samples, ms }) => {
    const at = begun;
    begun += ms;
    return samples.map((s) => ({
      after: at + s.t * ms,
      box: bodyBox(id, on.surface, s.x, s.y),
    }));
  });
}
export const sweepOf = (id: BodyId, legs: readonly Leg[], on: Slot): Box[] =>
  passes(id, legs, on).map((p) => grown(p.box, ROOM));

const flies = (life: Life) => life.at.surface.kind === "air";
/** Whether someone else on the move goes where this one would. */
export const inTheWay = (
  lives: readonly Life[],
  life: Life,
  sweep: readonly Box[],
) =>
  lives.some(
    (l) =>
      l !== life &&
      l.going &&
      flies(l) === flies(life) &&
      l.sweep.some((a) => sweep.some((b) => overlap(a, b))),
  );

const backAgain = (out: readonly Leg[]) =>
  [...out].reverse().map((l): Leg => ({ ...l, from: l.to, to: l.from }));

/**
 * Out and back, when every place in sight is taken (docs/den-keepers.md,
 * "Between the fighters"): a walker turns round on the lane's track, behind
 * whoever rests there; the others where nobody is.
 */
export function strollOf(
  asked: Choices,
  room: RoomMap,
  life: Life,
): Leg[] | undefined {
  const { sight, random } = asked,
    walks = life.at.surface.kind === "floor" && ALONG[life.id] !== "fly",
    places = walks ? onTheTrack(life) : freeFor(asked, life, life.at, 15),
    turns = inSight(
      sight,
      places.filter((s) => {
        const far = Math.abs(s.x - life.at.x);
        return far < STROLL && (!walks || far > TURNS_AT);
      }),
    ),
    turn = turns[Math.floor(random() * turns.length)];
  if (!turn || !canGet(asked, life, turn, life.at)) return undefined;
  const out = wayTo(asked, room, life, turn);
  return [...out, ...backAgain(out)];
}
/** Where one may stop; where there is none, where most of it shows. */
function inSight(sight: Sight, places: readonly Slot[]) {
  const clear = places.filter((s) => mayRest(sight, s.box));
  if (clear.length) return clear;
  const most = Math.min(HALF, ...places.map((s) => outOfSight(sight, s.box)));
  return places.filter((s) => outOfSight(sight, s.box) <= most);
}
/** The lane's places, as one walking past them stands. */
const onTheTrack = ({ id, slots }: Life): Slot[] =>
  slots
    .filter((s) => s.surface.kind === "floor")
    .map((s) => ({
      ...s,
      y: TRACK_Y,
      box: bodyBox(id, s.surface, s.x, TRACK_Y),
    }));
