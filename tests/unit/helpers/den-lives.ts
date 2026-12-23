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
import { rideMs } from "../../../apps/client/src/story/den-keepers/moves/ride";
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
const DEN = (process.env.DEN ?? "club") as keyof typeof ROOMS;
export const room = ROOMS[DEN];
/**
 * Where two fighters with wide heads leave clear floor for two or three of the
 * four who can only be on the floor: how much of the last is behind them.
 */
const CROWDED: Partial<Record<keyof typeof ROOMS, Record<string, number>>> = {
  cabin: { "667x375/2": 0.95 },
  locker: { "667x375/2": 0.81 },
  space: { "667x375/2": 0.85 },
  tree: { "667x375/2": 0.78 },
};
/** The most of one at rest that a party's fighters may hide on this stage. */
/** On a 4:3 screen that is so in every den. */
export const mostHidden = (stage: string) =>
  CROWDED[DEN]?.[stage] ?? (stage === "1024x768/2" ? 0.92 : 0.67);

/** What someone sets out on: a trip, or a call on a friend and back. */
export const tripOf = (h: Happening) =>
  h.kind === "go"
    ? { id: h.id, legs: h.legs }
    : h.kind === "meet" && h.call
      ? { id: h.call.id, legs: [h.call.there, h.call.back] }
      : undefined;

/** Live `seconds` in steps of a quarter, a trip taking as long as its legs. */
export function live(
  world: World,
  seconds: number,
  each: (now: number, happened: Happening[]) => void = () => {},
  from = 0,
  /** How long a trip takes. */
  tripMs = rideMs,
) {
  const ends: { id: BodyId; at: number }[] = [];
  for (let now = from; now < from + seconds * 1000; now += 250) {
    const happened: Happening[] = [];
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
          id: trip.id,
          at: now + tripMs(trip.id, trip.legs),
        });
    }
    each(now, happened);
  }
}
export const worldOn = (stage: string, seed = 7, pace?: Pace) =>
  createWorld({
    room,
    ids: BODY_IDS,
    sight: SIGHTS[stage],
    random: rng(seed),
    now: 0,
    pace,
  });
