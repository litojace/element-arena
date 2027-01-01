/**
 * After stage T4 (docs/story/read-through/chapter-3-english.md on
 * claude/story-read-through; the teahouse is chapter-3.md's panel 6): no luck
 * on the roofs, so to an owl who knows everything. In the teahouse Wick says
 * what lanterns are for, and Mystowl can't be heard over two loud Echoes.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

/** Its low tables; every cup on them jumps when `shaken`, ms on. */
const tables = (shaken?: number): ComicPanel["props"] =>
  (
    [
      ["gardens-table", { x: 46, bottom: 5, height: 30 }],
      ["gardens-table-plum", { x: 70, bottom: 10, height: 22 }],
    ] as const
  ).map(([picture, spot]) => ({
    picture,
    front: true,
    spot,
    motion: shaken === undefined ? undefined : { kind: "shiver", at: shaken },
  }));

/** Where Mystowl sits, and its oldest regular beside it. */
const mystowl: ComicActor = {
  who: "mystowl",
  pose: "idle",
  facing: "down",
  spot: { x: 46, bottom: 20, height: 45 },
};
const oldPlum: ComicActor = {
  who: "oldPlum",
  pose: "idle",
  facing: "down",
  spot: { x: 70, bottom: 20, height: 29 },
};

/** Duskveil, asking, on every page here, so it never leaves unseen. */
const duskveil: ComicActor = {
  who: "duskveil",
  pose: "idle",
  facing: "right",
  spot: { x: 24, bottom: 7, height: 45 },
};
/** Whose idea the owl was, by the table's end. */
const shadopus: ComicActor = {
  who: "shadopus",
  pose: "sit",
  facing: "left",
  spot: { x: 58, bottom: 20, height: 32 },
};
/** A regular by the window; the singing sends it over to the kettle. */
const matcha: ComicActor = {
  who: "matcha",
  pose: "idle",
  facing: "right",
  spot: { x: 88, bottom: 20, height: 24 },
};
const matchaHiding: ComicActor = {
  ...matcha,
  spot: { x: 12, bottom: 7, height: 28 },
};

/** One of T5's two Echoes, just inside the door, hopping as it sings from
 *  `first` ms on. (Not its victory: these two's is a vanishing act.) */
const singer = (
  who: "shadopus" | "duskveil",
  first: number,
  spot: ComicActor["spot"],
): ComicActor => ({
  who,
  pose: "idle",
  mood: "happy",
  facing: "left",
  echo: "dense",
  legs: Array.from({ length: HOPS }, (_, i) => ({
    at: first + i * HOP_EVERY,
    ms: 380,
    to: {},
    leap: 5,
  })),
  spot,
});
const HOP_EVERY = 700;
const HOPS = 5;
/** Off key, and never at the same time. */
const singers: ComicActor[] = [
  singer("shadopus", 200, { x: 80.5, bottom: 20, height: 33 }),
  singer("duskveil", 550, { x: 90.5, bottom: 20, height: 35 }),
];

export const CHAPTER_3_TEAHOUSE: Comic = {
  id: "ch3.teahouse",
  place: { after: "c3-t4" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.teahouse.title",
  pages: [
    {
      // Medium · eye level: on the roof they hid on. Every copy grins.
      id: "no-luck",
      panels: [
        {
          backdrop: "gardens-wide-crowded",
          width: 1,
          ms: 4400,
          props: [
            {
              picture: "gardens-roof",
              spot: { x: 50, bottom: -14, height: 44 },
            },
          ],
          actors: [
            ...[60, 74.5, 89].map((x): ComicActor => ({
              who: "inkpurrCopy",
              pose: "idle",
              // Front on, so that every grin shows.
              facing: "down",
              mood: "happy",
              noShadow: "a copy",
              spot: { x, bottom: 18, height: 31 },
            })),
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              turns: [{ at: 2300, facing: "left" }],
              // Left of the garden's copy, whose tail would else pass for Shadopus's.
              spot: { x: 23.5, bottom: 18, height: 33.5 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 10, bottom: 18, height: 37 },
            },
          ],
          cues: [
            { at: 500, cue: "copyGiggle", volume: 0.6 },
            { at: 1700, cue: "copyGiggle", volume: 0.6, semitones: -3 },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.teahouse.nope",
              left: 14,
              right: 42,
              top: 4,
              at: 700,
            },
            {
              who: "shadopus",
              line: "story.ch3.teahouse.owl",
              left: 14,
              right: 42,
              top: 18,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // Close · eye level: Wick by the kettle, its lantern going again.
      id: "lost-ones",
      panels: [
        {
          backdrop: "gardens-teahouse-close",
          width: 1,
          ms: 6000,
          props: [
            {
              picture: "gardens-table",
              front: true,
              spot: { x: 38, bottom: -12, height: 38 },
            },
          ],
          actors: [
            {
              who: "wickLit",
              pose: "idle",
              facing: "down",
              spot: { x: 38, bottom: 14, height: 48 },
            },
            {
              who: "duskveil",
              pose: "idle",
              facing: "left",
              mood: "normal",
              beats: [{ at: 4400, pose: "blink" }],
              spot: { x: 78, bottom: 7, height: 60 },
            },
            {
              ...shadopus,
              spot: { x: 57, bottom: 14, height: 42 },
            },
          ],
          cues: [
            { at: 200, cue: "flame", volume: 0.6 },
            { at: 900, cue: "cup", volume: 0.5 },
          ],
          bubbles: [
            {
              who: "wickLit",
              line: "story.ch3.wick.imWick",
              left: 4,
              right: 66,
              top: 2,
              at: 500,
            },
            {
              who: "wickLit",
              line: "story.ch3.wick.lostOnes",
              left: 20,
              right: 40,
              top: 8,
              at: 1900,
            },
            {
              who: "duskveil",
              line: "story.ch3.wick.huh",
              left: 66,
              right: 6,
              top: 16,
              at: 4700,
            },
          ],
        },
      ],
    },
    {
      // Medium · eye level: it knows. It won't say.
      id: "spoilers",
      panels: [
        {
          backdrop: "gardens-teahouse",
          width: 1,
          ms: 4600,
          props: [
            ...tables()!,
            {
              picture: "gardens-spout",
              front: true,
              soft: true,
              spot: { x: 4, bottom: -14, height: 44 },
            },
          ],
          actors: [
            matcha,
            mystowl,
            { ...oldPlum, mood: "happy" },
            shadopus,
            duskveil,
          ],
          cues: [
            { at: 100, cue: "kettle", volume: 0.7 },
            { at: 2100, cue: "cup", volume: 0.6 },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.teahouse.ask",
              left: 3,
              right: 50,
              top: 3,
              at: 500,
            },
            {
              who: "mystowl",
              line: "quips.mystowl.spoilers",
              left: 52,
              right: 12,
              top: 5,
              at: 2200,
            },
          ],
        },
      ],
    },
    {
      // The same table: singing at the door, and every cup jumps to it.
      id: "hush",
      panels: [
        {
          backdrop: "gardens-teahouse",
          width: 1,
          ms: 5400,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 4000,
          },
          props: tables(300),
          actors: [
            ...singers,
            matchaHiding,
            { ...mystowl, facing: "right" },
            { ...oldPlum, mood: "hurt" },
            shadopus,
            duskveil,
          ],
          sounds: [
            {
              text: "LA LAAA",
              x: 76,
              bottom: 60,
              tilt: 5,
              size: "loud",
              tinted: true,
              at: 300,
            },
          ],
          cues: [
            { at: 300, cue: "sour", volume: 0.8 },
            { at: 700, cue: "cup", volume: 0.8 },
            { at: 2300, cue: "sour", volume: 0.5, semitones: 3 },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.teahouse.which",
              left: 6,
              right: 70,
              top: 6,
              at: 500,
            },
            {
              who: "mystowl",
              line: "story.ch3.teahouse.hush",
              left: 28,
              right: 52,
              top: 10,
              at: 2100,
            },
            {
              who: "oldPlum",
              line: "story.ch3.teahouse.nineDays",
              left: 49,
              right: 25,
              top: 5,
              at: 3400,
            },
          ],
        },
      ],
    },
    {
      // Close: across its table, very softly.
      id: "quietly",
      panels: [
        {
          backdrop: "gardens-teahouse",
          width: 1,
          ms: 5200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3000,
          },
          props: tables(200),
          actors: [
            ...singers,
            matchaHiding,
            { ...mystowl, mood: "focus" },
            oldPlum,
            shadopus,
            duskveil,
          ],
          cues: [{ at: 200, cue: "cup", volume: 0.8 }],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch3.teahouse.oldFights",
              left: 26,
              right: 42,
              top: 3,
              at: 500,
            },
            {
              who: "mystowl",
              line: "story.ch3.teahouse.askThem",
              left: 54,
              right: 12,
              top: 8,
              at: 2600,
            },
          ],
        },
      ],
    },
  ],
};

/** T5 won: it is quiet enough for one hint. */
export const CHAPTER_3_HINT: Comic = {
  id: "ch3.hint",
  place: { after: "c3-t5" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.teahouse.hintTitle",
  pages: [
    {
      // Close · eye level.
      id: "bring-a-light",
      panels: [
        {
          backdrop: "gardens-teahouse",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 4000,
          },
          props: tables(),
          actors: [
            matcha,
            {
              ...mystowl,
              moods: [{ at: 2600, mood: "focus" }],
              mood: "happy",
            },
            { ...oldPlum, mood: "happy" },
            shadopus,
            duskveil,
          ],
          cues: [
            { at: 500, cue: "cup", volume: 0.6 },
            { at: 2600, cue: "flame", volume: 0.4 },
          ],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch3.teahouse.hint",
              left: 10,
              right: 10,
              top: 3,
              at: 700,
            },
          ],
        },
      ],
    },
  ],
};
