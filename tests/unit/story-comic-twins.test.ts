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
  glowParts,
  ribbonLine,
  tiedEnds,
} from "../../apps/client/src/story/comic/cast/storm-ribbon-rig";
import { gatheredAt } from "../../apps/client/src/story/comic/cast/storm-ribbon-stroke";
import { hemEnd } from "../../apps/client/src/story/comic/cast/storm-twins-pose";
import { TWIN_MOODS } from "../../apps/client/src/story/comic/cast/storm-twins-rig";
import { RIBBON_COLORS } from "../../apps/client/src/story/keepers/storm-twins-fx";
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

  // It ended in a straight edge across the backdrop, at its full strength.
  it("lights up little by little from each end", () => {
    const line = ribbonLine(0, 0);
    const over = (at: number) =>
      glowParts(line).filter(({ part }) => part.includes(line[at])).length;
    expect(over(0)).toBe(1);
    for (let at = 1; at <= 10; at++)
      expect(over(at) - over(at - 1), `point ${at}`).toBeLessThan(2);
    expect(over(10)).toBeGreaterThan(2);
    expect(over(10)).toBe(over(30));
  });

  // Gold met blue in one straight cut across the light.
  it("lights up from gold to blue little by little", () => {
    const line = ribbonLine(0, 0);
    const blue = line.map(
      (_, at) =>
        glowParts(line).filter(
          ({ part, color }) =>
            color === RIBBON_COLORS.crackle &&
            part.includes(line[at]) &&
            part.includes(line[at + 1]),
        ).length,
    );
    for (let at = 1; at < 30; at++)
      expect(blue[at] - blue[at - 1], `point ${at}`).toBeLessThan(2);
    expect(blue[10]).toBe(0);
    expect(blue[30]).toBeGreaterThan(2);
  });

  // On Crackle's side a flat end showed as a square corner past the curl.
  it("runs thin into the curl that holds each end, whatever its length", () => {
    for (const long of [80, 184, 360]) {
      expect(gatheredAt(0, long)).toBeLessThan(0.35);
      expect(gatheredAt(1, long)).toBeCloseTo(gatheredAt(0, long));
      expect(gatheredAt(14 / long, long)).toBeCloseTo(1);
      expect(gatheredAt(0.5, long)).toBe(1);
    }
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
  // Where its ends are on the real drawings: tests/visual/
  // story-comic-ribbon.spec.ts.
  it("ties it to the twins in the picture, but alone in a split panel", () => {
    let held = 0;
    for (const { panel, where } of panels) {
      const cast = (who: string) => panel.actors.find((a) => a.who === who);
      const ribbon = cast("ribbon");
      if (!ribbon) continue;
      const { x, width } = ribbon.spot;
      expect(width, `${where}: its spot's width`).toBeDefined();
      const bars =
        panel.props?.filter(
          (p) => "picture" in p && p.picture === "split-gutter",
        ) ?? [];
      if (bars.length) {
        // Alone in a split panel's last part: from under the gutter's bar,
        // never past it, out through the frame.
        const gutter = Math.max(...bars.map((p) => p.spot.x));
        expect(Math.abs(x - width! / 2 - gutter), where).toBeLessThan(0.7);
        expect(x + width! / 2, where).toBeGreaterThan(100);
        continue;
      }
      held++;
      expect(ribbon.tied, `${where}: tied`).toBeDefined();
      // In one's close-up the other is past the picture, and so is its end.
      const fizz = cast("fizz");
      const crackle = cast("crackle");
      expect(fizz ?? crackle, `${where}: who holds it`).toBeDefined();
      if (fizz) expect(x - width! / 2, where).toBeCloseTo(fizz.spot.x, 1);
      else expect(x - width! / 2, where).toBeLessThan(0);
      if (crackle) expect(x + width! / 2, where).toBeCloseTo(crackle.spot.x, 1);
      else expect(x + width! / 2, where).toBeGreaterThan(100);
    }
    expect(held).toBeGreaterThan(3);
  });

  // They bob and sway: a still end came off the wire it is tied to.
  it("keeps each end on its wire while the twins bob", () => {
    const tied = { falls: 12, size: 2 };
    const at = 0.3;
    const painted = 5 + at;
    for (const twin of [0, 1] as const) {
      const still = hemEnd(twin, painted);
      const tiedAt = twin ? tied.falls / 2 : -tied.falls / 2;
      let farthest = 0;
      for (const time of frames) {
        const end = tiedEnds({ tied, at }, time)[twin];
        const wire = hemEnd(twin, time);
        expect(end.x * tied.size).toBeCloseTo(wire.x - still.x);
        expect((end.y - tiedAt) * tied.size).toBeCloseTo(wire.y - still.y);
        farthest = Math.max(farthest, Math.abs(wire.y - still.y));
      }
      expect(farthest).toBeGreaterThan(3);
    }
  });

  it("slopes from Fizz's end to Crackle's", () => {
    const line = ribbonLine(0, 0, 1, [
      { x: 0, y: -6 },
      { x: 0, y: 6 },
    ]);
    expect(line[0].y).toBeCloseTo(-6);
    expect(line.at(-1)!.y).toBeCloseTo(6);
  });
});

describe("the Storm Twins in a comic", () => {
  it("each has a different face for every mood", () => {
    for (const faces of Object.values(TWIN_MOODS)) {
      const seen = Object.values(faces).map((face) => JSON.stringify(face));
      expect(new Set(seen).size).toBe(seen.length);
    }
  });

  // Fizz's end of the ribbon is gold and drawn on the left. (Without it, in
  // the finale, they stand as each page has them.)
  it("Fizz is on the left of Crackle wherever they hold the ribbon", () => {
    let together = 0;
    for (const comic of COMICS)
      for (const page of comic.pages)
        page.panels.forEach((panel, i) => {
          const x = (who: string) =>
            panel.actors.find((a) => a.who === who)?.spot.x;
          const fizz = x("fizz");
          const crackle = x("crackle");
          if (!x("ribbon") || !fizz || !crackle) return;
          together++;
          expect(fizz, `${comic.id}/${page.id}/${i}`).toBeLessThan(crackle);
        });
    expect(together).toBeGreaterThan(0);
  });
});
