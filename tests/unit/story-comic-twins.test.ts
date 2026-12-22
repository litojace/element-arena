// The Storm Twins and their ribbon in chapter 7's comics
// (apps/client/src/story/comic/cast/storm-twins-rig.ts, storm-ribbon-rig.ts).
import { describe, expect, it } from "vitest";
import {
  ribbonLine,
  strandAt,
} from "../../apps/client/src/story/comic/cast/storm-ribbon-rig";
import { TWIN_MOODS } from "../../apps/client/src/story/comic/cast/storm-twins-rig";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const FRAME = 1 / 60;
/** 12 s of frames. */
const frames = Array.from({ length: 720 }, (_, i) => i * FRAME);

describe("the Storm Twins' ribbon in a comic", () => {
  it("is held at both ends and hangs in the middle only when slack", () => {
    for (const time of [0, 0.7, 3.1]) {
      for (const slack of [0, 1]) {
        const line = ribbonLine(slack, time);
        expect(line[0].y).toBeCloseTo(0);
        expect(line.at(-1)!.y).toBeCloseTo(0);
        expect(line[0].x).toBe(-line.at(-1)!.x);
      }
      const middle = (slack: number) => ribbonLine(slack, time)[16].y;
      expect(Math.abs(middle(0))).toBeLessThan(2);
      expect(middle(1)).toBeGreaterThan(40);
    }
  });

  // Effects fade in and out, never blink (CLAUDE.md).
  it("parts and knits its strands without a jump from one frame to the next", () => {
    for (let strand = 0; strand < 7; strand++) {
      const whole = frames.map((time) => strandAt(strand, time));
      for (let i = 1; i < whole.length; i++)
        expect(
          Math.abs(whole[i] - whole[i - 1]),
          `strand ${strand} at ${frames[i].toFixed(2)} s`,
        ).toBeLessThan(0.08);
      expect(Math.min(...whole)).toBeLessThan(0.01);
      expect(Math.max(...whole)).toBeGreaterThan(0.99);
    }
  });
});

describe("the Storm Twins in a comic", () => {
  it("each has a different face for every mood", () => {
    for (const faces of Object.values(TWIN_MOODS)) {
      const seen = Object.values(faces).map((face) => JSON.stringify(face));
      expect(new Set(seen).size).toBe(seen.length);
    }
  });

  // Fizz's end of the ribbon is gold and drawn on the left.
  it("Fizz is on the left of Crackle wherever both are in a panel", () => {
    let together = 0;
    for (const comic of COMICS)
      for (const page of comic.pages)
        page.panels.forEach((panel, i) => {
          const x = (who: string) =>
            panel.actors.find((a) => a.who === who)?.spot.x;
          const fizz = x("fizz");
          const crackle = x("crackle");
          if (fizz === undefined || crackle === undefined) return;
          together++;
          expect(fizz, `${comic.id}/${page.id}/${i}`).toBeLessThan(crackle);
        });
    expect(together).toBeGreaterThan(0);
  });
});
