import { describe, expect, it } from "vitest";
import type { ScenePiece } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { COMICS } from "../../apps/client/src/story/comic/comics";

// The tide that comes back over the Lagoon Court's floor in chapter 2's
// ending: wet sand first, the water after it
// (scripts/comic-blender/lagoon_court/tide_in.py draws the steps).

const RISING = "shallows-island-rising";
const floorOf = (id: typeof RISING | "shallows-island-tide") =>
  BACKDROPS[id].layers.mid!.filter((piece) => piece.box);
const called = (pieces: readonly ScenePiece[], what: string) =>
  pieces.filter((piece) => piece.picture.startsWith(what));
const starts = (pieces: readonly ScenePiece[]) => pieces.map((p) => p.at!);
const ends = (pieces: readonly ScenePiece[]) =>
  pieces.map((p) => p.at! + p.over!);
const rises = (times: readonly number[]) =>
  times.every((time, n) => n === 0 || time > times[n - 1]);

describe("the tide comes back over the court's floor", () => {
  const wet = called(floorOf(RISING), "shallows-wet-");
  const water = called(floorOf(RISING), "shallows-return-");

  it("step after step, each fading in while the one before it still does", () => {
    for (const steps of [wet, water]) {
      expect(steps.length).toBeGreaterThan(1);
      expect(rises(starts(steps))).toBe(true);
      starts(steps)
        .slice(1)
        .forEach((at, n) => expect(at).toBeLessThan(ends(steps)[n]));
    }
  });

  it("wets the sand before the water is there", () => {
    expect(starts(wet)[0]).toBeLessThan(starts(water)[0]);
    expect(Math.max(...ends(wet))).toBeLessThan(Math.max(...ends(water)));
  });

  it("is in before its page ends", () => {
    const pages = COMICS.flatMap((comic) =>
      comic.pages.flatMap((page) =>
        page.panels.filter((panel) => panel.backdrop === RISING),
      ),
    );
    expect(pages.length).toBeGreaterThan(0);
    for (const panel of pages)
      expect(Math.max(...ends([...wet, ...water]))).toBeLessThan(panel.ms);
  });

  // (The next page opens on what this one ends with: nothing jumps.)
  it("leaves the floor the next pages open on", () => {
    const still = floorOf(RISING).map(({ picture, box }) => ({ picture, box }));
    expect(floorOf("shallows-island-tide")).toEqual(still);
  });
});
