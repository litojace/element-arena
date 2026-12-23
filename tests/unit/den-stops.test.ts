// How one that stops on its way holds up those who come after it
// (docs/den-keepers.md, "They answer a tap"); friends coming in while they
// live is each den's own test (helpers/den-suites/friends.ts).
import { describe, expect, it } from "vitest";
import { live, SIGHTS, worldIn } from "./helpers/den-lives";
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

describe("one that is tapped on its way", () => {
  it("holds up whoever would walk into it, and nobody else", () => {
    // Every pair on the move at once, in a few lives.
    let held = 0,
      pairs = 0;
    for (const seed of Array.from({ length: 16 }, (_, i) => i + 1)) {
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
        [{ at: 30_000, sight: SIGHTS["852x393/4"] }],
      );
    }
    expect(held).toBeGreaterThan(0);
    expect(held).toBeLessThan(pairs);
  });
});
