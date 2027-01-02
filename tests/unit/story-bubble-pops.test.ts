// The pop a speech bubble comes in with (owner, 1 Jan: "chọn số 3 cho bong
// bóng, nhưng cho âm lượng nhỏ lại chút"): soft, clear, and never in the way
// of the story's sounds.
import { GESTURE_CUES } from "../../apps/client/src/story/comic/cues/gestures";
import { describe, expect, it } from "vitest";
import {
  BUBBLE_POP,
  HEARD_LATE,
  POP_APART_MS,
  POP_EVERY_MS,
  QUIET_POP,
  bubblePops,
} from "../../apps/client/src/story/comic/bubble-pops";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import { cueRecordings } from "../../apps/client/src/story/comic/cues/takes";
import LEVELS from "../../apps/client/src/sounds/files/story-comic.levels.json";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import { stoneSounds } from "../../apps/client/src/story/comic/stone-sounds";

const bubblesAt = (...times: number[]) =>
  ({ bubbles: times.map((at) => ({ at })) }) as unknown as ComicPanel;
const popTimes = (...[panel, own]: Parameters<typeof bubblePops>) =>
  bubblePops(panel, own).map(({ at }) => at);
const PANELS = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ name: `${comic.id}/${page.id}`, panel })),
  ),
);

describe("a speech bubble's pop", () => {
  it("is one for each bubble with nothing else near", () => {
    expect(popTimes(bubblesAt(300, 2400), [])).toEqual([300, 2400]);
  });

  it("gives way to a sound of the page beside it", () => {
    const own = [[1000, "burst"]] as const;
    const near = POP_APART_MS - 1;
    expect(popTimes(bubblesAt(1000 - near), own)).toEqual([]);
    expect(popTimes(bubblesAt(1000 + near), own)).toEqual([]);
    expect(popTimes(bubblesAt(1000 + POP_APART_MS), own)).toEqual([1400]);
  });

  it("waits until a note of the plot has rung out", () => {
    const rings = COMIC_CUES.keeperNote.clear;
    expect(rings).toBeGreaterThan(POP_APART_MS);
    const own = [[0, "keeperNote"]] as const;
    expect(popTimes(bubblesAt(rings - 1), own)).toEqual([]);
    expect(popTimes(bubblesAt(rings), own)).toEqual([rings]);
  });

  it("never chatters: bubbles in quick turns share one", () => {
    expect(popTimes(bubblesAt(3200, 2600, 3800, 4400), [])).toEqual([
      2600, 3800,
    ]);
  });

  it("waits out the part of a sound that is heard late", () => {
    for (const [cue, [from, until]] of Object.entries(HEARD_LATE)) {
      const own = [[0, cue as keyof typeof HEARD_LATE]] as const;
      expect(popTimes(bubblesAt(from), own), cue).toEqual([]);
      expect(popTimes(bubblesAt(until - 1), own), cue).toEqual([]);
      expect(popTimes(bubblesAt(until), own), cue).toEqual([until]);
    }
  });

  it("waits for a knock to ring out", () => {
    const { panel } = PANELS.find(({ name }) => name === "ch3.row/wrong-door")!;
    const cues = panelCues(panel);
    const knock = cues.find(([, cue]) => cue === "knockLeaves")![0];
    const after = cues.find(([at]) => at > knock)![0];
    expect(after - knock).toBeGreaterThanOrEqual(900);
  });

  it("has takes of its own, each as loud as the others", () => {
    const takes = cueRecordings("bubblePop");
    expect(takes.length).toBe(3);
    const levels = takes.map(
      (id) =>
        LEVELS[id as keyof typeof LEVELS].phone +
        20 * Math.log10(SOUND_FILES[id].gain),
    );
    expect(Math.max(...levels) - Math.min(...levels)).toBeLessThan(0.5);
  });

  it("is softer where the page behind it is quiet", () => {
    const levels = (sound: ComicPanel["sound"]) =>
      bubblePops({ ...bubblesAt(300, 2400), sound }, []).map(
        ({ volume }) => volume / BUBBLE_POP,
      );
    expect(levels(undefined)).toEqual([1, 1]);
    expect(levels({ soft: 0.8 })).toEqual([0.8, 0.8]);
    expect(levels({ soft: 0.1 })).toEqual([QUIET_POP, QUIET_POP]);
    expect(levels({ silent: "why" })).toEqual([QUIET_POP, QUIET_POP]);
    expect(levels({ hush: [{ at: 2000, why: "why" }] })).toEqual([
      1,
      QUIET_POP,
    ]);
  });

  it("plays at one level in every comic, its own sounds kept clear", () => {
    const popped = PANELS.map(({ name, panel }) => {
      const pops = panelCues(panel).filter(([, cue]) => cue === "bubblePop");
      expect(pops.length, name).toBeLessThanOrEqual(panel.bubbles?.length ?? 0);
      for (const [i, [at, , volume]] of pops.entries()) {
        const { silent, soft, hush } = panel.sound ?? {};
        if (!silent && !soft && !hush) expect(volume, name).toBe(BUBBLE_POP);
        else
          expect(volume, name).toBeGreaterThanOrEqual(BUBBLE_POP * QUIET_POP);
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
      if (stoneSounds(panel).length) continue;
      // (A gesture's sound is of its motion: acting/gesture-sounds.ts.)
      expect(panelCues(panel, { moving: false }), name).toEqual(
        panelCues(panel).filter(([, cue]) => !(cue in GESTURE_CUES)),
      );
    }
  });
});
