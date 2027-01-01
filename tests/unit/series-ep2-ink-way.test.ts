import { describe, expect, it } from "vitest";
import { WAY_TO_THE_BOX } from "../../scripts/series/episodes/ep2/kitchen/ink-trails";
import { CABINETS, SHELF } from "../../scripts/series/episodes/ep2/kitchen-map";
import { CM } from "../../scripts/series/episodes/ep2/kitchen/surfaces";

describe("episode 2's ink from the wall to the box", () => {
  const { shelf, cupboards, floor } = WAY_TO_THE_BOX;

  it("lies over the cupboards' whole top, from the wall past its edge", () => {
    expect(shelf[0][1]).toBeLessThanOrEqual(0);
    expect(shelf.at(-1)![1]).toBeGreaterThanOrEqual(
      (CABINETS.deep + SHELF.over) * CM,
    );
  });

  it("goes on in the next flat where it left the last", () => {
    for (const [from, to] of [
      [shelf, cupboards],
      [cupboards, floor],
    ]) {
      const [[leaves, , wide], [comes, , half]] = [from.at(-1)!, to[0]];
      expect(Math.abs(leaves - comes)).toBeLessThan(Math.max(wide, half) / 2);
    }
  });
});
