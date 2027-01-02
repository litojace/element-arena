/**
 * The finale after its fourth stage (docs/story/finale.md on
 * claude/story-design, "After T4", with F17 of
 * docs/story/read-through/finale.md on claude/story-read-through): seven
 * notes and a gap, somebody too shy to fill it, and your line.
 */
import { NOBODY_LOOK } from "./finale-nobody-look";
import { HALL_ROW } from "./hall-rows";
import type { Comic, ComicActor } from "../comic-types";

/** Chapter 1's panel 3a: the camera, and where each of them stands in it. */
const OVER_YOUR_SHOULDER = {
  camera: {
    from: { x: 0, y: 0, zoom: 1.03 },
    to: { x: 0, y: 0, zoom: 1.05 },
    ms: 3000,
  },
  // (A little left of there: the hall's light hangs in the middle.)
  you: { x: 17.5, bottom: -34, height: 92 },
  whoSpeaks: { x: 62, bottom: HALL_ROW.mid },
} as const;

/** Halcyra walks the whole way across to it, then goes down on its knees. */
const CROSSES = { from: -57, ms: 3000 };
const KNEELS = 3400;
/** Where they meet, by their own heights at any width: past the hall's light,
 *  which would hang on somebody's face in the middle. */
const MEETING = 66;
/** Then, close: beak to fork, this far into its panel. */
const TING = 1800;

/** The others, watching from the pools of light: stills. */
const onlooker = (who: ComicActor["who"], x: number): ComicActor => ({
  who,
  pose: "idle",
  facing: x < 50 ? "right" : "left",
  layer: "mid",
  spot: { x, bottom: HALL_ROW.far, height: 25 },
});

export const FINALE_SHY: Comic = {
  id: "c8.shy",
  place: { after: "finale-t4" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.shy.title",
  pages: [
    ...NOBODY_LOOK,
    {
      id: "scared-to-sing",
      panels: [
        {
          // F17 · wide · why a tussle.
          backdrop: "root-seven",
          width: 1,
          ms: 8600,
          lamp: { from: 0.8 },
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 14, bottom: HALL_ROW.near, height: 47 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              turns: [{ at: 3000, facing: "left" }],
              spot: { x: 34, bottom: HALL_ROW.near, height: 47 },
            },
            {
              // Flat down behind you, one eye and an ear out past your back.
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "left",
              spot: {
                x: 57.5,
                aside: 1.4,
                bottom: HALL_ROW.near,
                height: 24.5,
              },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              spot: { x: 57.5, bottom: HALL_ROW.near, height: 48 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "left",
              spot: { x: 84, bottom: HALL_ROW.near, height: 48 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.finale.scaredToSing",
              left: 2,
              right: 66,
              top: 6,
              at: 600,
            },
            {
              who: "pyranda",
              line: "story.finale.sameAsIDid",
              left: 35,
              right: 33,
              top: 9,
              at: 3000,
            },
            {
              who: "auralynx",
              line: "story.finale.neverBumped",
              left: 68,
              right: 2,
              top: 12,
              at: 5900,
            },
          ],
        },
      ],
    },
    {
      id: "sniper-rule",
      panels: [
        {
          // Panel 15 · two-shot · eye level · it walks the whole way across.
          backdrop: "root-seven",
          width: 1,
          ms: 7900,
          lamp: { from: 0.8 },
          camera: {
            from: { x: 9, y: 0, zoom: 1.2 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: CROSSES.ms,
          },
          actors: [
            onlooker("tidefin", 26.5),
            onlooker("wombolder", 33),
            onlooker("shadopus", 41),
            {
              // Still by its side, as it was held a moment ago.
              who: "you",
              pose: "idle",
              facing: "left",
              spot: { x: 90, bottom: HALL_ROW.near, height: 40 },
            },
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "left",
              spot: {
                x: MEETING,
                bottom: HALL_ROW.near,
                height: 26,
                aside: 0.72,
              },
            },
            {
              who: "halcyra",
              pose: "idle",
              holds: [{ at: KNEELS, pose: "sit" }],
              begins: { x: CROSSES.from },
              legs: [{ at: 0, ms: CROSSES.ms, to: { x: 0 }, gait: "walk" }],
              facing: "right",
              spot: {
                x: MEETING,
                bottom: HALL_ROW.near,
                height: 46,
                aside: -0.5,
              },
            },
          ],
          bubbles: [
            {
              who: "halcyra",
              line: "quips.halcyra.sniper",
              left: 31,
              right: 21,
              top: 7,
              // (Said as Halcyra comes under it: its tail points at the speaker.)
              at: 2600,
            },
            {
              who: "halcyra",
              line: "story.finale.notToday",
              left: 42,
              right: 10,
              top: 12,
              at: 5000,
            },
          ],
        },
      ],
    },
    {
      id: "ting",
      panels: [
        {
          // Panel 15 · close · beak to antlers, both with their eyes shut.
          backdrop: "root-seven",
          width: 1,
          ms: 5600,
          // The first of the crystals' three small notes, alone.
          cues: [{ at: TING, cue: "crystalChime", cutAfter: 210, fadeOut: 0 }],
          lamp: { from: 0.7, to: 1, at: TING, ms: 900 },
          actors: [
            {
              who: "fawnfare",
              pose: "sit",
              // It shakes till they touch.
              mood: "hurt",
              moods: [{ at: TING, mood: "happy" }],
              facing: "left",
              noShadow: "cut off",
              spot: { x: 50, bottom: -11, height: 42.5, aside: 0.07 },
            },
            {
              who: "halcyra",
              pose: "sit",
              // Down to its fork, slowly.
              lean: 5,
              leans: { at: TING - 900, ms: 900 },
              moods: [{ at: 600, mood: "happy" }],
              facing: "right",
              noShadow: "cut off",
              spot: { x: 50, bottom: -3.5, height: 66, aside: -0.465 },
            },
          ],
          sounds: [
            {
              text: { line: "story.finale.ting" },
              x: 56,
              bottom: 40,
              tilt: 4,
              size: "soft",
              at: TING,
            },
          ],
          bubbles: [
            {
              who: "halcyra",
              line: "quips.halcyra.patience",
              left: 42,
              right: 12,
              top: 5,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      id: "your-line",
      panels: [
        {
          // Panel 16 · your line · medium, over your shoulder · waits. No
          // sound at all, not even the hum.
          backdrop: "root-seven",
          width: 1,
          ms: 3800,
          lamp: { from: 0.8 },
          camera: OVER_YOUR_SHOULDER.camera,
          actors: [
            {
              // Newborn, chest out, legs not quite straight.
              who: "fawnfare",
              pose: "idle",
              begins: { x: 24 },
              legs: [{ at: 0, ms: 800, to: { x: 0 }, gait: "walk" }],
              turns: [
                { at: 0, facing: "left" },
                { at: 850, facing: "down" },
              ],
              spot: { ...OVER_YOUR_SHOULDER.whoSpeaks, height: 36 },
            },
            {
              // Beside you now, on your side of the frame.
              who: "wombolder",
              pose: "idle",
              turns: [
                { at: 0, facing: "right" },
                { at: 2800, facing: "left" },
              ],
              noShadow: "cut off",
              spot: { x: 37, bottom: -6, height: 60 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
              spot: OVER_YOUR_SHOULDER.you,
            },
          ],
          bubbles: [
            {
              // It breathes in, and leaves it to you.
              who: "wombolder",
              line: "story.finale.noWords",
              left: 34,
              right: 44,
              top: 9,
              at: 1800,
            },
          ],
        },
      ],
      replies: [{ id: "newOnes", line: "story.ch1.opening.newOnes" }],
    },
  ],
};
