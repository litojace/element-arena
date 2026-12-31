/** Shot 63: the dread stays clear of the lamps and swells under the eye. */
import { describe, expect, it } from "vitest";
import { LAST_SHOT } from "../../scripts/series/episodes/ep2/film/the-end";
import { theShot } from "../../scripts/series/episodes/ep2/plan/timed";
import {
  dreadUnderEye,
  eyeFallAt,
} from "../../scripts/series/episodes/ep2/sound/library-cues";
import { EPISODE_2 } from "../../scripts/series/episodes/ep2/sound/script";

const freeze = theShot(LAST_SHOT).at,
  cue = dreadUnderEye(freeze),
  of63 = EPISODE_2.sounds.filter(
    ({ at }) => at >= theShot(63).at && at < freeze,
  );

describe("the dread under the eye", () => {
  it("falls as the eye opens, wherever that is", () => {
    const eye = of63.find(({ kind }) => kind === "eye-opens")!;
    expect(Math.abs(eyeFallAt(freeze) - eye.at)).toBeLessThan(0.08);
  });
  it("leaves the lamps that come back alone", () => {
    const lamps = of63.filter(({ kind }) => /^lamp-(tinks|clunks)$/.test(kind));
    expect(lamps.length).toBeGreaterThan(0);
    for (const { at } of lamps) expect(at).toBeLessThan(cue.from);
  });
  it("is gone at the freeze", () => {
    expect(cue.to).toBe(freeze);
  });
});
