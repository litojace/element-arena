/**
 * Chapter 2's last pages: panels 14 to 16, its note, what answers it in the
 * dark, and the cliffhanger; then what comes next (chapter-2-ending.ts).
 */
import { nextChapterPage } from "../comic-caption";
import type { ComicActor, ComicPage, PictureProp } from "../comic-types";
import { noteBack } from "../hum-so-far";
import type { PictureTiming } from "../timed-picture";
import { HUM_IN_THE_DARK, KEEPER_NOTES } from "../cues/notes";

/** The three of them on the idol's crown, looking over the water (16). */
const LOOKING_EAST: ComicActor[] = [
  {
    who: "glacelle",
    pose: "idle",
    facing: "right",
    spot: { x: 28, bottom: 16, height: 29 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "right",
    tag: true,
    spot: { x: 40, bottom: 13, height: 28 },
  },
  {
    who: "tidefin",
    pose: "idle",
    facing: "right",
    spot: { x: 57, bottom: 13, height: 36 },
  },
];

/** On the boardwalk at tea time, looking out at the tide (14). */
const EVERYBODY: ComicActor[] = [
  { who: "coral", pose: "idle", facing: "down", x: 76, height: 19 },
  { who: "snowball", pose: "idle", facing: "left", x: 84.5, height: 14 },
  { who: "bosun", pose: "idle", facing: "left", x: 92, height: 17 },
  { who: "puddle", pose: "victory", facing: "right", x: 17, height: 16 },
  { who: "flurry", pose: "victory", facing: "right", x: 25, height: 18 },
  { who: "glacelle", pose: "idle", facing: "right", x: 34, height: 29 },
  { who: "you", pose: "idle", facing: "right", x: 44, height: 27, tag: true },
  { who: "tidelotl", pose: "idle", facing: "down", x: 54.5, height: 27 },
  { who: "tidefin", pose: "idle", facing: "left", x: 65, height: 29 },
].map(({ x, height, ...who }) => ({
  ...(who as Pick<ComicActor, "who" | "pose" | "facing" | "tag">),
  mood: "happy",
  spot: { x, bottom: 15, height },
}));

/** Somebody's, in the dark: soft, and no more to be seen of them. */
const faintLight = ({
  height,
  ...when
}: { height: number } & PictureTiming): PictureProp => ({
  picture: "shallows-glow",
  soft: true,
  spot: { x: 50, bottom: 42 - height / 2, height },
  over: 700,
  ...when,
});

export const NIGHT: ComicPage[] = [
  {
    // Panel 14 · establishing · eye level · 5 s: tea time, on time.
    id: "on-time",
    panels: [
      {
        backdrop: "shallows-evening",
        width: 1,
        ms: 5400,
        cues: [
          { at: 500, cue: "teaBell" },
          {
            at: 1000,
            cue: "keeperNote",
            semitones: KEEPER_NOTES.re,
          },
        ],
        camera: {
          from: { x: 0, y: 1, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 3000,
        },
        props: [
          {
            picture: "shallows-boat",
            spot: { x: 21, bottom: 27, height: 21 },
            motion: { kind: "bob", at: 0 },
            front: true,
          },
        ],
        actors: [
          {
            who: "barnacle",
            pose: "idle",
            facing: "down",
            noShadow: true,
            spot: { x: 21, bottom: 35, height: 17 },
          },
          ...EVERYBODY,
        ],
        sounds: [
          { text: "DING", x: 25, bottom: 62, tilt: -8, size: "soft", at: 520 },
          {
            text: { line: "story.ch2.tide.note" },
            x: 61,
            bottom: 62,
            tilt: 5,
            size: "loud",
            at: 1050,
          },
        ],
        caption: "story.ch2.tide.rightOnTime",
        captionAt: 3400,
      },
    ],
  },
  noteBack({ tuned: 2, line: "story.ch2.noteBack" }),
  {
    // Panel 14a · in the dark · 5 s: something tries the note, and a small
    // light, as weak as its hum, comes up with it.
    id: "in-the-dark",
    panels: [
      {
        backdrop: "black",
        width: 1,
        ms: 5200,
        cues: [
          {
            at: 300,
            cue: "keeperNote",
            semitones: KEEPER_NOTES.re,
            volume: 0.3,
          },
          {
            at: 1600,
            cue: "mm",
            semitones: -0.5,
            cutAfter: 300,
            volume: HUM_IN_THE_DARK,
          },
          {
            at: 3400,
            cue: "mm",
            semitones: -0.15,
            volume: HUM_IN_THE_DARK,
          },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1 },
          to: { x: 0, y: 0, zoom: 1 },
          ms: 1000,
        },
        props: [
          faintLight({ at: 1500, until: 2300, height: 26 }),
          faintLight({ at: 3300, height: 40 }),
        ],
        actors: [],
        sounds: [
          {
            text: { line: "story.ch2.tide.note" },
            x: 46,
            bottom: 70,
            tilt: 3,
            size: "soft",
            at: 300,
            drift: true,
          },
          {
            text: "mm~",
            x: 46,
            bottom: 42,
            tilt: -12,
            size: "soft",
            at: 1600,
            drift: true,
          },
          {
            text: "mm~",
            x: 47,
            bottom: 44,
            tilt: -3,
            size: "soft",
            // This one nearly has it, and stays: the page is never empty.
            at: 3400,
          },
        ],
      },
    ],
  },
  {
    // Panel 15 · medium · high angle: the bottle on the bottom step.
    id: "bottle",
    panels: [
      {
        backdrop: "shallows-idol-steps",
        width: 1,
        ms: 2600,
        cues: [
          { at: 300, cue: "glassDrip" },
          { at: 1900, cue: "cork" },
        ],
        camera: {
          from: { x: -2, y: 5, zoom: 1.12 },
          to: { x: 4, y: -7, zoom: 1.3 },
          ms: 1700,
        },
        actors: [
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            spot: { x: 66, bottom: 22, height: 36 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 56, bottom: 15, height: 34 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "focus",
            has: {
              picture: "shallows-bottle",
              // In its belt, under its arm, the paper in it showing.
              x: 7,
              up: -3,
              width: 13,
              tilt: 48,
              tucked: true,
            },
            spot: { x: 38, bottom: 13, height: 38 },
          },
        ],
        caption: "story.ch2.night.washedIn",
        captionAt: 900,
      },
    ],
  },
  {
    // …and then all the way in, on the paper that was in it.
    id: "note-to-self",
    panels: [
      {
        backdrop: "shallows-idol-note",
        width: 1,
        ms: 4600,
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 2000,
        },
        props: [
          {
            picture: "shallows-letter",
            spot: { x: 50, bottom: 3, height: 66 },
            words: {
              line: "story.ch2.night.noteToSelf",
              at: 500,
              left: 9,
              top: 12,
              width: 78,
              height: 64,
            },
          },
        ],
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "focus",
            noShadow: true,
            spot: { x: 13, bottom: -26, height: 78 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            noShadow: true,
            spot: { x: 88, bottom: -26, height: 78 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.night.likeItNaps",
            left: 3,
            right: 46,
            top: 5,
            at: 2600,
          },
          {
            who: "glacelle",
            line: "story.ch2.night.bothWays",
            left: 58,
            right: 3,
            top: 5,
            at: 4000,
          },
        ],
      },
    ],
  },
  {
    // From the idol's crown, east, while every lantern still burns there.
    id: "what-gardener",
    panels: [
      {
        backdrop: "shallows-idol-top-lit",
        width: 1,
        ms: 6400,
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 2400,
        },
        actors: LOOKING_EAST.map((a) =>
          a.who === "tidefin"
            ? {
                ...a,
                facing: "left",
                turns: [{ at: 2900, facing: "right" }],
                moods: [{ at: 4200, mood: "happy" }],
              }
            : a,
        ),
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.night.whatGardener",
            left: 52,
            right: 14,
            top: 3,
            at: 500,
          },
          {
            who: "glacelle",
            line: "story.ch2.night.overThere",
            left: 3,
            right: 52,
            top: 22,
            at: 2000,
          },
          {
            who: "tidefin",
            line: "story.ch2.night.easy",
            left: 50,
            right: 3,
            top: 31,
            at: 4200,
          },
        ],
      },
    ],
  },
  {
    // Panel 16 · wide · eye level · 5 s: the garden goes dark.
    id: "went-dark",
    panels: [
      {
        backdrop: "shallows-idol-top",
        width: 1,
        ms: 5800,
        cues: [{ at: 4300, cue: "hum", volume: 0.5 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1000,
        },
        actors: LOOKING_EAST,
        caption: "story.ch2.night.wentDark",
        captionAt: 4200,
      },
    ],
  },
  {
    // Who goes, and who stays: Tidefin at the oars, a hand out to you.
    id: "who-stays",
    panels: [
      {
        backdrop: "shallows-night-boat",
        width: 1,
        ms: 8200,
        cues: [
          { at: 200, cue: "lap", volume: 0.8 },
          { at: 3300, cue: "longBubble", volume: 0.6 },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 2, y: 0, zoom: 1.08 },
          ms: 6000,
        },
        props: [
          {
            picture: "shallows-boat-night",
            spot: { x: 17, bottom: 9, height: 33 },
            front: true,
          },
          {
            picture: "shallows-afloat-night",
            spot: { x: 41, bottom: -1, height: 15 },
            front: true,
          },
        ],
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "normal",
            moods: [{ at: 6200, mood: "happy" }],
            holds: [{ at: 6000, pose: "wave" }],
            noShadow: true,
            spot: { x: 15, bottom: 25, height: 35 },
          },
          {
            // In to its chin, as small as a king can look.
            who: "tidelotl",
            pose: "idle",
            facing: "left",
            mood: "focus",
            moods: [{ at: 4500, mood: "hurt" }],
            light: 0.5,
            noShadow: true,
            spot: { x: 41, bottom: 1, height: 35 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            tag: true,
            turns: [{ at: 6400, facing: "left" }],
            spot: { x: 58, bottom: 15, height: 32 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            mood: "happy",
            spot: { x: 75, bottom: 17, height: 37 },
          },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.night.longerSlide",
            left: 40,
            right: 3,
            top: 8,
            at: 600,
          },
          {
            who: "tidelotl",
            line: "story.ch2.night.comeBack",
            left: 28,
            right: 30,
            top: 34,
            at: 3500,
          },
          {
            who: "tidefin",
            line: "story.ch2.night.coming",
            left: 5,
            right: 70,
            top: 20,
            at: 6300,
          },
        ],
      },
    ],
  },
  // What comes next: chapter 3's Keeper, only its shape.
  nextChapterPage(3, {
    backdrop: "close",
    element: "shadow",
    width: 1,
    ms: 2500,
    camera: {
      from: { x: 0, y: 0, zoom: 1.02 },
      to: { x: 0, y: 0, zoom: 1.08 },
      ms: 2500,
    },
    props: [
      { picture: "inkpurr-shape", spot: { x: 50, bottom: 6, height: 68 } },
    ],
    actors: [],
  }),
];
