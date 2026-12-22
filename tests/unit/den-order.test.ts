// Who is drawn in front of whom (docs/den-keepers.md, "Who is in front"):
// LEAD, 22 Dec: whoever is in front stands lower on the floor, clearly.
// Every trip of five minutes' lives on every stage, step by step.
import { describe, expect, it } from "vitest";
import {
  AIR_Y,
  depthOf,
} from "../../apps/client/src/story/den-keepers/moves/depth";
import { rideOf } from "../../apps/client/src/story/den-keepers/moves/ride";
import { bodyBox } from "../../apps/client/src/story/den-keepers/rooms/fits";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import { live, STAGES, tripOf, worldOn } from "./helpers/den-lives";

/** How far one picture reaches into another, across. */
const across = (a: Box, b: Box) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
/** Pictures that only touch at a hair need no order. */
const HAIR = 14;
/** The least between two pairs of feet where one passes another, units. */
const CLEAR = 9;

interface Seen {
  id: BodyId;
  from: number;
  steps: { at: number; y: number; z: number; box: Box; flies: boolean }[];
}

describe.each(STAGES)("on the stage %s", (stage) => {
  it("draws whoever stands lower in front, and never two at one depth", () => {
    const world = worldOn(stage, 11);
    let crossings = 0;
    const under: Seen[] = [];
    live(world, 300, (now, happened) => {
      for (const h of happened) {
        const trip = tripOf(h);
        if (!trip) continue;
        const place = world.places().find((p) => p.id === trip.id)!,
          flies = trip.legs[0].way === "fly";
        let begun = now;
        const steps = rideOf(trip.id, trip.legs).flatMap((stretch) => {
          const z = depthOf(stretch),
            at = begun;
          begun += stretch.ms;
          return stretch.samples.map((s) => ({
            at: at + s.t * stretch.ms,
            y: s.y,
            z,
            flies,
            box: bodyBox(trip.id, place.at.surface, s.x, s.y),
          }));
        });
        // Those at rest on the floor, the tub at home among them.
        for (const p of world.places()) {
          const rests = p.home ?? (p.going ? undefined : p.at);
          if (p.id === trip.id || rests?.surface.kind !== "floor") continue;
          for (const s of steps) {
            if (across(s.box, rests.box) < HAIR || flies) continue;
            crossings++;
            const what = `${trip.id} past ${p.id} at ${Math.round(s.box[0])}`;
            expect(s.z, what).toBeLessThan(Math.round(rests.y));
            expect(rests.y - s.y, what).toBeGreaterThanOrEqual(CLEAR);
          }
        }
        // Another on its way: they never go through each other.
        for (const other of under)
          for (const s of steps)
            for (const o of other.steps)
              if (
                o.flies === s.flies &&
                Math.abs(o.at - s.at) < 120 &&
                other.id !== trip.id
              )
                expect(
                  Math.min(
                    across(s.box, o.box),
                    Math.min(s.box[3], o.box[3]) - Math.max(s.box[1], o.box[1]),
                  ),
                  `${trip.id} through ${other.id}`,
                ).toBeLessThan(HAIR);
        under.push({ id: trip.id, from: now, steps });
        while (under[0].steps.at(-1)!.at < now) under.shift();
      }
    });
    expect(crossings).toBeGreaterThan(0);
  });
});

it("a flier is between those who walk and those who rest", () => {
  const z = (way: "fly" | "walk", y: number) =>
    depthOf({
      way,
      samples: [{ t: 0, x: 0, y, heading: 0, gone: 0 }],
    });
  expect(z("fly", 300)).toBe(AIR_Y);
  expect(z("walk", 465)).toBeLessThan(AIR_Y);
  expect(AIR_Y).toBeLessThan(488);
});
