/**
 * After stage T5 (docs/story/read-through/chapter-3-english.md on
 * claude/story-read-through): Duskveil asks to be scary just once, properly,
 * and what you do about it is yours to pick. Then, on the Lantern Workshop's
 * roof, late (chapter-3.md, panel 7), it says what it wanted to be. Calm: no
 * gag there.
 */
import type { Comic, ComicActor, ComicPage, ComicPanel } from "../comic-types";

/** Its lantern stands on the tiles before it, between its hands. */
const DUSKVEIL = {
  who: "duskveil",
  pose: "sit",
  facing: "down",
  emptyHands: true,
  has: { picture: "gardens-held-lantern", x: 0, up: -18, width: 25 },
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

/** What it makes of your scream, or of your try at one. */
const kindAndBad = (
  id: "aaah" | "aah",
  face: Pick<ComicActor, "mood" | "moods">,
): ComicPage => ({
  id: `after-${id}`,
  after: id,
  panels: [
    {
      backdrop: "gardens-workshop",
      width: 1,
      ms: 2800,
      actors: [
        {
          who: "duskveil",
          pose: "idle",
          facing: "down",
          ...face,
          spot: { x: 36, bottom: 5, height: 66 },
        },
      ],
      bubbles: [
        {
          who: "duskveil",
          line: "story.ch3.roof.kindAndBad",
          left: 50,
          right: 8,
          top: 14,
          at: 700,
        },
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
      // Medium · eye level: standing very straight.
      id: "properly",
      panels: [
        {
          backdrop: "gardens-workshop",
          width: 1,
          ms: 3000,
          actors: [
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 34, bottom: 14, height: 49 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 68, bottom: 14, height: 47 },
            },
          ],
          cues: [{ at: 300, cue: "lanternCreak", volume: 0.5 }],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.roof.properly",
              left: 8,
              right: 34,
              top: 8,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Close · low angle: all it has. Then it is your turn.
      id: "its-best-boo",
      panels: [
        {
          backdrop: "gardens-workshop",
          width: 1,
          ms: 2400,
          shake: { at: 700, strength: "light" },
          actors: [
            {
              who: "duskveil",
              pose: "idle",
              facing: "down",
              mood: "focus",
              begins: { up: -8 },
              legs: [{ at: 600, ms: 260, to: { up: 0 }, leap: 9 }],
              beats: [{ at: 700, pose: "skill0" }],
              spot: { x: 50, bottom: 7, height: 70 },
            },
          ],
          sounds: [
            {
              text: { line: "story.ch3.roof.booLetters" },
              x: 17,
              bottom: 60,
              tilt: -9,
              size: "loud",
              at: 700,
            },
          ],
          cues: [
            { at: 600, cue: "whoosh", volume: 0.7 },
            { at: 700, cue: "boo" },
          ],
        },
      ],
      replies: [
        { id: "aaah", line: "story.ch3.roof.aaah" },
        { id: "aah", line: "story.ch3.roof.aah" },
      ],
    },
    kindAndBad("aaah", {
      mood: "happy",
      moods: [{ at: 1300, mood: "normal" }],
    }),
    kindAndBad("aah", { mood: "hurt", moods: [{ at: 1500, mood: "happy" }] }),
    {
      // Wide · eye level: the first lanterns going again, and why it has one.
      id: "lost-once",
      panels: [
        {
          backdrop: "gardens-wide-few",
          width: 1,
          ms: 5600,
          props: ROOF,
          actors: [
            {
              ...DUSKVEIL,
              facing: "right",
              mood: "happy",
              moods: [{ at: 2600, mood: "normal" }],
              turns: [{ at: 2600, facing: "down" }],
              spot: { x: 40, bottom: 17, height: 33 },
            },
            {
              who: "you",
              pose: "sit",
              facing: "right",
              tag: true,
              turns: [{ at: 2900, facing: "left" }],
              spot: { x: 60, bottom: 17, height: 33 },
            },
          ],
          cues: [
            { at: 100, cue: "breeze", volume: 0.6 },
            { at: 400, cue: "lanternCatch", volume: 0.4 },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.roof.lamplighter",
              left: 4,
              right: 60,
              top: 2,
              at: 600,
            },
            {
              who: "duskveil",
              line: "story.ch3.roof.lostOnce",
              left: 4,
              right: 52,
              top: 21,
              at: 2700,
            },
          ],
        },
      ],
    },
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
            to: { x: 1, y: 2.5, zoom: 1.08 },
            ms: 5000,
          },
          props: ROOF,
          actors: [
            { ...DUSKVEIL, spot: { x: 40, bottom: 17, height: 33 } },
            {
              who: "you",
              pose: "sit",
              facing: "down",
              tag: true,
              spot: { x: 60, bottom: 17, height: 33 },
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
              right: 52,
              top: 2,
              at: 600,
            },
            {
              who: "duskveil",
              line: "story.ch3.roof.lost",
              left: 4,
              right: 52,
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
