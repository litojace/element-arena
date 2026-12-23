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
import { rideOf } from "../../apps/client/src/story/den-keepers/moves/ride";
import { boxOf } from "../../apps/client/src/story/den-keepers/rooms/fits";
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

/** Whether a body in this box is at (x, y): it is round, without corners. */
const isAt = ([l, t, r, b]: Box, x: number, y: number) =>
  Math.abs((2 * x - l - r) / (r - l)) ** 3 +
    Math.abs((2 * y - t - b) / (b - t)) ** 3 <
  1;
/** How much of a body others cover, on a grid of 24 by 16. */
function covered(box: Box, by: readonly Box[]) {
  const [l, t, r, b] = box;
  let under = 0,
    all = 0;
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 16; j++) {
      const x = l + ((i + 0.5) * (r - l)) / 24,
        y = t + ((j + 0.5) * (b - t)) / 16;
      if (!isAt(box, x, y)) continue;
      all++;
      if (by.some((o) => isAt(o, x, y))) under++;
    }
  return under / all;
}
/** Hidden so far, only a hair of it shows. */
const WHOLE = 0.88;
/**
 * For so long at most: past one as large, at a walk. The Clubhouse's walks in
 * the clips the owner approved (22 Dec), with bodies as large as they are drawn.
 */
const WHOLE_MS = 1700;

let strolls = 0,
  crossings = 0;
const alone: number[] = [];
describe.each(STAGES)("on the stage %s", (stage) => {
  it("draws whoever stands lower in front, and never two at one depth", () => {
    const world = worldOn(stage, 11);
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
            box: boxOf(trip.id, stretch.way === "seep", s.x, s.y),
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
            // Along the front floor it is the nearer of the two.
            const front = s.y > rests.y;
            expect(Math.sign(s.z - Math.round(rests.y)), what).toBe(
              front ? 1 : -1,
            );
            expect(Math.abs(rests.y - s.y), what).toBeGreaterThanOrEqual(CLEAR);
          }
        }
        // Never gone whole behind those at rest for longer than it takes to
        // pass one: it would read as a pop (LEAD, 22 Dec).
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
          // The way back is the way out again.
          const { way, to: turn } = trip.legs[trip.legs.length / 2 - 1],
            box = boxOf(trip.id, way === "seep", turn[0], turn[1]);
          strolls++;
          expect(
            behindFighters(SIGHTS[stage], box),
            `${trip.id} turns at ${turn[0]}`,
          ).toBeLessThanOrEqual(SEEN_TURNING);
          // On a 4:3 screen, alone, three stand side by side with no gap.
          if (SIGHTS[stage].fighters.length === 1 && !stage.startsWith("1024"))
            alone.push(stoodBefore(box, resting));
        }
        let gone: number | undefined;
        for (const s of flies ? [] : steps) {
          if (covered(s.box, resting) <= WHOLE) gone = undefined;
          else
            expect(
              s.at - (gone ??= s.at),
              `${trip.id} gone at ${Math.round(s.box[0])}, ms`,
            ).toBeLessThan(WHOLE_MS);
        }
        // Another on its way: they never go through each other.
        for (const other of under.filter((o) => o.steps.at(-1)!.at > now))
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
  });
});

it("some took a turn round the room", () => {
  expect(strolls).toBeGreaterThan(0);
  expect(crossings).toBeGreaterThan(STAGES.length);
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
