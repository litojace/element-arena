/**
 * What a page is about is seen before it goes, in every setting. Two are
 * calmer than the rest: with Reduce motion on, a picture that goes is never
 * there (timed-picture.ts), and on Low graphics a figure that leaves isn't
 * either, since the cast are stills of how the panel ends. A line would then
 * speak of something nobody saw.
 */
import { describe, expect, it } from "vitest";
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
      // Splashes, bubbles, a ring on the water, a light's first flicker.
      "ch2.opening/tidefin: shallows-spray",
      // Voltkit's "+" before the leap: another waits where it lands.
      "ch7.marks/sproing: mark-plus",
      // Rings on the water as the boat stops. (The rest of chapter 3's are its
      // branch's to judge: most have gone there since.)
      "ch3.opening/gardens: gardens-boat-wake",
      "ch3.opening/last-flame: gardens-lantern-lit",
      "ch3.opening/last-flame: gardens-flame",
      // Embers drifting off, a bubble off the soup.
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
      "ch6.steps/proper-tussle: high-steps-bubble",
      "ch2.slide/made-a-slide: shallows-wave",
      "ch2.marsh/thanks: shallows-bubble",
      "ch2.marsh/half-right: shallows-ring",
      "ch2.idol/halt: shallows-spray",
      "ch2.ending/one-more-go: shallows-spray",
      "ch2.ending/in-the-dark: shallows-glow",
      "ch3.row/wrong-door: gardens-rock-ink",
      "ch3.row/wrong-door: gardens-rock",
      "ch3.boat/the-other-oar: gardens-oar",
      "ch3.boat/the-other-oar: gardens-oar-ink",
      "ch3.yawn/nobody-finished: gardens-yawn",
      // Three of the bad dreams fly off.
      "ch4.morning/got-out: heights-nightmare-small",
      "ch4.morning/got-out: heights-nightmare-small",
      "ch4.morning/got-out: heights-nightmare-small",
      // Three pairs on their way into Flash's basket, which is full of them.
      "ch5.dusk/bedtime: worn-glasses-coral-front",
      "ch5.dusk/bedtime: worn-glasses-mint-front",
      "ch5.dusk/bedtime: worn-glasses-lilac-front",
    ]);
  });

  it("on Low graphics, leaves out no figure that a line speaks of", () => {
    // A figure a line speaks of has `leaves.inStills`; one listed here is
    // gone from its page before anyone says a word about it.
    expect(
      everywhere(({ actors }) =>
        actors.flatMap((a) => (a.leaves && !a.leaves.inStills ? [a.who] : [])),
      ),
    ).toEqual([
      // Zip runs through with the news: nobody speaks of it.
      "ch6.square/first-hearth: zip",
      // Popped before a word: the two that come after are all that stand there.
      "ch2.marsh/half-right: tidefin",
      // The unlit Wick: the lit one, whose still has no `comes`, covers it.
      "ch3.wick-lit/catches: wick",
      // These move until they go, each seen standing before that; Shadopus's
      // page is changed on chapter 3's branch.
      "ch3.back-on/a-little-crooked: you",
      "ch3.yard/boo: shadopus",
      "ch3.shadow/one-inkpurr: inkpurrCopy",
      "ch3.shadow/one-inkpurr: inkpurrCopy",
      "ch3.shadow/one-inkpurr: inkpurrCopy",
    ]);
  });
});
