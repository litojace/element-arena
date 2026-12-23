// The small Keepers' lives replayed on every stage the Lobby has shown, one
// to four fighters at five sizes (../fixtures/den-sights.json, measured in
// the page): for den-minds, den-doings and den-order tests.
import { DEN_KEEPER_IDS } from "../../../packages/shared/src/den-keepers";
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import type { Pace } from "../../../apps/client/src/story/den-keepers/minds/paces";
import {
  createWorld,
  type Happening,
  type World,
} from "../../../apps/client/src/story/den-keepers/minds/world";
import type { Leg } from "../../../apps/client/src/story/den-keepers/moves/paths";
import {
  CLEAR_OF_ENDS,
  rideMs,
  rideOf,
} from "../../../apps/client/src/story/den-keepers/moves/ride";
import { ROOMS } from "../../../apps/client/src/story/den-keepers/rooms";
import type { Sight } from "../../../apps/client/src/story/den-keepers/sight";
import {
  bodiesOf,
  type BodyId,
} from "../../../apps/client/src/story/den-keepers/who";
import MEASURED from "../fixtures/den-sights.json";

export const BODY_IDS = DEN_KEEPER_IDS.flatMap(bodiesOf);
export const SIGHTS = MEASURED as unknown as Record<string, Sight>;
export const STAGES = Object.keys(SIGHTS);
export type Den = keyof typeof ROOMS;
export const DENS = Object.keys(ROOMS) as Den[];

/** What someone sets out on: a trip, or a call on a friend and back. */
export const tripOf = (h: Happening) =>
  h.kind === "go"
    ? { id: h.id, legs: h.legs }
    : h.kind === "meet" && h.call
      ? { id: h.call.id, legs: [h.call.there, h.call.back] }
      : undefined;

/** Who does what in it, now. */
export const actsIn = (h: Happening): { id: BodyId; does: string }[] =>
  h.kind === "act"
    ? [{ id: h.id, does: h.does }]
    : h.kind === "meet"
      ? [
          { id: h.first, does: h.does[0] },
          { id: h.second, does: h.does[1] },
          // Whoever is called on answers when its caller is there.
        ].filter(({ id }) => !h.call || id === h.call.id)
      : [];

/** Where one is, so long into its trip; undefined: turning, or at an end. */
function whereOn(id: BodyId, legs: readonly Leg[], ms: number) {
  let begun = 0;
  for (const s of rideOf(id, legs)) {
    const t = (ms - begun) / s.ms;
    begun += s.ms;
    if (t > 1) continue;
    const at = s.samples.find((p) => p.t >= t);
    if (!at || Math.min(at.gone, s.length - at.gone) < CLEAR_OF_ENDS)
      return undefined;
    return [at.x, at.y] as const;
  }
  return undefined;
}

/** Live `seconds` in steps of a quarter, a trip taking as long as its legs. */
export function live(
  world: World,
  seconds: number,
  each: (now: number, happened: Happening[]) => void = () => {},
  from = 0,
  /** How long a trip takes. */
  tripMs = rideMs,
  /** Friends come in then: the stage shows this, and strollers turn back. */
  comeIn?: { at: number; sight: Sight },
) {
  let ends: { id: BodyId; at: number; left: number; legs: readonly Leg[] }[] =
    [];
  const callBack = (id: BodyId, now: number) => {
    const on = ends.find((e) => e.id === id),
      at = on && whereOn(id, on.legs, now - on.left),
      back = at && world.turnsBack(id, at, now),
      trip = back && tripOf(back);
    if (!trip) return;
    ends = ends.filter((e) => e !== on);
    ends.push({ ...trip, left: now, at: now + tripMs(id, trip.legs) });
  };
  for (let now = from; now < from + seconds * 1000; now += 250) {
    const happened: Happening[] = [];
    if (now === comeIn?.at) world.sees(comeIn.sight, now);
    for (const id of world.calledBack()) callBack(id, now);
    for (const e of ends.filter((e) => e.at <= now)) {
      ends.splice(ends.indexOf(e), 1);
      const does = world.arrived(e.id, now);
      if (does) happened.push(does);
    }
    for (const h of world.next(now)) {
      happened.push(h);
      const trip = tripOf(h);
      if (trip)
        ends.push({
          ...trip,
          left: now,
          at: now + tripMs(trip.id, trip.legs),
        });
    }
    each(now, happened);
  }
}
/** The eight in a den, on one of the stages. */
export const worldIn = (den: Den, stage: string, seed = 7, pace?: Pace) =>
  createWorld({
    room: ROOMS[den],
    ids: BODY_IDS,
    sight: SIGHTS[stage],
    random: rng(seed),
    now: 0,
    pace,
  });
/** The den every player has. */
export const CLUB = ROOMS.club;
export const worldOn = (stage: string, seed?: number, pace?: Pace) =>
  worldIn("club", stage, seed, pace);
