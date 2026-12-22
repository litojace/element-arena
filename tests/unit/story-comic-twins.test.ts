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

/** Every panel of every comic, with where it is. */
const panels = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel, i) => ({
      panel,
      where: `${comic.id}/${page.id}/${i}`,
    })),
  ),
);

describe("where a comic's panels lay the ribbon", () => {
  // Its length follows the panel's height, how far apart the twins stand its
  // width: without a width of its own it stopped in mid-air beside them.
  it("reaches both twins at every panel shape", () => {
    let held = 0;
    for (const { panel, where } of panels) {
      const spot = (who: string) =>
        panel.actors.find((a) => a.who === who && !a.layer)?.spot;
      const ribbon = spot("ribbon");
      if (!ribbon) continue;
      expect(ribbon.width, `${where}: its spot's width`).toBeDefined();
      const half = ribbon.width! / 2;
      const fizz = spot("fizz");
      const crackle = spot("crackle");
      // A half bell, of the panel's width: under it, never past its middle.
      const bell = 4;
      if (panel.props?.length) {
        // Alone in a split panel's last part: from under the gutter's bar,
        // never past it, out through the frame.
        const gutter = Math.max(...panel.props.map((p) => p.spot.x));
        expect(Math.abs(ribbon.x - half - gutter), where).toBeLessThan(0.7);
        expect(ribbon.x + half, where).toBeGreaterThan(100);
        continue;
      }
      held++;
      expect(Math.abs(ribbon.x - half - fizz!.x), where).toBeLessThan(bell);
      expect(Math.abs(ribbon.x + half - crackle!.x), where).toBeLessThan(bell);
    }
    expect(held).toBeGreaterThan(3);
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
