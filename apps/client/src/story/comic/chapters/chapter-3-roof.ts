/**
 * Chapter 3, panel 7 of docs/story/chapter-3.md on claude/story-design: on
 * the Lantern Workshop's roof, late. Duskveil says what it wanted to be,
 * and what you answer is yours to pick. Calm: no gag.
 */
import type { Comic, ComicActor, ComicPage, ComicPanel } from "../comic-types";

/** Its lantern in its lap. */
const DUSKVEIL = {
  who: "duskveil",
  pose: "sit",
  facing: "down",
  emptyHands: true,
  noShadow: true,
  has: { picture: "gardens-held-lantern", x: 0, up: 8, width: 30 },
} satisfies Partial<ComicActor>;

const ROOF: ComicPanel["props"] = [
  { picture: "gardens-roof", spot: { x: 50, bottom: -14, height: 44 } },
];

/** What Duskveil says to your answer, nearer. */
const after = (
  id: "found" | "scary",
  line: "story.ch3.roof.oh" | "story.ch3.roof.aBit",
  face: Pick<ComicActor, "mood" | "moods" | "beats">,
): ComicPage => ({
  id: `after-${id}`,
  after: id,
  panels: [
    {
      backdrop: "gardens-wide-few",
      width: 1,
      ms: 2400,
      props: [
        { picture: "gardens-roof", spot: { x: 50, bottom: -30, height: 62 } },
      ],
      actors: [
        { ...DUSKVEIL, ...face, spot: { x: 40, bottom: 10, height: 66 } },
      ],
      bubbles: [
        { who: "duskveil", line, left: 54, right: 14, top: 14, at: 500 },
      ],
    },
  ],
});

export const CHAPTER_3_ROOF: Comic = {
  id: "ch3.roof",
  place: { after: "c3-t5" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.roof.title",
  pages: [
    {
      id: "the-lost-one",
      panels: [
        {
          // Panel 7 · medium · eye level · 5 s, then your reply.
          backdrop: "gardens-wide-few",
          width: 1,
          ms: 5000,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 1, y: 0, zoom: 1.08 },
            ms: 5000,
          },
          props: ROOF,
          actors: [
            { ...DUSKVEIL, spot: { x: 40, bottom: 18, height: 40 } },
            {
              who: "you",
              pose: "sit",
              facing: "down",
              noShadow: true,
              tag: true,
              spot: { x: 60, bottom: 18, height: 40 },
            },
          ],
          cues: [
            { at: 100, cue: "breeze", volume: 0.6 },
            { at: 1700, cue: "lanternCreak", volume: 0.5 },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.roof.never",
              left: 4,
              right: 58,
              top: 4,
              at: 600,
            },
            {
              who: "duskveil",
              line: "story.ch3.roof.lost",
              left: 4,
              right: 58,
              top: 21,
              at: 2000,
            },
          ],
        },
      ],
      replies: [
        { id: "found", line: "story.ch3.roof.foundMe" },
        { id: "scary", line: "story.ch3.roof.bitScary" },
      ],
    },
    after("found", "story.ch3.roof.oh", { mood: "happy" }),
    after("scary", "story.ch3.roof.aBit", {
      mood: "hurt",
      moods: [{ at: 1500, mood: "happy" }],
    }),
  ],
};
