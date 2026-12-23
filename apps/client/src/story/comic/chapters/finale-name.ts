/**
 * The finale after the bump (docs/story/finale.md, panel 18, with F8 and F9
 * of docs/story/read-through/finale.md on claude/story-read-through): two old
 * friends with something in their eyes, a sprout that has stopped pointing,
 * and what they call it.
 */
import type { ComicActor, ComicPage } from "../comic-types";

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
          noShadow: true,
          spot: { x: 46, bottom: 34, height: 29 },
        },
        {
          // Awake, both eyes, standing up straight.
          who: "terradon",
          pose: "idle",
          facing: "right",
          mood: "happy",
          spot: { x: 14, bottom: 14, height: 56 },
        },
        {
          who: "cragmuff",
          pose: "idle",
          facing: "left",
          spot: { x: 89, bottom: 13, height: 48 },
        },
        {
          who: "wombolder",
          pose: "idle",
          facing: "up",
          legs: [
            { at: SOB, ms: 260, to: { up: 1.8 } },
            { at: SOB + 260, ms: 340, to: { up: 0 } },
          ],
          spot: { x: 72, bottom: 9, height: 41 },
        },
        {
          who: "you",
          pose: "sit",
          facing: "right",
          mood: "happy",
          spot: { x: 36, bottom: 6, height: 40 },
        },
        {
          who: "fawnfare",
          pose: "sit",
          mood: "happy",
          facing: "left",
          ...TUNED,
          spot: { x: 58, bottom: 6, height: 33 },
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
  noShadow: true,
  spot: { x, bottom: 33, height },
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
        cues: [{ at: 400, cue: "mm", semitones: 4, cutAfter: 700 }],
        actors: [
          leansIn("snoozaku", 44, 24, 5),
          leansIn("inkpurr", 62.5, 24, -7),
          {
            who: "wombolder",
            pose: "idle",
            facing: "right",
            spot: { x: 13, bottom: 9, height: 47 },
          },
          {
            who: "cindrake",
            pose: "idle",
            facing: "right",
            mood: "happy",
            beats: [{ at: 2700, pose: "victory" }],
            spot: { x: 31, bottom: 10, height: 42 },
          },
          {
            // Dizzy still, and humming its own note to itself.
            who: "fawnfare",
            pose: "sit",
            facing: "left",
            mood: "happy",
            ...TUNED,
            spot: { x: 57, bottom: 7, height: 34 },
          },
          {
            who: "prismell",
            pose: "idle",
            facing: "left",
            spot: { x: 84, bottom: 9, height: 54 },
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
            left: 28,
            right: 52,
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
        cues: [{ at: 5200, cue: "mm", semitones: 4 }],
        actors: [
          leansIn("tidelotl", 62, 25, -6),
          leansIn("lumiwick", 36, 25, 6),
          {
            who: "fawnfare",
            pose: "sit",
            facing: "left",
            mood: "normal",
            // That one. It likes that one.
            moods: [{ at: 4600, mood: "happy" }],
            ...TUNED,
            spot: { x: 74, bottom: 7, height: 44 },
          },
          {
            who: "crackle",
            pose: "idle",
            facing: "right",
            spot: { x: 15, bottom: 13, height: 40 },
          },
          {
            who: "fizz",
            pose: "idle",
            facing: "right",
            mood: "happy",
            beats: [{ at: 2600, pose: "victory" }],
            spot: { x: 36, bottom: 12, height: 41 },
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
            left: 4,
            right: 74,
            top: 8,
            at: 700,
          },
          {
            who: "fizz",
            line: "story.finale.fanFawnFawnfare",
            left: 27,
            right: 42,
            top: 6,
            voice: "shout",
            at: 2600,
          },
        ],
      },
    ],
  },
];
