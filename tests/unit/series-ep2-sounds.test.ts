/** Every sound episode 2's plan names is made of something. */
import { expect, it } from "vitest";

it("builds episode 2's sound script: made-of.ts knows every sound the plan names", async () => {
  // (script.ts throws, with the sound's name, when made-of.ts lacks one.)
  const { EPISODE_2 } =
    await import("../../scripts/series/episodes/ep2/sound/script");
  expect(EPISODE_2.sounds.length).toBeGreaterThan(0);
});
