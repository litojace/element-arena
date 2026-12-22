/**
 * Chapter 5, after its first stage (T1): panel 5 of docs/story/chapter-5.md
 * on claude/story-design. Two pages, a line each: Lumoth sits on the Dojo's
 * mats seeing stars, then looks east, past you, at the light it can't leave
 * alone.
 */
import type { Comic, ComicActor } from "../comic-types";

/** On the mats, its sunglasses knocked askew. */
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "sit",
  glasses: { pair: "gold", slipped: 0.3, crooked: -12 },
  spot: { x: 46, bottom: 15, height: 40 },
};

const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 71, bottom: 15, height: 43 },
};

export const CHAPTER_5_DOJO: Comic = {
  id: "ch5.dojo",
  place: { after: "c5-t1" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    {
      id: "wont-turn-down",
      panels: [
        {
          backdrop: "dojo",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 2, y: 0, zoom: 1.1 },
            ms: 4000,
          },
          actors: [
            { ...LUMOTH, mood: "dizzy", moods: [{ at: 500, mood: "happy" }] },
            YOU,
          ],
          bubbles: [
            {
              who: "lumoth",
              line: "story.ch5.dojo.wontTurnDown",
              left: 27,
              right: 25,
              top: 4,
              at: 800,
            },
          ],
        },
      ],
    },
    {
      id: "so-pretty",
      panels: [
        {
          backdrop: "dojo",
          width: 1,
          ms: 4000,
          // On toward the glow it is looking at.
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: -4, y: 0, zoom: 1.1 },
            ms: 4000,
          },
          actors: [{ ...LUMOTH, facing: "right", mood: "normal" }, YOU],
          cues: [{ at: 300, cue: "shimmer", volume: 0.5 }],
          bubbles: [
            {
              who: "lumoth",
              line: "story.ch5.dojo.soPretty",
              left: 10,
              right: 44,
              top: 4,
              at: 600,
            },
          ],
        },
      ],
    },
  ],
};
