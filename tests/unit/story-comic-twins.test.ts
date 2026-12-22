// The Storm Twins and their ribbon in chapter 7's comics
// (apps/client/src/story/comic/cast/storm-twins-rig.ts, storm-ribbon-rig.ts,
// storm-ribbon-fray.ts).
import { describe, expect, it } from "vitest";
import {
  THREADS,
  strainAt,
  threadAt,
  threadPath,
} from "../../apps/client/src/story/comic/cast/storm-ribbon-fray";
import {
  heldUp,
  ribbonLine,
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
      const middle = (slack: number) => ribbonLine(slack, time)[20].y;
      expect(Math.abs(middle(0))).toBeLessThan(2);
      expect(middle(1)).toBeGreaterThan(40);
    }
  });

  // Effects fade in and out, never blink (CLAUDE.md).
  it("springs its threads loose without a jump from one frame to the next", () => {
    for (let thread = 0; thread < THREADS.length; thread++) {
      const loose = frames.map((time) => threadAt(thread, time));
      for (let i = 1; i < loose.length; i++)
        expect(
          Math.abs(loose[i] - loose[i - 1]),
          `thread ${thread} at ${frames[i].toFixed(2)} s`,
        ).toBeLessThan(0.08);
      expect(Math.min(...loose)).toBeLessThan(0.01);
      expect(Math.max(...loose)).toBeGreaterThan(0.99);
    }
  });

  // Its frayed ends were straight sticks across it (the lead, 22 Dec).
  it("is thinnest in its middle, where its threads part and curl", () => {
    expect(strainAt(0.5)).toBeLessThan(strainAt(0) / 3);
    expect(strainAt(0.2)).toBeCloseTo(strainAt(0.8));
    const line = ribbonLine(0, 0, 3);
    for (const [i, thread] of THREADS.entries()) {
      const path = threadPath(thread, line, 1);
      const heading = (k: number) =>
        Math.atan2(path[k + 1].y - path[k].y, path[k + 1].x - path[k].x);
      // It leaves along the ribbon, toward the break, then curls back.
      const toBreak = thread.at < 0.5 ? 1 : -1;
      expect(Math.cos(heading(0)) * toBreak, `thread ${i}'s root`).toBeCloseTo(
        1,
        2,
      );
      // All the way round its curl: a straight stick would turn by nothing.
      let turned = 0;
      for (let k = 1; k < path.length - 1; k++)
        turned += Math.atan2(
          Math.sin(heading(k) - heading(k - 1)),
          Math.cos(heading(k) - heading(k - 1)),
        );
      expect(Math.abs(turned), `thread ${i}'s curl`).toBeGreaterThan(Math.PI);
    }
  });

  // Its end left Fizz's bell at the mouth, as if bitten (the lead, 22 Dec).
  it("draws only its ends up under the bells when it is about to snap", () => {
    const line = ribbonLine(0, 1.3);
    const held = heldUp(line);
    const raised = line.map((p, i) => p.y - held[i].y);
    expect(raised[0]).toBeGreaterThan(8);
    expect(raised.at(-1)).toBeCloseTo(raised[0]);
    for (let i = 4; i <= line.length - 5; i++) expect(raised[i]).toBeCloseTo(0);
  });

  it("is as long as its panel asks, its threads never stretched", () => {
    expect(ribbonLine(0, 0, 3)[0].x).toBeCloseTo(3 * ribbonLine(0, 0)[0].x);
    const long = (wide: number) => {
      const path = threadPath(THREADS[2], ribbonLine(0, 0, wide), 1);
      return path
        .slice(1)
        .reduce(
          (sum, p, i) => sum + Math.hypot(p.x - path[i].x, p.y - path[i].y),
          0,
        );
    };
    expect(long(3)).toBeCloseTo(long(1));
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
      // Its arms sway, so an end that only they held came loose.
      const bell = 4;
      const bars =
        panel.props?.filter(
          (p) => "picture" in p && p.picture === "split-gutter",
        ) ?? [];
      if (bars.length) {
        // Alone in a split panel's last part: from under the gutter's bar,
        // never past it, out through the frame.
        const gutter = Math.max(...bars.map((p) => p.spot.x));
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
