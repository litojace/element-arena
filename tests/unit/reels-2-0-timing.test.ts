import { describe, expect, it } from "vitest";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { REELS } from "../../scripts/instagram/reels-2-0/reels";
import {
  END,
  FADE_FRAMES,
  cutsOf,
  framesOf,
} from "../../scripts/instagram/reels-2-0/timing";

describe.each(Object.entries(REELS))("Reel %s", (name, reel) => {
  const cuts = cutsOf(name, reel);

  it("runs 10 to 18 seconds and ends on its end card", () => {
    const seconds = framesOf(cuts) / FPS;
    expect(seconds).toBeGreaterThanOrEqual(10);
    expect(seconds).toBeLessThanOrEqual(18);
    expect(cuts.at(-1)!.film).toBe(END);
  });

  it("joins its shots with no gap, overlapping only by a crossfade", () => {
    expect(cuts[0]).toMatchObject({ start: 0, fade: 0 });
    cuts.slice(1).forEach((cut, i) => {
      expect(cut.start + cut.fade).toBe(cuts[i].start + cuts[i].frames);
      expect([0, FADE_FRAMES]).toContain(cut.fade);
    });
  });

  it("writes each line over shots it has", () => {
    for (const { on } of reel.lines) {
      expect(on[0]).toBeLessThanOrEqual(on[1]);
      expect(on[1]).toBeLessThan(reel.shots.length);
    }
  });
});
