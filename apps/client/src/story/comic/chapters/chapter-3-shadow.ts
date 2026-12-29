/**
 * Chapter 3, panels 10 to 13a of docs/story/chapter-3.md on
 * claude/story-design: after its Keeper. By the light of one lantern
 * Inkpurr learns which one it is; then every lantern in the garden catches
 * and the yard gives back its note. Panel 11 is the quiet one: no joke, no
 * lettered sound. Panel 13a has no words: something in the dark hums back.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";
import { noteBack } from "../hum-so-far";
import { HUM_IN_THE_DARK, KEEPER_NOTES } from "../cues/notes";

/** Where the hung lantern is, percent of the panel: everybody in its light
 *  has one shadow, away from it. A copy has none. */
const LANTERN = 32;

/** The real one, in that light: the only cat with a shadow. */
const inkpurr = {
  who: "inkpurr",
  pose: "sit",
  lamp: LANTERN,
  clearShadow: true,
  // (That one starts at its foot: a second would lie on its lit side.)
  noShadow: "painted",
} satisfies Partial<ComicActor>;

/** The two rows of panel 12: the friends round the real one, and the copies
 *  behind them, before the back post's foot. */
const FRONT = 15;
const BACK = 24;
/** Where the real one stands in it. */
const HOME = 40;

/** One of the three copies: out of its shadow, `at` ms on, or there already. */
const copy = (x: number, at?: number): ComicActor => ({
  who: "inkpurrCopy",
  pose: "idle",
  facing: "left",
  mood: "happy",
  noShadow: "a copy",
  ...(at !== undefined && {
    comes: { at, ms: 260 },
    begins: { up: -6 },
    legs: [{ at, ms: 300, to: { up: 0 } }],
  }),
  spot: { x, bottom: BACK, height: 15 },
});

/** One of them again, going home: into the real one's shadow, `at` ms on. */
const goesHome = (x: number, at: number): ComicActor => ({
  ...copy(HOME),
  spot: { ...copy(HOME).spot, bottom: FRONT },
  begins: { x: x - HOME, up: BACK - FRONT },
  legs: [{ at, ms: 900, to: { x: 0, up: 0 } }],
  leaves: { at: at + 450, ms: 450 },
});

/** Panel 12's shot and who stands in it, for the two pages it takes. */
const AT_ITS_FEET = {
  backdrop: "gardens-yard-hung",
  width: 1,
  camera: {
    from: { x: -2, y: -6.5, zoom: 1.14 },
    to: { x: -2, y: -6.5, zoom: 1.14 },
    ms: 4000,
  },
} satisfies Partial<ComicPanel>;
const FRIENDS: ComicActor[] = [
  {
    ...inkpurr,
    facing: "down",
    mood: "normal",
    beats: [{ at: 3000, pose: "blink" }],
    spot: { x: HOME, bottom: FRONT, height: 17 },
  },
  {
    who: "shadopus",
    lamp: LANTERN,
    pose: "idle",
    facing: "right",
    spot: { x: 20, bottom: FRONT, height: 32 },
  },
  {
    who: "duskveil",
    lamp: LANTERN,
    pose: "idle",
    facing: "left",
    emptyHands: true,
    // (Clear of the yard's right post on every phone.)
    spot: { x: 81, bottom: FRONT, height: 34 },
  },
  {
    who: "you",
    lamp: LANTERN,
    pose: "idle",
    facing: "left",
    tag: true,
    // (Room for the third copy's tail, whatever the language.)
    spot: { x: 73, bottom: FRONT, height: 33 },
  },
];

export const CHAPTER_3_SHADOW: Comic = {
  id: "ch3.shadow",
  place: { after: "c3-t8" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.shadow.title",
  pages: [
    {
      id: "which-one",
      panels: [
        {
          // Panel 10 · wide · high angle · 4.5 s.
          backdrop: "gardens-yard-hung",
          width: 1,
          ms: 4500,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 1, y: -6, zoom: 1.18 },
            ms: 4000,
          },
          actors: [
            {
              ...inkpurr,
              facing: "down",
              mood: "hurt",
              spot: { x: 42, bottom: 18, height: 16.6 },
            },
            {
              who: "duskveil",
              lamp: LANTERN,
              pose: "idle",
              facing: "left",
              emptyHands: true,
              spot: { x: 57, bottom: 18, height: 34 },
            },
            {
              who: "you",
              lamp: LANTERN,
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 68, bottom: 18, height: 33 },
            },
            {
              who: "shadopus",
              lamp: LANTERN,
              pose: "idle",
              facing: "left",
              spot: { x: 80, bottom: 18, height: 32 },
            },
          ],
          cues: [{ at: 1400, cue: "breath" }],
          bubbles: [
            {
              who: "inkpurr",
              line: "story.ch3.shadow.whichWasI",
              voice: "whisper",
              left: 14,
              right: 50,
              top: 24,
              at: 1600,
            },
          ],
        },
      ],
    },
    {
      // Close · eye level: what happened to it, in its own small words.
      id: "a-spare-me",
      panels: [
        {
          backdrop: "gardens-yard-hung",
          width: 1,
          ms: 6400,
          camera: {
            // (Near enough that nobody else is in it.)
            from: { x: 40, y: -43, zoom: 2.02 },
            to: { x: 40, y: -44, zoom: 2.06 },
            ms: 6000,
          },
          actors: [
            {
              ...inkpurr,
              facing: "down",
              mood: "hurt",
              beats: [{ at: 3400, pose: "blink" }],
              spot: { x: 42, bottom: 18.9, height: 18.6 },
            },
          ],
          cues: [{ at: 0, cue: "flame", volume: 0.5 }],
          bubbles: [
            {
              who: "inkpurr",
              line: "story.ch3.shadow.runny",
              voice: "whisper",
              left: 16,
              right: 44,
              top: 4,
              at: 500,
            },
            {
              who: "inkpurr",
              line: "story.ch3.shadow.spareMe",
              voice: "whisper",
              left: 20,
              right: 40,
              top: 20,
              at: 2100,
            },
            {
              who: "inkpurr",
              line: "story.ch3.shadow.lightsOut",
              voice: "whisper",
              left: 20,
              right: 42,
              top: 41,
              at: 4000,
            },
          ],
        },
      ],
    },
    {
      id: "thats-you",
      panels: [
        {
          // Panel 11 · close · eye level · 6 s: the quiet one.
          backdrop: "gardens-yard-hung",
          width: 1,
          ms: 6000,
          camera: {
            // (Low: the moon stays over the picture, clear of the words.)
            from: { x: 15, y: -13.5, zoom: 1.31 },
            to: { x: 15, y: -14.5, zoom: 1.33 },
            ms: 5000,
          },
          actors: [
            {
              ...inkpurr,
              facing: "down",
              moods: [{ at: 3200, mood: "normal" }],
              mood: "hurt",
              spot: { x: 42, bottom: 18, height: 17 },
            },
            {
              who: "duskveil",
              lamp: LANTERN,
              pose: "sit",
              facing: "right",
              emptyHands: true,
              spot: { x: 26, bottom: 18, height: 28 },
            },
            {
              who: "you",
              lamp: LANTERN,
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 68, bottom: 18, height: 33 },
            },
          ],
          cues: [{ at: 0, cue: "flame", volume: 0.6 }],
          bubbles: [
            {
              who: "duskveil",
              line: "story.ch3.shadow.copiesDont",
              left: 12,
              right: 58,
              top: 22,
              at: 800,
            },
            {
              who: "duskveil",
              line: "story.ch3.shadow.thatsYou",
              left: 30,
              right: 42,
              top: 30,
              at: 2200,
            },
          ],
          caption: "story.ch3.shadow.allAlong",
          captionAt: 4400,
        },
      ],
    },
    {
      // Medium · eye level: Shadopus asks the one with eyes everywhere.
      id: "eyes-everywhere",
      panels: [
        {
          ...AT_ITS_FEET,
          ms: 4600,
          actors: [copy(47.5, 200), copy(54, 500), copy(60.5, 800), ...FRIENDS],
          cues: [{ at: 200, cue: "pops" }],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.shadow.whatMakes",
              left: 14,
              right: 50,
              top: 2,
              at: 1200,
            },
            {
              who: "inkpurrCopy",
              from: 2,
              line: "story.ch3.shadow.looked",
              left: 58,
              right: 18,
              top: 14,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Panel 12 · the same: one sentence between the three of them.
      id: "hides-better",
      panels: [
        {
          ...AT_ITS_FEET,
          ms: 4000,
          actors: [copy(47.5), copy(54), copy(60.5), ...FRIENDS],
          bubbles: [
            {
              who: "inkpurrCopy",
              from: 0,
              // (This one and the next well to the left: the third stays over
              // its copy, not over you, in Spanish too.)
              line: "story.ch3.shadow.whatever",
              left: 22,
              right: 56,
              top: 21,
              at: 500,
            },
            {
              who: "inkpurrCopy",
              from: 1,
              line: "story.ch3.shadow.hidesBetter",
              left: 33,
              right: 46,
              top: 3,
              at: 1500,
            },
            {
              who: "inkpurrCopy",
              from: 2,
              line: "story.ch3.shadow.veryGood",
              left: 50,
              right: 31,
              top: 23,
              at: 2500,
            },
          ],
        },
      ],
    },
    {
      // The same: what the three of them were for.
      id: "no-need-to-hide",
      panels: [
        {
          ...AT_ITS_FEET,
          ms: 3000,
          actors: [copy(47.5), copy(54), copy(60.5), ...FRIENDS],
          bubbles: [
            {
              who: "inkpurrCopy",
              from: 1,
              line: "story.ch3.shadow.noNeedToHide",
              left: 46,
              right: 20,
              top: 12,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // Close · eye level: back into its shadow, one by one. One Inkpurr.
      id: "one-inkpurr",
      panels: [
        {
          backdrop: "gardens-yard-hung",
          width: 1,
          ms: 4600,
          camera: {
            // (Near enough that nobody else is in it.)
            from: { x: 6, y: -39, zoom: 1.84 },
            to: { x: 8, y: -42, zoom: 1.92 },
            ms: 3600,
          },
          actors: [
            goesHome(47.5, 600),
            goesHome(54, 1000),
            goesHome(60.5, 1400),
            {
              ...inkpurr,
              facing: "down",
              mood: "normal",
              moods: [{ at: 1900, mood: "happy" }],
              spot: { x: HOME, bottom: FRONT, height: 17 },
            },
          ],
          cues: [{ at: 600, cue: "pops", semitones: -4, volume: 0.7 }],
          bubbles: [
            {
              who: "inkpurr",
              line: "story.ch3.shadow.meNow",
              voice: "whisper",
              left: 26,
              right: 44,
              top: 16,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      id: "mi",
      panels: [
        {
          // Panel 13 · establishing · eye level · 6.5 s: the note.
          backdrop: "gardens-wide-catch",
          width: 1,
          ms: 6500,
          camera: {
            from: { x: -12, y: -4, zoom: 1.55 },
            to: { x: 0, y: 6, zoom: 1.12 },
            ms: 3000,
          },
          props: [
            {
              picture: "gardens-eight-arms",
              spot: { x: 62, bottom: 30.5, height: 30 },
            },
            {
              picture: "gardens-rail",
              front: true,
              spot: { x: 50, bottom: 1, height: 17 },
            },
          ],
          actors: [
            {
              who: "shadopus",
              pose: "idle",
              facing: "down",
              mood: "happy",
              spot: { x: 62, bottom: 30.5, height: 23 },
            },
            {
              who: "inkpurr",
              pose: "idle",
              facing: "down",
              // (No `light`: that shadow lies on a floor, and would run down
              // the wall's face.)
              on: "the garden's wall",
              spot: { x: 21.5, bottom: 72, height: 14 },
            },
          ],
          sounds: [
            {
              text: { line: "story.ch3.note.mi" },
              x: 30,
              bottom: 40,
              tilt: -5,
              size: "loud",
              at: 2800,
            },
          ],
          cues: [
            { at: 400, cue: "lanternCatch" },
            { at: 950, cue: "lanternCatch", semitones: 2, volume: 0.9 },
            { at: 1500, cue: "lanternCatch", semitones: 4, volume: 0.8 },
            { at: 2800, cue: "keeperNote", semitones: KEEPER_NOTES.mi },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.note.witnesses",
              left: 36,
              right: 4,
              top: 23,
              at: 1400,
            },
          ],
          caption: "story.ch3.note.oneShadow",
          captionAt: 5000,
        },
      ],
    },
    noteBack({ tuned: 3, line: "story.ch3.noteBack" }),
    {
      id: "in-the-dark",
      panels: [
        {
          // Panel 13a · in the dark · 5 s. Something hears it, and tries it.
          backdrop: "black",
          width: 1,
          ms: 5000,
          actors: [],
          sounds: [
            {
              text: { line: "story.ch3.note.mi" },
              x: 46,
              bottom: 70,
              tilt: -4,
              size: "soft",
              at: 300,
              drift: true,
            },
            {
              text: "mm~",
              x: 40,
              bottom: 46,
              tilt: -5,
              size: "soft",
              at: 1200,
              until: 1900,
            },
            {
              text: "mm~",
              x: 48,
              bottom: 47,
              tilt: 3,
              size: "soft",
              at: 2000,
              until: 2550,
            },
            {
              text: "MM~",
              x: 43,
              bottom: 43,
              tilt: -8,
              size: "loud",
              at: 2600,
              until: 3000,
            },
            {
              text: "tok",
              x: 55,
              bottom: 40,
              tilt: 9,
              size: "soft",
              at: 3000,
              until: 3700,
              lingers: true,
            },
          ],
          cues: [
            {
              at: 0,
              cue: "keeperNote",
              semitones: KEEPER_NOTES.mi,
              volume: 0.25,
            },
            { at: 1200, cue: "mm", semitones: 2, volume: HUM_IN_THE_DARK },
            {
              at: 2000,
              cue: "mm",
              semitones: KEEPER_NOTES.mi,
              volume: HUM_IN_THE_DARK,
            },
            {
              at: 2600,
              cue: "mm",
              semitones: KEEPER_NOTES.mi + 12,
              volume: 2 * HUM_IN_THE_DARK,
              cutAfter: 400,
            },
            { at: 3000, cue: "tinyBump" },
          ],
        },
      ],
    },
  ],
};
