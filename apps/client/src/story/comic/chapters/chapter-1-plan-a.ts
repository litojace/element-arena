/**
 * Chapter 1, panel 4 of docs/story/03-chapter-1.md on claude/story-design,
 * and the pages the read-through added round it (P2 and P3): after the
 * first tussle. Your note, the Hum under everything, what a Keeper is and
 * what went wrong this week; then the plan, which the boulder behind has
 * heard before; then the village, asking for quiet, and what an Echo is.
 */
import type { Comic } from "../comic-types";
import { KEEPER_NOTES } from "../cues/notes";

export const CHAPTER_1_PLAN_A: Comic = {
  id: "ch1.planA",
  place: { before: "c1-t2" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.planA.title",
  pages: [
    {
      id: "feel-that",
      panels: [
        {
          // Panel 4 · wide · 7 s.
          backdrop: "vale-wide",
          width: 1,
          ms: 7000,
          // "Tiếng Ngân again, louder; wind; a distant rumble."
          cues: [
            { at: 300, cue: "breeze", volume: 0.8 },
            { at: 3700, cue: "hum", volume: 1.5 },
            { at: 3850, cue: "rumble" },
          ],
          camera: {
            from: { x: 2, y: 0, zoom: 1.05 },
            to: { x: -3, y: 0, zoom: 1.1 },
            ms: 6400,
          },
          shake: { at: 3750, strength: "light" },
          // The hole it came out of, across the road behind the near tuft.
          props: [
            { picture: "vale-hole", spot: { x: 11, bottom: 5, height: 22 } },
            {
              picture: "pebbles-a",
              spot: { x: 60, bottom: 9, height: 10 },
              motion: { kind: "hop", at: 3750 },
            },
          ],
          puffs: [
            {
              of: "dust",
              x: 50,
              bottom: 43,
              size: 10,
              at: 3800,
              ms: 2600,
              blow: 14,
            },
            {
              of: "dust",
              x: 57,
              bottom: 43,
              size: 8,
              at: 4200,
              ms: 2600,
              blow: 18,
            },
          ],
          actors: [
            {
              // Its bubble's speaker, asleep: the boulder by the road. Eyes shut.
              who: "terradon",
              pose: "sit",
              gaze: "left",
              spot: { x: 80, bottom: 17, height: 36 },
            },
            {
              who: "wombolder",
              pose: "sit",
              mood: "dizzy",
              moods: [
                { at: 1000, mood: "happy" },
                { at: 2300, mood: "listening" },
              ],
              gazes: [{ at: 2300, gaze: "down" }],
              holds: [
                { at: 900, pose: "victory" },
                { at: 2300, pose: "idle" },
              ],
              spot: { x: 46, bottom: 17, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [{ at: 2700, mood: "listening" }],
              gazes: [{ at: 2700, gaze: "down" }],
              spot: { x: 26, bottom: 17, height: 32 },
            },
          ],
          sounds: [
            {
              text: "hmmMMmm~",
              // Out of the ground, below both their feet.
              x: 50,
              bottom: 6,
              tilt: -4,
              size: "soft",
              at: 3700,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.thatsYours",
              left: 12,
              right: 54,
              top: 9,
              at: 600,
            },
            {
              who: "wombolder",
              line: "story.ch1.planA.feelThat",
              left: 41,
              right: 3,
              top: 9,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // The Hum, and the seven notes: the three of them sit in the road, the
      // pebbles hop on each beat of it.
      id: "the-hum",
      panels: [
        {
          backdrop: "vale-medium",
          width: 1,
          ms: 5200,
          cues: [
            { at: 300, cue: "hum", volume: 1.5 },
            { at: 2700, cue: "hum", volume: 1.2 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 1, zoom: 1.09 },
            ms: 5200,
          },
          props: [
            {
              picture: "pebbles-a",
              spot: { x: 36, bottom: 8, height: 11 },
              motion: { kind: "hop", at: 450 },
            },
            {
              picture: "pebbles-b",
              spot: { x: 61, bottom: 7, height: 11 },
              motion: { kind: "hop", at: 620 },
            },
            {
              picture: "pebbles-c",
              spot: { x: 88, bottom: 9, height: 11 },
              motion: { kind: "hop", at: 2850 },
            },
          ],
          actors: [
            {
              // One eye open for this: it has heard the Hum the longest.
              who: "terradon",
              pose: "sit",
              mood: "happy",
              moods: [{ at: 2900, mood: "normal" }],
              spot: { x: 75, bottom: 16, height: 42 },
            },
            {
              who: "wombolder",
              pose: "sit",
              mood: "gentle",
              gaze: "left",
              moods: [{ at: 3000, mood: "listening" }],
              gazes: [{ at: 3000, gaze: "right" }],
              spot: { x: 48, bottom: 16, height: 40 },
            },
            {
              who: "you",
              pose: "sit",
              facing: "right",
              tag: true,
              mood: "listening",
              spot: { x: 24, bottom: 16, height: 34 },
            },
          ],
          sounds: [
            {
              text: "hmmMMmm~",
              // Out of the ground, between them, clear of both their feet.
              x: 51,
              bottom: 3,
              tilt: -4,
              size: "soft",
              at: 300,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.theHum",
              left: 3,
              right: 50,
              top: 7,
              at: 700,
            },
            {
              who: "terradon",
              line: "story.ch1.planA.ourNote",
              left: 56,
              right: 3,
              top: 7,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Who was that? You look, and it is asleep again.
      id: "it-naps",
      panels: [
        {
          backdrop: "vale-medium",
          width: 1,
          ms: 3600,
          cues: [
            { at: 300, cue: "snore", volume: 0.7 },
            { at: 2500, cue: "snore", volume: 0.7 },
          ],
          camera: {
            from: { x: -2, y: 0, zoom: 1.12 },
            to: { x: -5, y: 0, zoom: 1.2 },
            ms: 3600,
          },
          actors: [
            {
              who: "terradon",
              pose: "sit",
              mood: "happy",
              asleep: true,
              spot: { x: 75, bottom: 19, height: 42 },
            },
            {
              who: "wombolder",
              pose: "sit",
              facing: "left",
              spot: { x: 48, bottom: 19, height: 40 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [{ at: 1600, mood: "gentle" }],
              spot: { x: 26, bottom: 19, height: 34 },
            },
          ],
          sounds: [
            {
              text: "Zzz",
              x: 84,
              bottom: 58,
              tilt: 8,
              size: "soft",
              at: 300,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.itNaps",
              left: 26,
              right: 30,
              top: 8,
              at: 700,
            },
          ],
        },
      ],
    },
    {
      // Told by Wombolder from the corner of its own memory: how every
      // morning goes, the bonk, the shutters flying open.
      id: "every-morning",
      panels: [
        {
          backdrop: "square-told",
          width: 1,
          ms: 4600,
          cues: [
            { at: 1740, cue: "bonk" },
            { at: 2150, cue: "keeperNote", semitones: KEEPER_NOTES.do },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 4600,
          },
          shake: { at: 1800, strength: "light" },
          props: [
            {
              picture: "square-pillar",
              spot: { x: 61, bottom: 15, height: 50 },
              motion: { kind: "shiver", at: 1800 },
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "idle",
              facing: "right",
              light: 0.6,
              beats: [{ at: 1540, pose: "basic" }],
              spot: { x: 48, bottom: 13, height: 40 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "gentle",
              noShadow: "cut off",
              spot: { x: 14, bottom: -34, height: 82 },
            },
          ],
          sounds: [
            {
              text: "BONK!",
              x: 75,
              bottom: 34,
              tilt: -7,
              size: "loud",
              at: 1780,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.theKeeper",
              left: 3,
              right: 48,
              top: 6,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // The same square this week: nobody up, the pillar alone, rocks.
      id: "this-week",
      panels: [
        {
          backdrop: "square-told-asleep",
          width: 1,
          ms: 4400,
          cues: [
            { at: 500, cue: "snore", volume: 0.6 },
            { at: 2500, cue: "rumble" },
            { at: 2900, cue: "patter" },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 4400,
          },
          shake: { at: 2900, strength: "light" },
          props: [
            {
              picture: "square-pillar",
              spot: { x: 61, bottom: 15, height: 50 },
            },
            {
              // Down past the houses, and into the dust behind its heap.
              picture: "rubble-fall",
              spot: { x: 49, bottom: -40, height: 46 },
              until: 2960,
              over: 120,
              slide: {
                from: { x: 0, y: -150 },
                at: 2050,
                ms: 900,
                falls: true,
                lands: 10,
              },
            },
            {
              picture: "rubble-heap",
              spot: { x: 48, bottom: 8, height: 17 },
              at: 2850,
              over: 260,
            },
          ],
          puffs: [
            {
              of: "dust",
              x: 41,
              bottom: 10,
              size: 24,
              at: 2900,
              ms: 2200,
              blow: -12,
            },
            {
              of: "dust",
              x: 55,
              bottom: 11,
              size: 22,
              at: 3000,
              ms: 2200,
              blow: 12,
            },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "worried",
              noShadow: "cut off",
              spot: { x: 14, bottom: -34, height: 82 },
            },
          ],
          sounds: [
            {
              text: "Zzz",
              x: 42,
              bottom: 50,
              tilt: -10,
              size: "soft",
              at: 500,
              drift: true,
            },
            {
              text: "Zzz",
              x: 80,
              bottom: 48,
              tilt: 8,
              size: "soft",
              at: 1100,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.thisWeek",
              left: 3,
              right: 48,
              top: 6,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // Back on the road: where it shut itself in, over there.
      id: "wonky",
      panels: [
        {
          backdrop: "vale-wide",
          width: 1,
          ms: 3600,
          cues: [{ at: 200, cue: "breeze", volume: 0.8 }],
          // It points, and the camera goes to the Coliseum with it.
          camera: {
            from: { x: 2, y: 0, zoom: 1.06 },
            to: { x: -4, y: 1, zoom: 1.12 },
            ms: 3600,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "worried",
              beats: [{ at: 700, pose: "basic" }],
              spot: { x: 34, bottom: 17, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [{ at: 900, mood: "listening" }],
              spot: { x: 18, bottom: 17, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.wonky",
              left: 3,
              right: 50,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      id: "bulldoze",
      panels: [
        {
          // The same moment, all three: the plan, told to you, and who has heard
          // it before.
          backdrop: "vale-medium",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 1, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 3600,
          },
          actors: [
            {
              who: "terradon",
              pose: "sit",
              gazes: [{ at: 1900, gaze: "left" }],
              spot: { x: 72, bottom: 16, height: 44 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "determined",
              gaze: "left",
              moods: [{ at: 2000, mood: "listening" }],
              gazes: [{ at: 2000, gaze: "right" }],
              beats: [{ at: 500, pose: "basic" }],
              spot: { x: 41, bottom: 16, height: 46 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 18, bottom: 16, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.bulldoze",
              left: 3,
              right: 50,
              top: 9,
              at: 400,
            },
            {
              who: "terradon",
              line: "story.ch1.planA.everyPlan",
              left: 53,
              right: 3,
              top: 12,
              at: 1900,
            },
          ],
        },
      ],
    },
    {
      // What they want from it, and you are asked along. Both replies go.
      id: "coming-with-me",
      replies: [
        { id: "in", line: "story.ch1.planA.imIn" },
        { id: "plan-b", line: "story.ch1.planA.isThereB" },
      ],
      panels: [
        {
          backdrop: "vale-wide",
          width: 1,
          ms: 3600,
          cues: [{ at: 200, cue: "breeze", volume: 0.8 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.1 },
            to: { x: -1, y: 0, zoom: 1.16 },
            ms: 3600,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              moods: [{ at: 2000, mood: "gentle" }],
              spot: { x: 56, bottom: 17, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 30, bottom: 17, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planA.goal",
              left: 40,
              right: 4,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // Pillarfoot, half asleep still: the mayor comes over, quietly.
      id: "softly",
      panels: [
        {
          backdrop: "square-asleep",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 1, y: 0, zoom: 1.05 },
            to: { x: -1, y: 0, zoom: 1.08 },
            ms: 4600,
          },
          actors: [
            {
              who: "plod",
              pose: "idle",
              facing: "right",
              walkIn: { from: -13, ms: 2600 },
              spot: { x: 27, bottom: 14, height: 27 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "listening",
              moods: [{ at: 3000, mood: "normal" }],
              spot: { x: 51, bottom: 14, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 77, bottom: 14, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "plod",
              line: "story.ch1.shh.softly",
              left: 3,
              right: 55,
              top: 7,
              at: 900,
            },
            {
              who: "wombolder",
              line: "story.ch1.shh.underground",
              left: 50,
              right: 3,
              top: 7,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // The tunnel opens into a cave of amber, and three shapes are there
      // before them: one of them is a Wombolder.
      id: "echoes",
      panels: [
        {
          backdrop: "hollow",
          width: 1,
          ms: 4800,
          cues: [{ at: 300, cue: "crystalChime" }],
          camera: {
            from: { x: 3, y: 0, zoom: 1.08 },
            to: { x: -3, y: 0, zoom: 1.12 },
            ms: 3200,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              moods: [
                { at: 600, mood: "surprised" },
                { at: 1500, mood: "happy" },
                { at: 3000, mood: "normal" },
              ],
              spot: { x: 35, bottom: 16, height: 44 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [{ at: 700, mood: "listening" }],
              spot: { x: 17, bottom: 16, height: 36 },
            },
            {
              who: "terradon",
              pose: "idle",
              echo: true,
              facing: "left",
              comes: { at: 500, ms: 900 },
              spot: { x: 87, bottom: 22, height: 36 },
            },
            {
              who: "pangrove",
              pose: "idle",
              echo: true,
              facing: "left",
              comes: { at: 350, ms: 900 },
              spot: { x: 74, bottom: 22, height: 33 },
            },
            {
              who: "wombolder",
              pose: "victory",
              echo: true,
              comes: { at: 200, ms: 900 },
              spot: { x: 61, bottom: 22, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.shh.isThatMe",
              left: 3,
              right: 66,
              top: 8,
              at: 1300,
            },
            {
              who: "wombolder",
              line: "story.ch1.shh.anEcho",
              left: 38,
              right: 3,
              top: 8,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // What an Echo is, shown to you: the two side by side on one line,
      // alike to the last hair, and they swing at the same moment.
      id: "copy",
      panels: [
        {
          backdrop: "hollow",
          width: 1,
          ms: 5200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 5200,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              gaze: "left",
              moods: [{ at: 3000, mood: "gentle" }],
              gazes: [
                { at: 1400, gaze: "right" },
                { at: 3000, gaze: "left" },
              ],
              beats: [
                { at: 1500, pose: "basic" },
                { at: 2300, pose: "basic" },
              ],
              spot: { x: 50, bottom: 16, height: 42 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "happy",
              echo: true,
              beats: [
                { at: 1500, pose: "basic" },
                { at: 2300, pose: "basic" },
              ],
              spot: { x: 79, bottom: 16, height: 42 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [{ at: 1500, mood: "listening" }],
              spot: { x: 13, bottom: 16, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.shh.onlyACopy",
              left: 22,
              right: 48,
              top: 8,
              at: 400,
            },
            {
              who: "wombolder",
              line: "story.ch1.shh.gotLoose",
              left: 54,
              right: 16,
              top: 8,
              at: 3000,
            },
          ],
        },
      ],
    },
  ],
};
