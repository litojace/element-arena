/**
 * What a page is about is seen before it goes, in every setting. Two are
 * calmer than the rest: with Reduce motion on, a picture that goes is never
 * there (timed-picture.ts), and on Low graphics a figure that leaves isn't
 * either, since the cast are stills of how the panel ends. A line would then
 * speak of something nobody saw. (Who comes, comes in every setting:
 * story-comic-leaving.test.ts.)
 */
import { describe, expect, it } from "vitest";
import { CHAPTER_4_MORNING } from "../../apps/client/src/story/comic/chapters/chapter-4-morning";
import { CHAPTER_6_CANYON } from "../../apps/client/src/story/comic/chapters/chapter-6-canyon";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";

/** What `missing` finds in each panel, as "comic/page: what". */
const everywhere = (missing: (panel: ComicPanel) => string[]) =>
  COMICS.flatMap((comic) =>
    comic.pages.flatMap((page) =>
      page.panels
        .flatMap(missing)
        .map((what) => `${comic.id}/${page.id}: ${what}`),
    ),
  );

describe("a comic in the calmer settings", () => {
  it("with Reduce motion, leaves out only pictures that are motion themselves", () => {
    // Falling stones: their crack or their heap stays, or the caption tells
    // of the mountain. A picture that a line speaks of is `always` instead.
    expect(
      everywhere(({ props = [] }) =>
        props.flatMap((p) =>
          "picture" in p && p.until !== undefined && !p.always
            ? [p.picture]
            : [],
        ),
      ),
    ).toEqual([
      "ch1.planA/this-week: rubble-fall",
      "ch1.planB/roof: rubble-fall",
      "ch1.goAway/alone: rubble-fall-day",
      "ch1.goAway/alone: rubble-fall-day",
      "ch1.oneNight/slipped: rubble-fall-late",
      "ch1.oneNight/slipped: rubble-fall-late",
      // Splashes, the ring a popped Echo leaves, a light's first flicker.
      "ch2.opening/tidefin: shallows-spray",
      "ch2.marsh/half-right: shallows-ring",
      "ch2.idol/halt: shallows-spray",
      "ch2.ending/one-more-go: shallows-spray",
      "ch2.ending/in-the-dark: shallows-glow",
      // Rings on the water as the boat stops; the yawn going by, whose word
      // and sleepers are there.
      "ch3.opening/gardens: gardens-boat-wake",
      "ch3.yawn/nobody-finished: gardens-yawn",
      // Three of the five bad dreams fly off; two stay (below).
      "ch4.morning/got-out: heights-nightmare-small",
      "ch4.morning/got-out: heights-nightmare-small",
      "ch4.morning/got-out: heights-nightmare-small",
      // Embers on their way down: two that landed glow on, on both canyon
      // pages; no line speaks of them on the other two.
      "ch6.canyon/ember-rain: festival-ember",
      "ch6.canyon/ember-rain: festival-ember",
      "ch6.canyon/ember-rain: festival-ember",
      "ch6.canyon/ember-rain: festival-ember",
      "ch6.canyon/ember-rain: festival-ember",
      "ch6.canyon/two-echoes: festival-ember",
      "ch6.canyon/two-echoes: festival-ember",
      "ch6.wall/say-that: festival-ember",
      "ch6.wall/say-that: festival-ember",
      "ch6.square/first-hearth: festival-ember",
      // The last of the Echo Captain, gone before a word.
      "ch6.steps/proper-tussle: high-steps-bubble",
      // Voltkit's "+" before the leap: another waits where it lands.
      "ch7.marks/sproing: mark-plus",
      // A blow's stars, already seen on the page before.
      "c8.evening/the-title: dizzy-stars-far",
      "c8.evening/the-title: dizzy-stars",
    ]);
  });

  it("keeps bad dreams on the page that says they got out", () => {
    const [page] = CHAPTER_4_MORNING.pages.filter((p) => p.id === "got-out");
    const stay = page!.panels[0]!.props!.filter(
      (p) =>
        "picture" in p &&
        p.picture === "heights-nightmare-small" &&
        p.until === undefined,
    );
    expect(stay).toHaveLength(2);
  });

  it("keeps embers on the pages that say Lumiwick drops them", () => {
    for (const id of ["ember-rain", "two-echoes"]) {
      const [page] = CHAPTER_6_CANYON.pages.filter((p) => p.id === id);
      const stay = page!.panels[0]!.props!.filter(
        (p) =>
          "picture" in p &&
          p.picture === "festival-ember-landed" &&
          p.until === undefined,
      );
      expect(stay, id).toHaveLength(2);
    }
  });

  it("on Low graphics, leaves out no figure that a line speaks of", () => {
    // A figure a line speaks of has `leaves.inStills`; one listed here is
    // gone from its page before anyone says a word about it. (One of a layer
    // goes by its picture's timing.)
    expect(
      everywhere(({ actors }) =>
        actors.flatMap((a) =>
          a.leaves && !a.leaves.inStills && !a.layer ? [a.who] : [],
        ),
      ),
    ).toEqual([
      // These move until they go: your shadow back under your feet, and the
      // copies back into Inkpurr's. Each was seen standing before that.
      "ch3.back-on/a-little-crooked: you",
      "ch3.shadow/one-inkpurr: inkpurrCopy",
      "ch3.shadow/one-inkpurr: inkpurrCopy",
      "ch3.shadow/one-inkpurr: inkpurrCopy",
      // Zip runs across the square and off; no line speaks of them.
      "ch6.square/first-hearth: zip",
    ]);
  });

  it("on Low graphics, leaves no gap where one takes another's place", () => {
    // (Each turned round, awake or lit: two drawings of one figure.)
    const instead = (panel: ComicPanel) =>
      panel.actors.flatMap((a) =>
        a.comes && !a.layer
          ? panel.actors.filter(
              (b) =>
                b.leaves &&
                !b.leaves.inStills &&
                Math.abs(b.leaves.at - a.comes!.at) < 100 &&
                Math.abs(b.spot.x - a.spot.x) < 3,
            )
          : [],
      );
    expect(everywhere((panel) => instead(panel).map((b) => b.who))).toEqual([]);
  });
});
