// How the small Keepers make room (docs/den-keepers.md, "Friends come in"):
// a stroll cut short, two on one way, and one that stops on it.
import { describe, expect, it } from "vitest";
import type { Life } from "../../apps/client/src/story/den-keepers/minds/life";
import { inTurnThere } from "../../apps/client/src/story/den-keepers/minds/making-room";
import {
  backFrom,
  isStroll,
} from "../../apps/client/src/story/den-keepers/minds/turning-back";
import { ALONG, UP } from "../../apps/client/src/story/den-keepers/moves/gaits";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import type { Leg } from "../../apps/client/src/story/den-keepers/moves/paths";
import type { Slot } from "../../apps/client/src/story/den-keepers/rooms/slots";
import { live, SIGHTS, worldIn } from "./helpers/den-lives";

const walk = (
  from: readonly [number, number],
  to: readonly [number, number],
): Leg => ({
  way: "walk",
  from,
  to,
  ms: 1000,
});
const STROLL = [
  walk([300, 488], [320, 468]),
  walk([320, 468], [620, 468]),
  walk([620, 468], [320, 468]),
  walk([320, 468], [300, 488]),
];

describe("a stroll is cut short as friends come in", () => {
  it("turns where it is and goes back the way it came", () => {
    const back = backFrom(STROLL, [420, 468])!;
    expect(back.map((l) => [l.from, l.to])).toEqual([
      [
        [420, 468],
        [320, 468],
      ],
      [
        [320, 468],
        [300, 488],
      ],
    ]);
    // A third of the way takes a third of the time.
    expect(back[0].ms).toBeCloseTo(1000 / 3);
  });
  it("lets a trip to another place be, and one that isn't where it was", () => {
    expect(backFrom(STROLL.slice(0, 2), [420, 468])).toBeUndefined();
    expect(backFrom(STROLL, [420, 300])).toBeUndefined();
  });
});

describe("one that has only just set out on a stroll", () => {
  it("turns round a few steps on, not at the far end", () => {
    let called = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const strolls: { id: BodyId; at: number }[] = [];
      live(worldIn("club", "852x393/1", seed * 7919), 60, (now, happened) => {
        for (const h of happened)
          if (h.kind === "go" && !UP[h.id] && ALONG[h.id] !== "fly")
            if (isStroll(h.legs)) strolls.push({ id: h.id, at: now });
      });
      const [first] = strolls;
      if (!first) continue;
      // The same life, but friends come in a quarter of a second after.
      const world = worldIn("club", "852x393/1", seed * 7919),
        comeIn = { at: first.at + 250, sight: SIGHTS["852x393/4"] };
      let waits = 0;
      live(
        world,
        60,
        (now) => {
          if (now >= comeIn.at && world.calledBack().includes(first.id))
            waits = now - comeIn.at;
        },
        0,
        undefined,
        comeIn,
      );
      if (!waits) continue;
      called++;
      expect(waits, `${first.id}, life ${seed}`).toBeLessThan(6000);
    }
    expect(called).toBeGreaterThan(2);
  });
});

describe("they get to their new places one after another", () => {
  const place = (x: number) =>
      ({ id: `lane@${x}`, x, takes: [x - 40, 400, x + 40, 490] }) as Slot,
    one = (x: number) => ({ at: place(x) }) as Life;
  it("each into the place the one before has left", () => {
    const [a, b, c] = [one(300), one(400), one(500)];
    expect(
      inTurnThere(
        new Map([
          [a, place(400)],
          [b, place(500)],
          [c, place(700)],
        ]),
      ),
    ).toBe(true);
  });
  it("but not each into the other's", () => {
    const [a, b] = [one(300), one(500)];
    expect(
      inTurnThere(
        new Map([
          [a, place(500)],
          [b, place(300)],
        ]),
      ),
    ).toBe(false);
  });
});

describe("one that is tapped on its way", () => {
  it("holds up whoever would walk into it, and nobody else", () => {
    // Every pair on the move at once, in a few lives.
    let held = 0,
      pairs = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const world = worldIn("club", "852x393/1", seed * 7919);
      live(
        world,
        120,
        (now) => {
          const going = world.places().filter((p) => p.going);
          for (const { id } of going) {
            const stops = world.heldUp(id, now, 2600);
            expect(stops).not.toContain(id);
            for (const s of stops) expect(going.map((g) => g.id)).toContain(s);
            held += stops.length;
            pairs += going.length - 1;
          }
        },
        0,
        undefined,
        { at: 30_000, sight: SIGHTS["852x393/4"] },
      );
    }
    expect(held).toBeGreaterThan(0);
    expect(held).toBeLessThan(pairs);
  });
});
