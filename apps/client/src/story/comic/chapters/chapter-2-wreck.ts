/** Chapter 2 after its second stage (T2): panel 5, Tidefin comes back. */
import { wearing } from "./wearing";
import { onSandPastDock, ROW } from "../backdrops/shallows-ground";
import type { ComicActor, ComicPanel, ComicProp } from "../comic-types";
import { chapter2, ORDER_ON_CHEST } from "./chapter-2";

/** Far out on the Flats: Tidefin's run, and what stands up behind it. */
const FAR_OUT = 27;
const SPLASH_AT = 3100;
/** The three who wait on the planks (5), far enough back that Coral's
 *  basket, held in front, comes down on them too: this much under Coral. */
const ON_THE_PLANKS = 16.5;
const BASKET = 6;
/** Tidefin out on the sand past them, on one line with them. */
const ON_THE_SAND = ON_THE_PLANKS;
/** The two who watched it come back (5). */
const WATCHING: ComicActor[] = [
  {
    who: "you",
    pose: "idle",
    facing: "left",
    tag: true,
    spot: { x: 60, bottom: ROW.wreck, height: 32 },
  },
  {
    who: "glacelle",
    pose: "idle",
    facing: "left",
    beats: [{ at: 2900, pose: "blink" }],
    spot: { x: 80, bottom: ROW.wreck, height: 38 },
  },
];

/** Coral's basket on the sand, beside you on every page at the Wreck. */
const pearlsAt = (x: number): ComicProp => ({
  picture: "shallows-pearls",
  spot: { x, bottom: ROW.wreck, height: 14 },
});

/** At the Wreck's anchor, Coral's pearls set down by you (5). */
const AT_THE_ANCHOR = {
  backdrop: "shallows-wreck",
  width: 1,
  camera: {
    from: { x: 4, y: 0, zoom: 1.1 },
    to: { x: 4, y: 0, zoom: 1.1 },
    ms: 1000,
  },
  props: [pearlsAt(69)],
} satisfies Partial<ComicPanel>;
/** Out of breath, and not quite looking at you. */
const BACK_ALREADY: ComicActor = {
  who: "tidefin",
  pose: "idle",
  facing: "left",
  mood: "hurt",
  has: ORDER_ON_CHEST,
  spot: { x: 34, bottom: ROW.wreck, height: 34 },
};

/** Echoes on the next wave, coming in with it from this far off (T3). */
const RIDE_IN = 26;
const RIDERS: ComicActor[] = (
  [
    ["tidefin", 77, 58],
    ["mossloth", 87, 43],
  ] as const
).map(([who, x, bottom]) => ({
  who,
  pose: "idle",
  facing: "left",
  echo: true,
  noShadow: "in the water",
  on: "the wave",
  comes: { at: 2000, ms: 500 },
  begins: { x: RIDE_IN },
  legs: [{ at: 2000, ms: 3000, to: { x: 0 } }],
  spot: { x, bottom, height: 24 },
}));

export const CHAPTER_2_WRECK = chapter2("wreck", { after: "c2-t2" }, [
  {
    // The pearls are home, in Coral's apron. Somebody is already running.
    id: "all-of-them",
    panels: [
      {
        backdrop: "shallows-dock-end",
        width: 1,
        ms: 6000,
        cues: [
          { at: 700, cue: "chime" },
          { at: 1100, cue: "wetSteps" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.1 },
          to: { x: 0, y: 0, zoom: 1.05 },
          ms: 2400,
        },
        actors: [
          {
            // Off over the Flats before anyone can thank it, with one word
            // over its shoulder.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            turns: [{ at: 2300, facing: "left" }],
            moods: [{ at: 2500, mood: "happy" }],
            begins: { x: -14, up: -3 },
            legs: [{ at: 1100, ms: 1100, to: { x: 0, up: 0 }, gait: "run" }],
            has: ORDER_ON_CHEST,
            spot: {
              x: 82,
              bottom: ON_THE_SAND,
              height: onSandPastDock(33, ON_THE_SAND),
            },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            mood: "gentle",
            spot: { x: 15, bottom: ON_THE_PLANKS, height: 33 },
          },
          {
            who: "coral",
            pose: "idle",
            facing: "down",
            mood: "happy",
            has: { picture: "shallows-apron", x: 0, up: 5, width: 48 },
            spot: { x: 33, bottom: ON_THE_PLANKS - BASKET, height: 31 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            turns: [{ at: 1500, facing: "right" }],
            mood: "gentle",
            moods: [{ at: 2700, mood: "normal" }],
            spot: { x: 50, bottom: ON_THE_PLANKS, height: 36 },
          },
        ],
        bubbles: [
          {
            who: "coral",
            line: "story.ch2.pearls.allOfThem",
            left: 3,
            right: 52,
            top: 6,
            at: 500,
          },
          {
            who: "tidefin",
            line: "story.ch2.pearls.offAlone",
            left: 56,
            right: 4,
            top: 12,
            at: 2700,
          },
        ],
      },
    ],
  },
  {
    // What it will not say: it ran ahead, alone, and the sea stood up. No
    // words.
    id: "the-wave",
    panels: [
      {
        backdrop: "shallows-flats",
        width: 1,
        ms: 4000,
        cues: [
          { at: 200, cue: "wetSteps" },
          { at: 1100, cue: "wave" },
          { at: SPLASH_AT, cue: "greatSplash" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.28 },
          to: { x: 0, y: 0, zoom: 1.12 },
          ms: 2600,
        },
        shake: { at: SPLASH_AT, strength: "strong" },
        props: [
          {
            picture: "shallows-wave",
            spot: { x: 62, bottom: FAR_OUT - 3, height: 44 },
            at: 900,
            over: 300,
            slide: { from: { x: 24, y: 0 }, at: 900, ms: 2300 },
            grow: {
              from: { x: 0.75, y: 0.12 },
              about: { x: 62, y: 100 - FAR_OUT + 3 },
              at: 900,
              ms: 1700,
            },
          },
          {
            picture: "shallows-spray",
            front: true,
            spot: { x: 43, bottom: FAR_OUT - 5, height: 44 },
            at: SPLASH_AT,
            over: 160,
            grow: {
              from: { x: 0.5, y: 0.2 },
              about: { x: 43, y: 100 - FAR_OUT + 5 },
              at: SPLASH_AT,
              ms: 380,
            },
          },
        ],
        actors: [
          {
            // Chin up; it never looks round until it is too late.
            who: "tidefin",
            pose: "idle",
            facing: "left",
            begins: { x: 34 },
            legs: [{ at: 0, ms: 2700, to: { x: 0 }, gait: "run" }],
            turns: [{ at: 2750, facing: "right" }],
            mood: "happy",
            moods: [{ at: 2700, mood: "surprised" }],
            has: ORDER_ON_CHEST,
            spot: { x: 41, bottom: FAR_OUT, height: 19 },
          },
        ],
        sounds: [
          {
            text: "SPLOOSH",
            x: 24,
            bottom: 66,
            tilt: -7,
            size: "loud",
            at: SPLASH_AT,
          },
        ],
      },
    ],
  },
  {
    // …and gave it back, at our feet, the wrong way up. No words either.
    id: "washed-up",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 2600,
        cues: [
          { at: 0, cue: "wave", volume: 0.6 },
          { at: 1500, cue: "drip" },
        ],
        camera: {
          from: { x: 4, y: 0, zoom: 1.1 },
          to: { x: 4, y: 0, zoom: 1.1 },
          ms: 1000,
        },
        props: [pearlsAt(69)],
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "dizzy",
            turned: 180,
            begins: { x: -34 },
            legs: [{ at: 100, ms: 1200, to: { x: 0 } }],
            has: ORDER_ON_CHEST,
            spot: { x: 38, bottom: ROW.wreck, height: 34 },
          },
          ...wearing(WATCHING, { you: { mood: "worried" } }),
        ],
      },
    ],
  },
  {
    // Panel 5 · medium · eye level · 3.5 s: at the Wreck's anchor.
    id: "the-scroll",
    panels: [
      {
        ...AT_THE_ANCHOR,
        ms: 3300,
        cues: [{ at: 100, cue: "trickle", volume: 0.8 }],
        actors: [
          {
            ...BACK_ALREADY,
            turns: [{ at: 900, facing: "right" }],
            mood: "ashamed",
            moods: [{ at: 2300, mood: "surprised" }],
            gazes: [{ at: 2300, gaze: "down" }],
          },
          ...wearing(WATCHING, { you: { mood: "listening" } }),
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.wreck.theScroll",
            left: 5,
            right: 34,
            top: 3,
            at: 400,
          },
          {
            who: "glacelle",
            line: "story.ch2.wreck.youHaveIt",
            left: 68,
            right: 4,
            top: 12,
            at: 2100,
          },
        ],
      },
    ],
  },
  {
    // The same panel, a breath later. The answer has a page of its own: it
    // comes from the left again, and beside the others it was read first.
    id: "obviously",
    panels: [
      {
        ...AT_THE_ANCHOR,
        ms: 2600,
        actors: [
          {
            ...BACK_ALREADY,
            facing: "right",
            turns: [{ at: 300, facing: "left" }],
            mood: "ashamed",
            moods: [{ at: 400, mood: "determined" }],
          },
          ...wearing(WATCHING, {
            you: { mood: "normal", moods: [{ at: 900, mood: "gentle" }] },
          }),
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.wreck.forNothing",
            left: 14,
            right: 34,
            top: 14,
            at: 400,
          },
        ],
      },
    ],
  },
  {
    // Its own account of it, and what comes in behind: T3.
    id: "riding-it",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 5600,
        cues: [{ at: 2200, cue: "wave", volume: 0.7 }],
        camera: {
          from: { x: 2, y: 0, zoom: 1.06 },
          to: { x: -2, y: 0, zoom: 1.06 },
          ms: 3600,
        },
        props: [
          pearlsAt(55.5),
          {
            picture: "shallows-wave",
            front: true,
            spot: { x: 83, bottom: 32, height: 34 },
            at: 2000,
            over: 500,
            slide: {
              from: { x: RIDE_IN, y: 0 },
              at: 2000,
              ms: 3000,
              asLeg: true,
            },
          },
        ],
        actors: [
          ...RIDERS,
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "determined",
            moods: [{ at: 3100, mood: "listening" }],
            beats: [{ at: 1500, pose: "blink" }],
            has: ORDER_ON_CHEST,
            spot: { x: 33, bottom: ROW.wreck, height: 34 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            tag: true,
            mood: "gentle",
            moods: [{ at: 2900, mood: "worried" }],
            turns: [{ at: 2900, facing: "right" }],
            spot: { x: 47, bottom: ROW.wreck, height: 32 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            turns: [{ at: 2300, facing: "right" }],
            moods: [{ at: 2300, mood: "worried" }],
            spot: { x: 64, bottom: ROW.wreck, height: 38 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.wreck.letItWin",
            from: 2,
            left: 5,
            right: 40,
            top: 4,
            at: 500,
          },
          {
            who: "glacelle",
            line: "story.ch2.wreck.riding",
            left: 8,
            right: 33,
            top: 18,
            at: 3000,
          },
        ],
      },
    ],
  },
]);
