// How the small Keepers make room (docs/den-keepers.md, "Friends come in"):
// a stroll cut short, two on one way, and one that stops on it.
import { describe, expect, it } from "vitest";
import { backFrom } from "../../apps/client/src/story/den-keepers/minds/turning-back";
import type { Leg } from "../../apps/client/src/story/den-keepers/moves/paths";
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
