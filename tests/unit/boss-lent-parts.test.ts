import { describe, expect, it } from "vitest";
import { isLent, lendPart } from "../../apps/client/src/boss-lent-parts";

const scene = (frame: number) => ({ game: { loop: { frame } } }) as never;

describe("a boss's part an attack draws itself", () => {
  it("is left out whole, in however many pieces its rig paints it", () => {
    const court = scene(5);
    lendPart(court, "snoozaku-trunk");
    for (const image of ["snoozaku-trunk", "snoozaku-trunk~1"])
      expect(isLent(court, image), image).toBe(true);
    for (const image of ["snoozaku-trunkful", "snoozaku-head~1"])
      expect(isLent(court, image), image).toBe(false);
  });
});
