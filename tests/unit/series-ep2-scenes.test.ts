import { describe, expect, it } from "vitest";
import { scenes } from "../../scripts/series/episodes/ep2/plan/scenes";
import { timedShots } from "../../scripts/series/episodes/ep2/plan/timed";

describe("episode 2's scenes", () => {
  it("hold every shot once, in the film's order", () => {
    expect(scenes().flatMap((it) => it.shots)).toEqual(timedShots());
  });
  it("are each short enough to finish and see in one go", () => {
    for (const { number, lasts } of scenes())
      expect(lasts, `scene ${number}`).toBeLessThan(21);
  });
});
