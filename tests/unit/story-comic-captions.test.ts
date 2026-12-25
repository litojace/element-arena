// Where a panel's caption rests and what it is written in
// (apps/client/src/story/comic/comic-types.ts ComicPanel).
// tests/visual/story-captions.spec.ts measures that each can be read.
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Backdrop } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { CHAPTER_1_ONE_NIGHT } from "../../apps/client/src/story/comic/chapters/chapter-1-one-night";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { previously } from "../../apps/client/src/story/comic/previously";

const panels = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ at: `${comic.id} ${page.id}`, panel })),
  ),
);

/** The lights whose captions are cream (themes/poster/story-scenery.css). */
const CREAM = new Set(["dusk", "dim", "night", "moon", "lanterns"]);

describe("a panel's caption", () => {
  it("is put in ink only where its place would have it cream", () => {
    const inked = panels.filter(({ panel }) => panel.captionInk);
    for (const { at, panel } of inked) {
      const place: Backdrop = BACKDROPS[panel.backdrop];
      expect(CREAM.has(place.light ?? "") || place.darkSky, at).toBe(true);
      expect(panel.memory, at).toBeUndefined();
    }
  });

  // Thirty percent of the narrowest panel (626 px, at 667x375) is some 190 px:
  // twelve Japanese letters, or three short words, on a line.
  it("keeps room for its words between its two sides", () => {
    for (const { at, panel } of panels)
      expect(
        (panel.captionLeft ?? 4) + (panel.captionRight ?? 4),
        at,
      ).toBeLessThanOrEqual(70);
  });

  it("has a recap of a pale place darker, and only when asked", () => {
    const recap = { caption: "story.ch1.oneNight.hummedBack" } as const;
    const memory = (darker?: true) =>
      previously(CHAPTER_1_ONE_NIGHT, "royal-order", { ...recap, darker })
        .panels[0].memory;
    expect(memory()).toBe(true);
    expect(memory(true)).toBe("darker");
  });
});
