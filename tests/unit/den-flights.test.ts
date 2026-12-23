// The fliers go round every head, not over it (docs/den-keepers.md, "Between
// the fighters"): LEAD, 23 Dec, and the Cabin's film: the lantern crossed the
// player's crown so slowly that it seemed to sit there for three seconds.
import { describe, expect, it } from "vitest";
import { flightTo } from "../../apps/client/src/story/den-keepers/minds/flights";
import type { Life } from "../../apps/client/src/story/den-keepers/minds/life";
import { strollOf } from "../../apps/client/src/story/den-keepers/minds/ways";
import { ALONG } from "../../apps/client/src/story/den-keepers/moves/gaits";
import { arc } from "../../apps/client/src/story/den-keepers/moves/ride";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import { bodyBox } from "../../apps/client/src/story/den-keepers/rooms/fits";
import {
  slotsOf,
  type Slot,
} from "../../apps/client/src/story/den-keepers/rooms/slots";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import type { Sight } from "../../apps/client/src/story/den-keepers/sight";
import {
  flies,
  type BodyId,
} from "../../apps/client/src/story/den-keepers/who";
import { looksWorn } from "../../apps/client/src/story/den-keepers/worn";
import { DENS, live, SIGHTS, tripOf, worldIn } from "./helpers/den-lives";
import { covered } from "./helpers/den-suites/unseen";
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

const FLIER = "crackle";
const inTheAir = slotsOf(FLIER, ROOMS.dojo, true).filter(
  (s) => s.surface.kind === "air",
);
/** Two places level with each other, far apart. */
const [from, to] = inTheAir
  .flatMap((a) => inTheAir.map((b) => [a, b] as const))
  .filter(([a, b]) => a.y === b.y && b.x - a.x > 250)[0];
/** One fighter between them, whose head is at `top`. */
const between = (top: number): Sight => {
  const x = (from.x + to.x) / 2,
    body: Box = [x - 60, top, x + 60, 720];
  return {
    view: [0, -400, 1600, 720],
    fighters: [{ x, parts: [body] }],
    controls: [],
    signs: [],
    berth: 5,
  };
};
/** Whether it is ever on a head on its way. */
const crosses = (sight: Sight, id: BodyId, a: Slot, b: Slot, bow?: number) =>
  arc([a.x, a.y], [b.x, b.y], 6, bow).some(({ at: [x, y] }) =>
    looksWorn(sight, bodyBox(id, a.surface, x, y)),
  );

it("a body between two places in the air is flown round, not behind", () => {
  // Low under the head, its way straight across is behind the body.
  const sight = between(from.y - 100),
    hidden = (bow?: number) =>
      Math.max(
        ...arc([from.x, from.y], [to.x, to.y], 6, bow).map(({ at: [x, y] }) =>
          covered(bodyBox(FLIER, from.surface, x, y), [], sight),
        ),
      );
  expect(hidden(0)).toBeGreaterThan(MOSTLY);
  const bow = flightTo(sight, to, from);
  expect(bow).toBeDefined();
  expect(hidden(bow)).toBeLessThan(MOSTLY);
});

describe("a head between two places in the air", () => {
  it("is flown round", () => {
    const sight = between(from.y - 10);
    expect(crosses(sight, FLIER, from, to, 0)).toBe(true);
    const bow = flightTo(sight, to, from);
    expect(bow).toBeDefined();
    expect(crosses(sight, FLIER, from, to, bow)).toBe(false);
  });
  it("is crossed only by one with no other way out", () => {
    // Controls over and under it leave one way: across the head.
    const head = between(from.y - 10),
      { x } = head.fighters[0],
      over: Box = [x - 60, -400, x + 60, from.box[1] - 30],
      under: Box = [x - 60, from.box[3] + 30, x + 60, 720],
      sight = { ...head, controls: [over, under] };
    expect(flightTo(sight, to, from)).toBeUndefined();
    expect(flightTo(sight, to, from, [], true)).toBeDefined();
  });
});

/** More of a flier behind a fighter than this, and it is as good as gone. */
const MOSTLY = 0.75;

it("in every den nearly every flight is clear of every fighter", () => {
  let flights = 0,
    over = 0,
    behind = 0;
  for (const den of DENS)
    for (const stage of ["667x375/1", "844x390/2", "852x393/4", "1440x900/3"])
      live(worldIn(den, stage), 120, (_, happened) => {
        for (const h of happened) {
          const trip = tripOf(h);
          if (!trip || ALONG[trip.id] !== "fly") continue;
          flights++;
          const surface = ROOMS[den].surfaces.find((s) => s.kind === "air")!;
          const along = trip.legs.flatMap(({ from: a, to: b, bow }) =>
            arc(a, b, 12, bow).map(({ at: [x, y] }) =>
              bodyBox(trip.id, surface, x, y),
            ),
          );
          if (along.some((box) => looksWorn(SIGHTS[stage], box))) over++;
          if (along.some((box) => covered(box, [], SIGHTS[stage]) > MOSTLY))
            behind++;
        }
      });
  expect(flights).toBeGreaterThan(200);
  // One boxed in by heads may cross one: a few in a hundred at most.
  expect(over / flights).toBeLessThan(0.05);
  expect(behind / flights).toBeLessThan(0.005);
});

it("a turn in the air is to any place it can get to, whatever the dice say", () => {
  for (const stage of ["844x390/2", "852x393/2", "844x390/3"]) {
    const sight = SIGHTS[stage],
      turns = slotsOf(FLIER, ROOMS.tree, true).filter(
        (s) => s.surface.kind === "air",
      );
    for (const at of turns.filter((_, i) => i % 9 === 0)) {
      const life = {
          id: FLIER,
          at,
          going: false,
          slots: turns,
          turns,
          everywhere: turns,
        } as unknown as Life,
        goes = [0, 0.2, 0.4, 0.6, 0.8, 0.99].map(
          (dice) =>
            strollOf(
              { sight, lives: [life], random: () => dice },
              ROOMS.tree,
              life,
              () => false,
            ) !== undefined,
        );
      expect(new Set(goes).size, `${stage} from ${at.id}`).toBe(1);
    }
  }
});
