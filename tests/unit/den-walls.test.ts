// Where Inkpurr hangs on a wall (docs/den-keepers.md, "Between the
// fighters"): LEAD, 23 Dec: with a whole wall free, not half behind the
// player's own ear and hand.
import { expect, it } from "vitest";
import { rng } from "../../apps/client/src/lobby-dens/kit";
import {
  choose,
  hiding,
  isSeen,
} from "../../apps/client/src/story/den-keepers/minds/choices";
import { newLife } from "../../apps/client/src/story/den-keepers/minds/life";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import { overlap } from "../../apps/client/src/story/den-keepers/rooms/fits";
import {
  restingView,
  type Slot,
} from "../../apps/client/src/story/den-keepers/rooms/slots";
import { floating, grown } from "../../apps/client/src/story/den-keepers/sight";
import { DENS, live, SIGHTS, STAGES, worldIn } from "./helpers/den-lives";
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

/** It touches a fighter's part with less than this between them, units. */
const TOUCH = 10;
const isBeside = (stage: string, { box }: Slot) =>
  SIGHTS[stage].fighters.some((f) =>
    f.parts.some((part) => overlap(part, grown(box, TOUCH))),
  );
const hangs = (slot: Slot) => restingView(slot) === "wall";

it("with a clear wall free it chooses none at a fighter's side", () => {
  const beside = new Set<string>();
  let chosen = 0;
  for (const den of DENS)
    for (const stage of STAGES) {
      const sight = SIGHTS[stage],
        ink = newLife("gloomshade", ROOMS[den], rng(1)),
        clear = ink.slots.some(
          (s) =>
            hangs(s) &&
            !isBeside(stage, s) &&
            isSeen(sight, ink, s) &&
            hiding(sight, s) === 0,
        );
      if (!clear) continue;
      for (let seed = 1; seed <= 20; seed++) {
        const to = choose({ sight, lives: [], random: rng(seed) }, ink);
        chosen++;
        if (to && hangs(to) && isBeside(stage, to))
          beside.add(`${to.id} in the ${den}, ${stage}`);
      }
    }
  expect(chosen).toBeGreaterThan(1000);
  expect([...beside]).toEqual([]);
});

it("on a wall it is seldom at a fighter's side", () => {
  let onWalls = 0,
    beside = 0;
  // One seed says little: 0.04 to 0.25 of the time by itself.
  for (let seed = 1; seed <= 12; seed++)
    for (const den of DENS)
      for (const stage of ["667x375/1", "852x393/1", "852x393/4"]) {
        const world = worldIn(den, stage, seed);
        live(world, 60, () => {
          const ink = world.places().find((p) => p.id === "gloomshade");
          if (!ink || ink.going || ink.at.surface.kind !== "wall") return;
          onWalls++;
          if (isBeside(stage, ink.at)) beside++;
        });
      }
  expect(onWalls).toBeGreaterThan(5000);
  expect(beside / onWalls).toBeLessThan(0.15);
});

it("on a wall it is well clear of the missions card, names and buttons", () => {
  let onWalls = 0;
  const under = new Set<string>();
  for (const den of DENS)
    for (const stage of STAGES) {
      const sight = SIGHTS[stage],
        cards = floating(sight),
        world = worldIn(den, stage, 2);
      live(world, 60, () => {
        for (const { id, at, going } of world.places()) {
          if (going || !hangs(at)) continue;
          onWalls++;
          if (cards.some((c) => overlap(c, grown(at.shown, sight.berth))))
            under.add(`${id} at ${at.id} in the ${den}, ${stage}`);
        }
      });
    }
  expect(onWalls).toBeGreaterThan(1000);
  expect([...under]).toEqual([]);
});
