/** Every sound episode 2's plan names is made of something. */
import { describe, expect, it } from "vitest";
import { SOUNDS } from "../../scripts/series/episodes/ep2/plan/sounds";
import { MADE_OF } from "../../scripts/series/episodes/ep2/sound/made-of";

describe("the sounds of episode 2's plan", () => {
  it("are all known to made-of.ts", () => {
    const unknown = Object.entries(SOUNDS).flatMap(([shot, sounds]) =>
      sounds
        .filter(([what]) => !MADE_OF[what])
        .map(([what]) => `shot ${shot}: ${what}`),
    );
    expect(unknown).toEqual([]);
  });
});
