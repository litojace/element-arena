/**
 * Chapter 6 after its second side stage (S2): the forty-seventh chestnut is
 * back, and Puff says sorry to somebody who says it all day.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_6_FORTY_SEVEN: Comic = {
  id: "ch6.fortySeven",
  place: { after: "c6-s2" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.fortySeven.title",
  pages: [
    {
      // All forty-seven, and an apology.
      id: "the-last-one",
      panels: [
        {
          backdrop: "hearthhollow-grove",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: -1, zoom: 1.12 },
            ms: 6400,
          },
          props: [
            {
              picture: "hearthhollow-chestnuts",
              spot: { x: 22, bottom: 7, height: 21 },
              front: true,
            },
            {
              picture: "festival-chestnut",
              spot: { x: 34.5, bottom: 12, height: 9 },
              front: true,
              slide: { from: { x: 6, y: -9 }, at: 500, ms: 700 },
            },
          ],
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "happy",
              turns: [{ at: 4300, facing: "right" }],
              spot: { x: 46, bottom: 13, height: 40 },
            },
            {
              who: "puff",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 76, bottom: 13, height: 24 },
            },
          ],
          // Set down on the pile: a tap, and it stays there.
          cues: [{ at: 1200, cue: "nut", cutAfter: 120, fadeOut: 0 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.square.tailUnlit",
              left: 18,
              right: 40,
              top: 3,
              at: 400,
            },
            {
              who: "puff",
              line: "story.ch6.square.shouldHaveTold",
              left: 64,
              right: 3,
              top: 8,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // From somebody who says it all day.
      id: "you-just-did",
      panels: [
        {
          backdrop: "hearthhollow-grove",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: -6, y: -3, zoom: 1.2 },
            to: { x: -8, y: -4, zoom: 1.28 },
            ms: 3600,
          },
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "right",
              mood: "happy",
              spot: { x: 46, bottom: 13, height: 40 },
            },
            {
              who: "puff",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              moods: [{ at: 1900, mood: "happy" }],
              spot: { x: 76, bottom: 13, height: 24 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.square.youJustDid",
              left: 24,
              right: 30,
              top: 6,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
