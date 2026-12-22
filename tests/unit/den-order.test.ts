// Who is drawn in front of whom (docs/den-keepers.md, "Who is in front"):
// LEAD, 22 Dec: whoever is in front stands lower on the floor, clearly.
// Every trip of five minutes' lives on every stage, step by step.
import { describe, expect, it } from "vitest";
import {
  AIR_Y,
  depthOf,
} from "../../apps/client/src/story/den-keepers/moves/depth";
import {
  SEEN_TURNING,
  stoodBefore,
  TURNS_CLEAR,
} from "../../apps/client/src/story/den-keepers/minds/ways";
import type { Point } from "../../apps/client/src/story/den-keepers/moves/paths";
import { rideOf } from "../../apps/client/src/story/den-keepers/moves/ride";
import { bodyBox } from "../../apps/client/src/story/den-keepers/rooms/fits";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import { behindFighters } from "../../apps/client/src/story/den-keepers/sight";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import { live, SIGHTS, STAGES, tripOf, worldOn } from "./helpers/den-lives";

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

/** How much of a box others cover, on a grid of 24 by 16. */
function covered([l, t, r, b]: Box, by: readonly Box[]) {
  let under = 0;
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 16; j++) {
      const x = l + ((i + 0.5) * (r - l)) / 24,
        y = t + ((j + 0.5) * (b - t)) / 16;
      if (by.some((o) => x > o[0] && x < o[2] && y > o[1] && y < o[3])) under++;
    }
  return under / (24 * 16);
}
/** Hidden so far, only a hair of it shows. */
const WHOLE = 0.88;

let strolls = 0;
const alone: number[] = [];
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
        // Never gone whole behind those at rest for more than a second: it
        // would read as a pop (LEAD, 22 Dec).
        const resting = world.places().flatMap((p) => {
          const at = p.home ?? (p.going ? undefined : p.at);
          return p.id !== trip.id && at?.surface.kind === "floor"
            ? [at.box]
            : [];
        });
        // Out and back: it is seen as it turns round, not behind a fighter,
        // where it would seem to come out of the wrong side.
        const home = trip.legs[0].from,
          end = trip.legs.at(-1)!.to,
          stroll = home[0] === end[0] && home[1] === end[1];
        if (h.kind === "go" && stroll && !flies) {
          const far = (p: Point) => Math.abs(p[0] - home[0]),
            turn = trip.legs
              .map((l) => l.to)
              .reduce((a, b) => (far(b) > far(a) ? b : a)),
            box = bodyBox(trip.id, place.at.surface, turn[0], turn[1]);
          strolls++;
          expect(
            behindFighters(SIGHTS[stage], box),
            `${trip.id} turns at ${turn[0]}`,
          ).toBeLessThanOrEqual(SEEN_TURNING);
          if (SIGHTS[stage].fighters.length === 1)
            alone.push(stoodBefore(box, resting));
        }
        let gone: number | undefined;
        for (const s of flies ? [] : steps) {
          if (covered(s.box, resting) <= WHOLE) gone = undefined;
          else
            expect(
              s.at - (gone ??= s.at),
              `${trip.id} gone at ${Math.round(s.box[0])}, ms`,
            ).toBeLessThan(1000);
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

it("some took a turn round the room", () => {
  expect(strolls).toBeGreaterThan(0);
  // Nor does it turn behind a sleeper, where the stage has room not to: the
  // snail once took ten seconds over it (22 Dec).
  const hidden = alone.filter((k) => k > TURNS_CLEAR).length;
  expect(alone.length).toBeGreaterThan(20);
  expect(hidden / alone.length).toBeLessThan(0.1);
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
