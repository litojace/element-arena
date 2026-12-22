/**
 * Chapter 6's closing (after T8): panels 17, 17a and 18 of
 * docs/story/chapter-6.md on claude/story-design, then what comes next. The
 * wishes go up; the note goes out into the dark; and the sky to the north
 * starts an argument.
 */
import { KEEPER_NOTES } from "../cues/notes";
import type { Comic, ComicActor, PictureProp } from "../comic-types";

/** One wish on its way up, lit at `at`: how small and high it ends. */
const wish = (
  x: number,
  bottom: number,
  height: number,
  at: number,
): PictureProp => ({
  picture: "festival-lantern-lit",
  spot: { x, bottom, height },
  at,
  over: 500,
  slide: { from: { x: 0, y: 34 + height }, at, ms: 5600 - at },
});
/** Someone of the village, looking up from the square. */
const looksUp = (
  who: ComicActor["who"],
  x: number,
  bottom: number,
  height: number,
  facing: ComicActor["facing"],
): ComicActor => ({
  who,
  pose: "idle",
  facing,
  mood: "happy",
  spot: { x, bottom, height },
});

export const CHAPTER_6_FESTIVAL: Comic = {
  id: "ch6.festival",
  place: { after: "c6-t8" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.festival.title",
  pages: [
    {
      // Panel 17 · establishing · 9 s: up it goes, and the wishes with it.
      id: "ride-home",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 8000,
          camera: {
            from: { x: 0, y: -7, zoom: 1.24 },
            to: { x: 0, y: 1, zoom: 1.05 },
            ms: 6000,
          },
          props: [
            wish(8, 66, 11, 900),
            wish(22, 50, 14, 1300),
            wish(33, 72, 9, 1700),
            wish(42, 54, 8, 2100),
            wish(68, 60, 12, 2500),
            wish(77, 74, 8, 2900),
            wish(87, 54, 15, 3300),
            wish(94, 72, 10, 3700),
            {
              // From Pyranda's paws up to the lantern, going up with it.
              picture: "festival-string",
              spot: { x: 53, bottom: 24, height: 44 },
              slide: {
                from: { x: 0, y: 18 },
                at: 600,
                ms: 4600,
                aboard: true,
              },
            },
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              light: 0.7,
              noShadow: true,
              beats: [{ at: 5400, pose: "skill3" }],
              begins: { up: -18 },
              legs: [{ at: 600, ms: 4600, to: { up: 0 } }],
              spot: { x: 53, bottom: 65, height: 19 },
            },
            looksUp("ladle", 11, 19, 21, "right"),
            looksUp("maple", 25, 18, 19, "right"),
            looksUp("bellows", 77, 18, 19, "left"),
            looksUp("petal", 84, 20, 17, "left"),
            looksUp("zip", 91, 17, 17, "left"),
            {
              who: "cindrake",
              pose: "victory",
              facing: "down",
              mood: "happy",
              spot: { x: 37, bottom: 11, height: 31 },
            },
            looksUp("puff", 45, 8, 14, "right"),
            {
              who: "pyranda",
              pose: "idle",
              facing: "up",
              spot: { x: 53, bottom: 11, height: 31 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 66, bottom: 13.5, height: 32 },
            },
          ],
          sounds: [
            {
              text: { line: "story.ch6.festival.note" },
              x: 60,
              bottom: 66,
              tilt: -5,
              size: "loud",
              at: 5500,
            },
          ],
          cues: [
            { at: 600, cue: "paper" },
            { at: 2600, cue: "softCheer" },
            { at: 5400, cue: "keeperNote", semitones: KEEPER_NOTES.la },
          ],
          caption: "story.ch6.festival.rideHome",
          captionAt: 7000,
        },
      ],
    },
    {
      // Panel 17a · in the dark · 4.5 s: it heard. It doesn't try the note.
      id: "in-the-dark",
      panels: [
        {
          backdrop: "black",
          width: 1,
          ms: 4500,
          actors: [],
          sounds: [
            {
              text: { line: "story.ch6.festival.note" },
              x: 44,
              bottom: 84,
              tilt: -5,
              size: "soft",
              at: 0,
              until: 700,
            },
          ],
          cues: [{ at: 3600, cue: "gasp", volume: 0.5 }],
        },
      ],
    },
    {
      // Panel 18 · medium · 9 s: level with Pyranda, half as loud.
      id: "dont-let-them",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 4400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.2 },
            to: { x: 0, y: 1, zoom: 1.26 },
            ms: 4400,
          },
          props: [
            {
              // Behind them both, as on the landing: no end hangs in the air.
              picture: "festival-string-slack",
              spot: { x: 49.5, bottom: 11.5, height: 16.8 },
              tilt: -16,
            },
          ],
          actors: [
            {
              // Boxing its own shadow, far behind them; Puff copies it.
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [
                { at: 700, pose: "basic" },
                { at: 2800, pose: "basic" },
              ],
              spot: { x: 80, bottom: 22, height: 20 },
            },
            {
              who: "puff",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [
                { at: 1000, pose: "basic" },
                { at: 3100, pose: "basic" },
              ],
              spot: { x: 73, bottom: 22, height: 10 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",
              moods: [{ at: 2000, mood: "hurt" }],
              spot: { x: 38, bottom: 12, height: 44 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.42,
              noShadow: true,
              spot: { x: 59, bottom: 29, height: 30 },
            },
          ],
          cues: [{ at: 200, cue: "kiteString" }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.festival.dontLetThem",
              left: 46,
              right: 10,
              top: 12,
              at: 800,
            },
          ],
        },
      ],
    },
    {
      // …then up and out, to the north.
      id: "argument",
      panels: [
        {
          backdrop: "hearthhollow-storm",
          width: 1,
          ms: 6000,
          camera: {
            from: { x: 0, y: -3, zoom: 1.24 },
            to: { x: 0, y: 2, zoom: 1.06 },
            ms: 2600,
          },
          shake: { at: 3800, strength: "light" },
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "hurt",
              light: 0.42,
              noShadow: true,
              spot: { x: 60, bottom: 9, height: 26 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "up",
              noShadow: true,
              spot: { x: 46, bottom: -16, height: 44 },
            },
          ],
          sounds: [
            {
              text: "KRRAKA-BOOM",
              x: 50,
              bottom: 60,
              tilt: -6,
              size: "loud",
              at: 3800,
            },
          ],
          cues: [
            { at: 3700, cue: "thunder" },
            { at: 4300, cue: "grumble" },
          ],
          caption: "story.ch6.festival.argument",
          captionAt: 4800,
        },
      ],
    },
    {
      // What comes next: chapter 7's Keepers, only their shape.
      id: "next",
      panels: [
        {
          backdrop: "close",
          element: "electric",
          width: 1,
          ms: 2500,
          cues: [{ at: 200, cue: "grumble", volume: 0.6 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 2500,
          },
          props: [
            {
              picture: "storm-twins-shape",
              spot: { x: 50, bottom: 5, height: 76 },
            },
          ],
          actors: [],
          caption: "story.ch6.festival.next",
          captionAt: 500,
        },
      ],
    },
  ],
};
