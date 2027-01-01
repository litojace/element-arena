// The pop a speech bubble comes in with (owner, 31 Dec: "Có tiếng bong bóng
// nhưng rõ hơn xíu"): clearer, and never in the way of the story's sounds.
import { describe, expect, it } from "vitest";
import {
  BUBBLE_POP,
  POP_APART_MS,
  POP_EVERY_MS,
  bubblePops,
} from "../../apps/client/src/story/comic/bubble-pops";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";

const bubblesAt = (...times: number[]) =>
  ({ bubbles: times.map((at) => ({ at })) }) as unknown as ComicPanel;
const PANELS = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ name: `${comic.id}/${page.id}`, panel })),
  ),
);

describe("a speech bubble's pop", () => {
  it("is one for each bubble with nothing else near", () => {
    expect(bubblePops(bubblesAt(300, 2400), [])).toEqual([300, 2400]);
  });

  it("gives way to a sound of the page beside it", () => {
    const own = [[1000, "burst"]] as const;
    const near = POP_APART_MS - 1;
    expect(bubblePops(bubblesAt(1000 - near), own)).toEqual([]);
    expect(bubblePops(bubblesAt(1000 + near), own)).toEqual([]);
    expect(bubblePops(bubblesAt(1000 + POP_APART_MS), own)).toEqual([1400]);
  });

  it("waits until a note of the plot has rung out", () => {
    const rings = COMIC_CUES.keeperNote.clear;
    expect(rings).toBeGreaterThan(POP_APART_MS);
    const own = [[0, "keeperNote"]] as const;
    expect(bubblePops(bubblesAt(rings - 1), own)).toEqual([]);
    expect(bubblePops(bubblesAt(rings), own)).toEqual([rings]);
  });

  it("never chatters: bubbles in quick turns share one", () => {
    expect(bubblePops(bubblesAt(3200, 2600, 3800, 4400), [])).toEqual([
      2600, 3800,
    ]);
  });

  it("plays at one level in every comic, its own sounds kept clear", () => {
    const popped = PANELS.map(({ name, panel }) => {
      const pops = panelCues(panel).filter(([, cue]) => cue === "pop");
      expect(pops.length, name).toBeLessThanOrEqual(panel.bubbles?.length ?? 0);
      for (const [i, [at, , volume]] of pops.entries()) {
        expect(volume, name).toBe(BUBBLE_POP);
        if (i)
          expect(at - pops[i - 1][0], name).toBeGreaterThanOrEqual(
            POP_EVERY_MS,
          );
      }
      return pops.length;
    });
    expect(popped.reduce((a, b) => a + b)).toBeGreaterThan(500);
  });

  it("goes on with Reduce motion: it is a sound, not a motion", () => {
    for (const { name, panel } of PANELS) {
      if (panel.cues?.some((cue) => cue.ofMotion)) continue;
      expect(panelCues(panel, { moving: false }), name).toEqual(
        panelCues(panel),
      );
    }
  });
});
