// What passes between the small Keepers (docs/den-keepers.md, "A mind of
// their own"): the Twins, two minds of their own, and the snail and the ram.
// What each does in each den: ./helpers/den-suites/doings.ts.
import { expect, it } from "vitest";
import { rng } from "../../apps/client/src/lobby-dens/kit";
import {
  newBond,
  passes,
} from "../../apps/client/src/story/den-keepers/minds/twins";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import { actsIn, live, STAGES, tripOf, worldOn } from "./helpers/den-lives";
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

// Over all of them: on one stage chance can make them even.
it("Fizz is the one who is off more often", () => {
  const trips = { fizz: 0, crackle: 0 };
  for (const stage of STAGES)
    live(worldOn(stage, 8), 300, (_, happened) => {
      for (const h of happened) {
        const id = tripOf(h)?.id;
        if (id === "fizz" || id === "crackle") trips[id]++;
      }
    });
  expect(trips.fizz).toBeGreaterThan(trips.crackle * 1.1);
});

it("the Twins are side by side about half the time, and off alone the rest", () => {
  let near = 0,
    all = 0;
  for (const stage of STAGES) {
    const world = worldOn(stage, 8),
      at = (id: BodyId) => world.places().find((p) => p.id === id)!.at;
    live(world, 300, () => {
      const a = at("fizz"),
        b = at("crackle");
      all++;
      if (Math.hypot(a.x - b.x, a.y - b.y) < 230) near++;
    });
  }
  expect(near / all).toBeGreaterThan(0.3);
  expect(near / all).toBeLessThan(0.8);
});

it("a snort sends the snail into its shell", () => {
  let snorts = 0,
    hid = 0;
  for (const stage of STAGES)
    live(worldOn(stage, 2), 300, (_, happened) => {
      for (const { does } of happened.flatMap(actsIn)) {
        if (does === "snorts") snorts++;
        if (does === "hides") hid++;
      }
    });
  expect(snorts).toBeGreaterThan(hid);
  expect(hid).toBeGreaterThan(3);
});

it("a twin that is called comes or won't, and a quarrel is made up", () => {
  const random = rng(4),
    bond = newBond(0, random),
    seen = new Set<string>();
  let cross = false;
  for (let i = 0; i < 200; i++) {
    const { cues, goes } = passes(bond, i % 2 === 0, i * 1000, random);
    expect(cues[0].who).toBe("fizz");
    for (const c of cues) seen.add(c.does);
    if (goes) seen.add(`${goes.who} goes ${goes.to}`);
    // What follows a quarrel is a sorry.
    if (cross) expect(bond.cross).toBe(false);
    cross = bond.cross;
  }
  for (const what of [
    "nods",
    "refuses",
    "snaps",
    "crackle goes near",
    "crackle goes far",
    "fizz goes near",
  ])
    expect(seen).toContain(what);
});
