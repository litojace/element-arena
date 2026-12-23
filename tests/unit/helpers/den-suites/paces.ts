// Low graphics and Reduce motion have less go on at once in the den, never
// nothing (docs/den-keepers.md, "Low graphics and Reduce motion"): the
// owner, 22 Dec: what a player earned never disappears.
import { describe, expect, it } from "vitest";
import {
  lasts,
  momentsOf,
} from "../../../../apps/client/src/story/den-keepers/habits";
import {
  PACES,
  type Pace,
} from "../../../../apps/client/src/story/den-keepers/minds/paces";
import { rideMs } from "../../../../apps/client/src/story/den-keepers/moves/ride";
import { restingView } from "../../../../apps/client/src/story/den-keepers/rooms/slots";
import type { BodyId } from "../../../../apps/client/src/story/den-keepers/who";
import { live, STAGES, tripOf, worldIn, type Den } from "../den-lives";

const MINUTES = 5;
/** Calm, a trip is a fade out and one in (puppet.ts). */
const tripMs = (pace: Pace) => (pace === "calm" ? () => 850 : rideMs);

/** How many did something at once, at most, and what each did. */
function lived(den: Den, stage: string, pace: Pace) {
  const world = worldIn(den, stage, 11, pace),
    until = new Map<BodyId, number>(),
    did = new Map<BodyId, number>();
  let most = 0;
  live(
    world,
    MINUTES * 60,
    (now, happened) => {
      for (const h of happened) {
        const trip = tripOf(h);
        if (trip) until.set(trip.id, now + tripMs(pace)(trip.id, trip.legs));
        if (h.kind === "act") {
          const { at, home } = world.places().find((p) => p.id === h.id)!,
            act = momentsOf(h.id, restingView(at, home?.id)).acts[h.does];
          until.set(h.id, now + lasts(act));
        }
        for (const id of h.kind === "meet" ? [h.first, h.second] : [h.id])
          did.set(id, (did.get(id) ?? 0) + 1);
      }
      most = Math.max(most, [...until.values()].filter((t) => t > now).length);
    },
    0,
    tripMs(pace),
  );
  return { most, did, there: world.places().map((p) => p.id) };
}

export function livesAtEveryPace(den: Den) {
  describe.each(STAGES)("on the stage %s", (stage) => {
    it.each(["light", "calm"] as const)(
      "%s: fewer at once, and every one of them still lives",
      (pace) => {
        const { most, did, there } = lived(den, stage, pace);
        expect(most).toBeLessThanOrEqual(PACES[pace].acts);
        // At least once a minute or so, each of them.
        for (const id of there)
          expect(did.get(id) ?? 0, id).toBeGreaterThanOrEqual(MINUTES - 1);
      },
    );
  });
}
