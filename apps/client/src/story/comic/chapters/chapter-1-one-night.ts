/**
 * Chapter 1, panels 15 to 17, its last, with the read-through's pages (P15
 * to P17): the pillar rings and wakes the village, the Coliseum is open for
 * a day, a letter comes by water; at dusk who stays and who goes; and that
 * night the ground answers. Then what comes next.
 */
import type { Comic } from "../comic-types";
import { nextChapterPage } from "../comic-caption";
import { noteBack } from "../hum-so-far";
import { KEEPER_NOTES } from "../cues/notes";

export const CHAPTER_1_ONE_NIGHT: Comic = {
  id: "ch1.oneNight",
  place: { after: "c1-t8" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.oneNight.title",
  pages: [
    {
      // Panel 15 · establishing · 5 s: morning in Pillarfoot, from a door.
      id: "bonk",
      panels: [
        {
          // Every shutter flies open on the bonk (WAKES_AT, backdrops/square.ts).
          backdrop: "square-wakes",
          width: 1,
          ms: 5400,
          cues: [
            { at: 500, cue: "bonk" },
            { at: 1000, cue: "keeperNote", semitones: KEEPER_NOTES.do },
            { at: 4600, cue: "mm" },
          ],
          camera: {
            from: { x: 0, y: 2, zoom: 1.3 },
            to: { x: 0, y: 0, zoom: 1.02 },
            ms: 3000,
          },
          shake: { at: 560, strength: "strong" },
          puffs: [
            {
              of: "dust",
              x: 50,
              bottom: 40,
              size: 12,
              at: 560,
              ms: 1500,
              blow: 20,
            },
          ],
          props: [
            {
              picture: "square-pillar",
              spot: { x: 50, bottom: 14, height: 60 },
              motion: { kind: "shiver", at: 560 },
            },
          ],
          actors: [
            {
              who: "plod",
              pose: "idle",
              mood: "happy",
              spot: { x: 76, bottom: 12, height: 20 },
              walkIn: { from: 12, ms: 2600 },
            },
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              spot: { x: 86, bottom: 12, height: 17 },
              walkIn: { from: 14, ms: 3000 },
            },
            {
              who: "cragmuff",
              pose: "idle",
              facing: "right",
              moods: [{ at: 1600, mood: "gentle" }],
              light: 0.6,
              beats: [{ at: 300, pose: "basic" }],
              spot: { x: 37, bottom: 12, height: 52 },
            },
          ],
          sounds: [
            {
              text: "BONK!",
              x: 54,
              bottom: 36,
              tilt: -8,
              size: "loud",
              at: 540,
            },
            {
              text: { line: "story.ch1.oneNight.do" },
              // The note holds over the square, clear of the crash under it.
              x: 60,
              bottom: 62,
              tilt: 5,
              size: "loud",
              at: 1050,
              until: 2500,
            },
            {
              text: "mm~",
              // Beside the acorn, clear of its face and of the bubble over it.
              x: 89,
              bottom: 5,
              tilt: -6,
              size: "soft",
              at: 4600,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "plod",
              line: "story.ch1.oneNight.onTime",
              left: 56,
              right: 2,
              top: 7,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // Out on the road nothing hops, nothing falls; Acorn hums along.
      id: "in-tune",
      panels: [
        {
          backdrop: "vale-wide",
          width: 1,
          ms: 4200,
          cues: [
            {
              at: 400,
              cue: "keeperNote",
              semitones: KEEPER_NOTES.do,
              volume: 0.6,
            },
            { at: 1300, cue: "mm", volume: 1.4 },
          ],
          camera: {
            from: { x: -1, y: 0, zoom: 1.04 },
            to: { x: 1, y: 0, zoom: 1.09 },
            ms: 4200,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              mood: "happy",
              facing: "right",
              spot: { x: 37, bottom: 15, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "gentle",
              facing: "right",
              spot: { x: 22, bottom: 15, height: 34 },
            },
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              spot: { x: 54, bottom: 15, height: 20 },
            },
            {
              who: "terradon",
              pose: "sit",
              mood: "happy",
              spot: { x: 76, bottom: 15, height: 42 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 59,
              bottom: 36,
              tilt: -6,
              size: "soft",
              at: 1300,
              drift: true,
            },
          ],
          caption: "story.ch1.oneNight.rangTrue",
          captionAt: 500,
        },
      ],
    },
    {
      // What it had locked up for a week.
      id: "gate-open",
      panels: [
        {
          backdrop: "gate-open",
          width: 1,
          ms: 4200,
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 3, y: 0, zoom: 1.12 },
            ms: 4200,
          },
          actors: [
            {
              who: "cragmuff",
              pose: "idle",
              facing: "left",
              moods: [{ at: 2700, mood: "gentle" }],
              light: 0.6,
              spot: { x: 63, bottom: 15.5, height: 50 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "listening",
              moods: [{ at: 2700, mood: "happy" }],
              spot: { x: 30, bottom: 15.5, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 2700, mood: "gentle" }],
              facing: "right",
              spot: { x: 14, bottom: 15.5, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.oneNight.gateOpen",
              left: 3,
              right: 50,
              top: 7,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // One match, says Cragmuff, limbering up.
      id: "everybody",
      panels: [
        {
          backdrop: "arena-full",
          width: 1,
          ms: 4600,
          cues: [
            { at: 300, cue: "whistle" },
            { at: 3050, cue: "snort", volume: 0.5 },
          ],
          camera: {
            from: { x: 0, y: 3, zoom: 1.07 },
            to: { x: 0, y: 4, zoom: 1.09 },
            ms: 4600,
          },
          props: [
            {
              picture: "camp-whistle",
              spot: { x: 50, bottom: 21.2, height: 7.5 },
              front: true,
            },
          ],
          actors: [
            {
              who: "cocoa",
              pose: "idle",
              mood: "happy",
              spot: { x: 50, bottom: 18, height: 25 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              beats: [
                { at: 900, pose: "basic" },
                { at: 3000, pose: "basic" },
              ],
              spot: { x: 63, bottom: 18, height: 35 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              beats: [
                { at: 1300, pose: "basic" },
                { at: 3300, pose: "basic" },
              ],
              spot: { x: 37, bottom: 18, height: 33 },
            },
            {
              who: "cragmuff",
              pose: "idle",
              facing: "left",
              light: 0.6,
              mood: "happy",
              beats: [{ at: 2100, pose: "basic" }],
              spot: { x: 83, bottom: 18, height: 46 },
            },
            {
              who: "pangrove",
              pose: "idle",
              facing: "right",
              mood: "happy",
              crest: { lean: 0.4 },
              spot: { x: 13, bottom: 18, height: 34 },
            },
          ],
          caption: "story.ch1.oneNight.everybody",
          captionAt: 500,
        },
      ],
    },
    {
      // Noon, and sunset. No words.
      id: "all-day-long",
      panels: [
        {
          backdrop: "arena-full",
          width: 1,
          ms: 2400,
          cues: [{ at: 1260, cue: "bonk", volume: 0.7 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 2400,
          },
          actors: [
            {
              who: "pangrove",
              pose: "idle",
              facing: "right",
              mood: "happy",
              crest: { lean: 0.4 },
              beats: [{ at: 500, pose: "basic" }],
              spot: { x: 28, bottom: 14, height: 40 },
            },
            {
              who: "cragmuff",
              pose: "idle",
              facing: "left",
              light: 0.6,
              mood: "happy",
              beats: [{ at: 1100, pose: "basic" }],
              spot: { x: 68, bottom: 14, height: 52 },
            },
          ],
        },
        {
          backdrop: "arena-full-late",
          width: 1,
          ms: 2800,
          cues: [{ at: 400, cue: "breeze", volume: 0.7 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 2800,
          },
          actors: [
            {
              who: "terradon",
              pose: "sit",
              mood: "happy",
              spot: { x: 77, bottom: 14, height: 40 },
            },
            {
              who: "wombolder",
              pose: "sit",
              mood: "happy",
              spot: { x: 24, bottom: 14, height: 38 },
            },
            {
              who: "plod",
              pose: "idle",
              mood: "happy",
              spot: { x: 50, bottom: 14, height: 25 },
            },
          ],
        },
      ],
    },
    {
      // Everybody has gone home to bed, and it all slips again: the horns go
      // dim, the wall lets a few stones go.
      id: "slipped",
      panels: [
        {
          backdrop: "arena-late",
          width: 1,
          ms: 4600,
          cues: [
            { at: 300, cue: "hum", volume: 1.4 },
            { at: 1100, cue: "rumble" },
            { at: 1750, cue: "patter" },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 4600,
          },
          shake: { at: 1700, strength: "strong" },
          puffs: [
            {
              of: "dust",
              x: 13,
              bottom: 14,
              size: 22,
              at: 1740,
              ms: 2200,
              blow: -10,
            },
            {
              of: "dust",
              x: 87,
              bottom: 14,
              size: 22,
              at: 1820,
              ms: 2200,
              blow: 10,
            },
          ],
          props: [
            {
              picture: "rubble-fall-late",
              spot: { x: 12, bottom: -22, height: 34 },
              until: 1810,
              over: 120,
              slide: {
                from: { x: 0, y: -135 },
                at: 940,
                ms: 860,
                falls: true,
                lands: 14,
              },
            },
            {
              picture: "rubble-fall-late",
              spot: { x: 88, bottom: -22, height: 34 },
              until: 1890,
              over: 120,
              slide: {
                from: { x: 0, y: -135 },
                at: 1020,
                ms: 860,
                falls: true,
                lands: 14,
              },
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "idle",
              mood: "happy",
              moods: [{ at: 700, mood: "worried" }],
              gazes: [{ at: 700, gaze: "down" }],
              light: 0.1,
              spot: { x: 62, bottom: 15, height: 50 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "happy",
              moods: [{ at: 1300, mood: "worried" }],
              spot: { x: 39, bottom: 15, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 1500, mood: "worried" }],
              facing: "right",
              spot: { x: 24, bottom: 15, height: 34 },
            },
          ],
          caption: "story.ch1.oneNight.slipped",
          captionAt: 700,
        },
      ],
    },
    {
      // Panel 16 · medium, high angle · 4.5 s, the same evening.
      id: "royal-order",
      panels: [
        {
          backdrop: "well-full",
          width: 1,
          ms: 4500,
          cues: [
            { at: 100, cue: "water" },
            { at: 1300, cue: "bubble" },
          ],
          camera: {
            from: { x: 0, y: 8, zoom: 1.24 },
            to: { x: 0, y: 8, zoom: 1.16 },
            ms: 1500,
          },
          props: [
            {
              // Near the eye, on its rope: its beam is out of the frame.
              picture: "well-bucket",
              spot: { x: 47, bottom: 60, height: 50 },
              front: true,
              motion: { kind: "swing", at: 0 },
            },
            {
              picture: "well-bubble",
              spot: { x: 50, bottom: 13, height: 47 },
              front: true,
              motion: { kind: "bob", at: 0 },
              words: {
                line: "story.ch1.oneNight.order",
                at: 0,
                left: 24,
                top: 32,
                width: 52,
                height: 31,
              },
            },
          ],
          actors: [
            {
              who: "plod",
              pose: "idle",
              noShadow: "behind a thing",
              on: "the grass behind the well",
              spot: { x: 27, bottom: 41, height: 29 },
            },
            {
              who: "wombolder",
              pose: "idle",
              mood: "listening",
              gaze: "left",
              noShadow: "behind a thing",
              on: "the grass behind the well",
              spot: { x: 73, bottom: 34, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "plod",
              line: "story.ch1.oneNight.hundredYears",
              left: 2,
              right: 62,
              top: 6,
              at: 2500,
            },
            {
              who: "wombolder",
              line: "story.ch1.oneNight.whosRoyal",
              left: 68,
              right: 2,
              top: 7,
              at: 3500,
            },
          ],
        },
      ],
    },
    {
      // Dusk at the well, and a trail of salt water down the west road.
      id: "not-only-ours",
      panels: [
        {
          backdrop: "dusk-well",
          width: 1,
          ms: 5000,
          cues: [
            { at: 200, cue: "breeze", volume: 0.7 },
            { at: 1100, cue: "water", volume: 0.6 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 2, y: 0, zoom: 1.1 },
            ms: 5000,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "worried",
              moods: [{ at: 2900, mood: "gentle" }],
              spot: { x: 52, bottom: 15, height: 41 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "listening",
              moods: [{ at: 3300, mood: "sad" }],
              facing: "right",
              spot: { x: 22, bottom: 15, height: 36 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              spot: { x: 86, bottom: 15, height: 43 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodbye.notOnlyOurs",
              left: 12,
              right: 48,
              top: 7,
              at: 500,
            },
            {
              who: "wombolder",
              line: "story.ch1.goodbye.staying",
              left: 50,
              right: 3,
              top: 7,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // It means it.
      id: "pop-up",
      panels: [
        {
          backdrop: "dusk-well",
          width: 1,
          ms: 2600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.17 },
            ms: 2600,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "gentle",
              noShadow: "cut off",
              spot: { x: 56, bottom: -8, height: 64 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              mood: "sad",
              moods: [{ at: 1000, mood: "gentle" }],
              facing: "right",
              spot: { x: 24, bottom: 17.5, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodbye.popUp",
              left: 62,
              right: 4,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // Pangrove stays too. Its sprout leans back east, over its shoulder,
      // at the Coliseum; nobody says so.
      id: "still-pointing",
      panels: [
        {
          backdrop: "dusk-well",
          width: 1,
          ms: 3600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: -2, y: 0, zoom: 1.13 },
            ms: 3600,
          },
          actors: [
            {
              who: "pangrove",
              pose: "idle",
              facing: "left",
              mood: "gentle",
              moods: [
                { at: 900, mood: "normal" },
                { at: 2700, mood: "gentle" },
              ],
              gazes: [{ at: 900, gaze: "up" }, { at: 2700 }],
              crest: { lean: 0.8, tugs: [900, 1320, 2700] },
              spot: { x: 58, bottom: 16, height: 45 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 28, bottom: 16, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "pangrove",
              line: "story.ch1.goodbye.sprout",
              left: 44,
              right: 4,
              top: 7,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // The way west, and who will be a little late on it.
      id: "follow-the-water",
      replies: [
        { id: "why", line: "story.ch1.goodbye.askWhy" },
        { id: "beach", line: "story.ch1.goodbye.beachTrip" },
      ],
      panels: [
        {
          backdrop: "dusk-well",
          width: 1,
          ms: 4000,
          cues: [{ at: 300, cue: "water", volume: 0.7 }],
          camera: {
            from: { x: 2, y: 0, zoom: 1.08 },
            to: { x: 6, y: 0, zoom: 1.14 },
            ms: 4000,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              moods: [{ at: 2300, mood: "gentle" }],
              spot: { x: 62, bottom: 16.5, height: 47 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "left",
              spot: { x: 30, bottom: 16.5, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.ch1.goodbye.followWater",
              left: 44,
              right: 3,
              top: 7,
              at: 500,
            },
          ],
        },
      ],
    },
    // One of the seven lights catches, and how many are to go.
    noteBack({ tuned: 1, line: "story.ch1.noteBack" }),
    {
      // Over the same rim as in chapter 1's first days (chapter-1-acorn.ts,
      // dry-well), by night, and the sea is in it now. Its note goes down;
      // it listens; and one comes up.
      id: "down-the-well",
      panels: [
        {
          backdrop: "well-night",
          width: 1,
          ms: 6000,
          cues: [
            { at: 700, cue: "mm", volume: 1.8 },
            { at: 2900, cue: "hum", volume: 1.6 },
          ],
          camera: {
            from: { x: 0, y: 6.5, zoom: 1.14 },
            to: { x: 0, y: 9.5, zoom: 1.2 },
            ms: 6000,
          },
          actors: [
            {
              who: "acorn",
              pose: "idle",
              mood: "happy",
              moods: [
                { at: 1600, mood: "normal" },
                { at: 3400, mood: "happy" },
              ],
              noShadow: "behind a thing",
              spot: { x: 50, bottom: 53, height: 25 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 47,
              bottom: 34,
              tilt: -6,
              size: "soft",
              at: 800,
              drift: "down",
            },
            {
              text: "hmmm…",
              x: 52,
              bottom: 14,
              tilt: 4,
              size: "soft",
              at: 3000,
              drift: true,
            },
          ],
          caption: "story.ch1.oneNight.downAgain",
          captionAt: 300,
          captionThen: [{ line: "story.ch1.oneNight.hummedBack", at: 3500 }],
        },
      ],
    },
    {
      // Panel 17 · wide, then its ear · 5 s: night in the Coliseum. No words:
      // the same hum comes up under it, asleep.
      id: "hummed-back",
      panels: [
        {
          backdrop: "arena-night",
          width: 1,
          ms: 5000,
          cues: [{ at: 900, cue: "hum", volume: 0.8 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -9, y: 0, zoom: 1.7 },
            ms: 4000,
          },
          props: [
            {
              // Pinned up behind it, where it can see it.
              picture: "acorn-card",
              spot: { x: 40, bottom: 54, height: 15 },
              tilt: -4,
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "sit",
              mood: "happy",
              light: 0,
              beats: [{ at: 3500, pose: "blink" }],
              spot: { x: 58, bottom: 14, height: 54 },
            },
          ],
          sounds: [
            {
              text: "hmmm…",
              // Clear of its fleece to the end of the push in.
              x: 23,
              bottom: 8,
              tilt: -3,
              size: "soft",
              at: 1000,
              drift: true,
            },
          ],
        },
      ],
    },
    // What comes next: chapter 2's Keeper, only its shape.
    nextChapterPage(2, {
      element: "water",
      cues: [{ at: 200, cue: "water", volume: 0.8 }],
      props: [
        {
          picture: "tidelotl-shape",
          spot: { x: 50, bottom: 6, height: 66 },
        },
      ],
    }),
  ],
};
