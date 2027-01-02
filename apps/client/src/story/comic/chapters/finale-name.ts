/**
 * The finale after the bump (docs/story/finale.md, panel 18, with F8 and F9
 * of docs/story/read-through/finale.md on claude/story-read-through): two old
 * friends with something in their eyes, a sprout that has stopped pointing,
 * and what they call it.
 */
import type { ComicActor, ComicPage } from "../comic-types";
import { HMMM } from "../cues/notes";
import { HALL_ROW, JUST_OFF } from "./hall-rows";

/** Its coat is the tuned one from the first moment on. */
export const TUNED = { changes: { at: -1, ms: 1 } } as const;

/** Wombolder's back: its shoulders go up and down, once. */
const SOB = 5200;
/** Pangrove's sprout opens a leaf, after the last word. */
const LEAF = { at: 8600, ms: 900 };

/** Two who were there at the start, and the one it was all about. */
export const DIRT_IN_MY_EYE: ComicPage = {
  id: "dirt-in-my-eye",
  panels: [
    {
      // Panel 18 · medium · eye level · you on the ground opposite it, the
      // way you and Wombolder sat in chapter 1's panel 4.
      backdrop: "root-seven",
      width: 1,
      ms: 10000,
      lamp: { from: 1 },
      actors: [
        {
          who: "pangrove",
          pose: "idle",
          facing: "left",
          has: {
            picture: "sprout-leaf",
            x: 0.5,
            up: 45,
            width: 21,
            grows: true,
          },
          changes: LEAF,
          spot: { x: 49.5, bottom: HALL_ROW.far, height: 28 },
        },
        {
          // Awake, both eyes, standing up straight.
          who: "terradon",
          pose: "idle",
          facing: "right",
          mood: "happy",
          spot: { x: 14, bottom: HALL_ROW.near, height: 54 },
        },
        {
          who: "cragmuff",
          pose: "idle",
          facing: "left",
          spot: { x: 89, bottom: HALL_ROW.near, height: 52 },
        },
        {
          who: "wombolder",
          pose: "idle",
          facing: "up",
          legs: [
            { at: SOB, ms: 260, to: { up: 1.8 } },
            { at: SOB + 260, ms: 340, to: { up: 0 } },
          ],
          spot: { x: 72, bottom: HALL_ROW.near, height: 43 },
        },
        {
          who: "you",
          pose: "sit",
          facing: "right",
          mood: "happy",
          spot: { x: 40, bottom: HALL_ROW.near, height: 40 },
        },
        {
          who: "fawnfare",
          pose: "sit",
          mood: "happy",
          facing: "left",
          ...TUNED,
          spot: { x: 58, bottom: HALL_ROW.near, height: 28 },
        },
      ],
      bubbles: [
        {
          who: "terradon",
          line: "story.finale.sameNoteHigher",
          left: 2,
          right: 70,
          top: 5,
          at: 800,
        },
        {
          who: "terradon",
          line: "story.finale.seedToAMountain",
          left: 18,
          right: 56,
          top: 5,
          at: 2800,
        },
        {
          who: "wombolder",
          line: "story.finale.dirtInMyEye",
          left: 60,
          right: 24,
          top: 7,
          at: 5400,
        },
        {
          who: "cragmuff",
          line: "story.finale.soHaveI",
          left: 78,
          right: 2,
          top: 12,
          at: 7600,
        },
      ],
    },
  ],
};

/** A Keeper behind them, leaning in to see: a still of the hall's own. */
const leansIn = (
  who: ComicActor["who"],
  x: number,
  height: number,
  lean: number,
): ComicActor => ({
  who,
  pose: "idle",
  facing: lean > 0 ? "right" : "left",
  lean,
  layer: "mid",
  spot: { x, bottom: HALL_ROW.far, height },
});

/** F9, over two pages: nobody has a name for it; the Twins disagree on one. */
export const WHAT_DO_WE_CALL_IT: readonly ComicPage[] = [
  {
    id: "what-do-we-call-it",
    panels: [
      {
        backdrop: "root-seven",
        width: 1,
        ms: 8200,
        lamp: { from: 1 },
        cues: [{ at: 400, cue: "fawnToItself" }],
        actors: [
          leansIn("snoozaku", 50, 24, 5),
          leansIn("inkpurr", 61, 24, -7),
          {
            who: "wombolder",
            pose: "idle",
            facing: "right",
            spot: { x: 11, bottom: HALL_ROW.near, height: 48 },
          },
          {
            who: "cindrake",
            pose: "idle",
            facing: "right",
            mood: "happy",
            beats: [{ at: 2700, pose: "victory" }],
            spot: { x: 26.5, bottom: HALL_ROW.near, height: 45 },
          },
          {
            who: "you",
            pose: "sit",
            facing: "right",
            mood: "happy",
            spot: { x: 41.5, bottom: HALL_ROW.near, height: 40 },
          },
          {
            // Dizzy still, and humming its own note to itself.
            who: "fawnfare",
            pose: "sit",
            facing: "left",
            mood: "happy",
            ...TUNED,
            spot: { x: 57, bottom: HALL_ROW.near, height: 29 },
          },
          {
            who: "prismell",
            pose: "idle",
            facing: "left",
            spot: { x: 84, bottom: HALL_ROW.near, height: 54 },
          },
        ],
        bubbles: [
          {
            who: "wombolder",
            line: "story.finale.whatDoWeCallIt",
            left: 2,
            right: 72,
            top: 6,
            at: 700,
          },
          {
            who: "cindrake",
            line: "story.finale.cindrakeTwo",
            left: 23,
            right: 57,
            top: 13,
            at: 2700,
          },
          {
            who: "prismell",
            line: "story.finale.needsAnEntrance",
            left: 58,
            right: 8,
            top: 5,
            at: 4600,
          },
        ],
      },
    ],
  },
  {
    id: "fan-fawn-fawnfare",
    panels: [
      {
        backdrop: "root-seven",
        width: 1,
        ms: 7200,
        lamp: { from: 1 },
        shake: { at: 2600, strength: "light" },
        // Its happiest word: it is no longer hiding.
        cues: [{ at: 5200, cue: "fawnLovesIt", volume: HMMM }],
        actors: [
          leansIn("tidelotl", 60, 27, -6),
          leansIn("lumiwick", 31.5, 27, 6),
          {
            who: "fawnfare",
            pose: "sit",
            facing: "left",
            mood: "normal",
            // That one. It likes that one.
            moods: [{ at: 4600, mood: "happy" }],
            ...TUNED,
            spot: { x: 74, bottom: HALL_ROW.near, height: 37.5 },
          },
          {
            who: "you",
            pose: "sit",
            facing: "left",
            // (Its face clear of the light that drifts in the hall, and it
            // of Fizz's bubble.)
            spot: { x: 49, bottom: HALL_ROW.near, height: 40 },
          },
          {
            who: "crackle",
            pose: "idle",
            facing: "right",
            floats: JUST_OFF,
            spot: { x: 12, bottom: HALL_ROW.near, height: 42 },
          },
          {
            who: "fizz",
            pose: "idle",
            facing: "right",
            mood: "happy",
            beats: [{ at: 2600, pose: "victory" }],
            floats: JUST_OFF,
            spot: { x: 32, bottom: HALL_ROW.near, height: 43 },
          },
        ],
        sounds: [
          {
            text: "HMMM!",
            x: 70,
            bottom: 62,
            tilt: 4,
            size: "loud",
            at: 5200,
          },
        ],
        bubbles: [
          {
            who: "crackle",
            line: "story.finale.itsAFawn",
            left: 1,
            right: 82,
            top: 8,
            at: 700,
          },
          {
            who: "fizz",
            line: "story.finale.fanFawnFawnfare",
            left: 14,
            right: 60,
            top: 6,
            voice: "shout",
            at: 2600,
          },
        ],
      },
    ],
  },
];
