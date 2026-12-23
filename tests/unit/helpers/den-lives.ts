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

export interface StageChange {
  at: number;
  sight: Sight;
}
/** Live `seconds` in steps of a quarter, a trip taking as long as its legs. */
export function live(
  world: World,
  seconds: number,
  each: (now: number, happened: Happening[]) => void = () => {},
  from = 0,
  /** How long a trip takes. */
  tripMs = rideMs,
  /** Friends come in, or go: the stage shows that then. */
  changes: readonly StageChange[] = [],
) {
  let ends: { id: BodyId; at: number }[] = [];
  for (let now = from; now < from + seconds * 1000; now += 250) {
    const happened: Happening[] = [];
    const change = changes.find((c) => c.at === now);
    // Whoever is elsewhere all at once isn't on its way any longer.
    const moved = change ? world.changes(change.sight, now) : [];
    ends = ends.filter((e) => !moved.some((m) => m.id === e.id));
    for (const e of ends.filter((e) => e.at <= now)) {
      ends.splice(ends.indexOf(e), 1);
      const does = world.arrived(e.id, now);
      if (does) happened.push(does);
    }
    for (const h of world.next(now)) {
      happened.push(h);
      const trip = tripOf(h);
      if (trip)
        ends.push({ id: trip.id, at: now + tripMs(trip.id, trip.legs) });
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
