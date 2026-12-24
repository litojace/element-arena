/**
 * Chapter 6's last comic (after T8, right behind the festival's): panels 17,
 * 17a and 18 of docs/story/chapter-6.md on claude/story-design. The wishes
 * go up; the note goes out into the dark; Lumiwick asks one thing; and the
 * sky to the north starts an argument.
 */
import { KEEPER_NOTES } from "../cues/notes";
import { nextChapterPage } from "../comic-caption";
import type { Comic } from "../comic-types";
import { noteBack } from "../hum-so-far";
import { looksUp, wish } from "./chapter-6-night";

export const CHAPTER_6_PROMISE: Comic = {
  id: "ch6.promise",
  place: { after: "c6-t8" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.promise.title",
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
              spot: { x: 53, bottom: 26, height: 42 },
              slide: {
                from: { x: 0, y: 18 },
                at: 600,
                ms: 4600,
                asLeg: true,
              },
            },
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              light: 0.7,
              on: "the air",
              noShadow: "in the air",
              beats: [{ at: 5400, pose: "skill3" }],
              begins: { up: -18 },
              legs: [{ at: 600, ms: 4600, to: { up: 0 } }],
              spot: { x: 53, bottom: 65, height: 19 },
            },
            looksUp("ladle", 11, 20, 19, "right"),
            looksUp("maple", 25, 20, 19, "right"),
            looksUp("bellows", 77, 20, 18, "left"),
            looksUp("petal", 84, 20, 15.5, "left"),
            looksUp("zip", 91, 20, 15.5, "left"),
            {
              who: "cindrake",
              pose: "victory",
              facing: "down",
              mood: "happy",
              spot: { x: 37, bottom: 13, height: 31 },
            },
            looksUp("puff", 45, 13, 14, "right"),
            {
              who: "pyranda",
              pose: "idle",
              facing: "up",
              spot: { x: 53, bottom: 13, height: 31 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 66, bottom: 13, height: 32 },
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
    noteBack({ tuned: 6, line: "story.ch6.noteBack" }),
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
              lingers: true,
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
          ms: 5000,
          camera: {
            from: { x: 0, y: -3, zoom: 1.2 },
            to: { x: 0, y: -5, zoom: 1.26 },
            ms: 5000,
          },
          props: [
            {
              // Behind them both, as on the landing: no end hangs in the air.
              picture: "festival-string-slack",
              spot: { x: 49.5, bottom: 12.4, height: 16.8 },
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
              spot: { x: 80, bottom: 20, height: 30 },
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
              spot: { x: 73, bottom: 20, height: 14 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "happy",

              spot: { x: 38, bottom: 13, height: 44 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.42,
              on: "the air",
              floats: 12,
              spot: { x: 59, bottom: 29, height: 25 },
            },
          ],
          cues: [{ at: 200, cue: "kiteString" }],
          bubbles: [
            {
              who: "lumiwick",
              line: "story.ch6.festival.goingToFindIt",
              left: 52,
              right: 4,
              top: 2,
              at: 600,
            },
            {
              who: "lumiwick",
              line: "story.ch6.festival.dontLetThem",
              voice: "whisper",
              left: 60,
              right: 4,
              top: 26,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Asked, and not answered: the sky speaks first.
      id: "what-is-it",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 3200,
          camera: {
            from: { x: 0, y: -5, zoom: 1.26 },
            to: { x: 0, y: -6.5, zoom: 1.3 },
            ms: 3200,
          },
          props: [
            {
              // Behind them both, as on the landing: no end hangs in the air.
              picture: "festival-string-slack",
              spot: { x: 49.5, bottom: 12.4, height: 16.8 },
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
              spot: { x: 80, bottom: 20, height: 30 },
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
              spot: { x: 73, bottom: 20, height: 14 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              mood: "hurt",

              spot: { x: 38, bottom: 13, height: 44 },
            },
            {
              who: "lumiwick",
              pose: "idle",
              mood: "focus",
              light: 0.42,
              on: "the air",
              floats: 12,
              spot: { x: 59, bottom: 29, height: 25 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.festival.whatIsIt",
              left: 24,
              right: 46,
              top: 4,
              at: 500,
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
              on: "the air",
              noShadow: "in the air",
              spot: { x: 60, bottom: 11, height: 26 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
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
      // Goodbye at the village's edge: the whole village will hold the string.
      id: "go-be-brave",
      panels: [
        {
          backdrop: "hearthhollow-festival",
          width: 1,
          ms: 6800,
          camera: {
            from: { x: 0, y: -3, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 6800,
          },
          props: [
            {
              picture: "festival-string",
              spot: { x: 60, bottom: 25, height: 41 },
            },
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              light: 0.6,
              on: "the air",
              noShadow: "in the air",
              spot: { x: 60, bottom: 62, height: 17 },
            },
            looksUp("ladle", 73, 20, 21, "left"),
            looksUp("maple", 84, 20, 22, "left"),
            looksUp("bellows", 92, 20, 20, "left"),
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              mood: "focus",
              beats: [{ at: 600, pose: "skill1" }],
              spot: { x: 17, bottom: 13, height: 37 },
            },
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              moods: [{ at: 5400, mood: "happy" }],
              spot: { x: 58, bottom: 13, height: 34 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 37, bottom: 13, height: 37 },
            },
          ],
          cues: [{ at: 300, cue: "grumble", volume: 0.5 }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.festival.goOnAhead",
              left: 3,
              right: 68,
              top: 3,
              at: 500,
            },
            {
              who: "pyranda",
              line: "story.ch6.festival.whoHolds",
              left: 33,
              right: 50,
              top: 5,
              at: 2600,
            },
            {
              who: "maple",
              line: "story.ch6.festival.allOfUs",
              left: 68,
              right: 2,
              top: 8,
              at: 4400,
            },
          ],
        },
      ],
    },
    // What comes next: chapter 7's Keepers, only their shape.
    nextChapterPage(7, {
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
    }),
  ],
};
