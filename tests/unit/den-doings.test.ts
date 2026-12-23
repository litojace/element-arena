// What the small Keepers do where they are (docs/den-keepers.md, "Never
// still for long"): the owner, 22 Dec, on a lantern that hung still: "sao ko
// cử động gì hết"; and the Twins, two minds of their own.
import { describe, expect, it } from "vitest";
import { rng } from "../../apps/client/src/lobby-dens/kit";
import {
  lasts,
  momentsOf,
} from "../../apps/client/src/story/den-keepers/habits";
import {
  newBond,
  passes,
} from "../../apps/client/src/story/den-keepers/minds/twins";
import type { Happening } from "../../apps/client/src/story/den-keepers/minds/world";
import { rideMs } from "../../apps/client/src/story/den-keepers/moves/ride";
import { restingView } from "../../apps/client/src/story/den-keepers/rooms/slots";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import { BODY_IDS, live, STAGES, tripOf, worldOn } from "./helpers/den-lives";

/** The longest one goes with nothing new, seconds; asleep, it breathes. */
const STILL = (id: BodyId) => (id === "somnara" ? 17 : 8);
const actsIn = (h: Happening): { id: BodyId; does: string }[] =>
  h.kind === "act"
    ? [{ id: h.id, does: h.does }]
    : h.kind === "meet"
      ? [
          { id: h.first, does: h.does[0] },
          { id: h.second, does: h.does[1] },
          // Whoever is called on answers when its caller is there.
        ].filter(({ id }) => !h.call || id === h.call.id)
      : [];

describe.each(STAGES)("on the stage %s", (stage) => {
  it("nobody goes long without doing something new, nor the same twice running", () => {
    const world = worldOn(stage, 5);
    const until = new Map<BodyId, number>(BODY_IDS.map((id) => [id, 0])),
      before = new Map<BodyId, string>(),
      did = new Map<BodyId, Set<string>>(BODY_IDS.map((id) => [id, new Set()]));
    const again = new Map<BodyId, number>();
    let all = 0;
    live(world, 300, (now, happened) => {
      const views = new Map(
        world.places().map((p) => [p.id, restingView(p.at, p.home?.id)]),
      );
      const lately = (id: BodyId, ms: number, what: string) => {
        const still = (now - until.get(id)!) / 1000;
        expect(still, `${id} until ${what} at ${now}`).toBeLessThanOrEqual(
          STILL(id),
        );
        until.set(id, Math.max(until.get(id)!, now + ms));
      };
      for (const h of happened) {
        const trip = tripOf(h);
        if (trip) lately(trip.id, rideMs(trip.id, trip.legs), "a trip");
        for (const { id, does } of actsIn(h)) {
          const act = momentsOf(id, views.get(id)!).acts[does];
          expect(act, `${id} ${does} as ${views.get(id)}`).toBeDefined();
          // A caller's is part of its visit.
          if (h.kind === "act" || !h.call) lately(id, lasts(act), does);
          all++;
          if (before.get(id) === does) again.set(id, (again.get(id) ?? 0) + 1);
          before.set(id, does);
          did.get(id)!.add(does);
        }
      }
    });
    for (const id of BODY_IDS)
      expect(
        did.get(id)!.size,
        `${id} does ${[...did.get(id)!]}`,
      ).toBeGreaterThan(id === "somnara" ? 1 : 2);
    const repeats = [...again.values()].reduce((a, b) => a + b, 0);
    expect(repeats / all).toBeLessThan(0.12);
  });

  it("the Twins never set out as one", () => {
    const set = { fizz: [] as number[], crackle: [] as number[] };
    live(worldOn(stage, 8), 600, (now, happened) => {
      for (const h of happened) {
        const id = tripOf(h)?.id;
        if (id === "fizz" || id === "crackle") set[id].push(now);
      }
    });
    expect(set.crackle.length).toBeGreaterThan(2);
    for (const t of set.fizz) expect(set.crackle).not.toContain(t);
  });
});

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
