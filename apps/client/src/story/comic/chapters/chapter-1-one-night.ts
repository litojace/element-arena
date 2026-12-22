/**
 * Chapter 1, panels 15 to 17, its last: the pillar rings, a letter comes by
 * water, and that night the ground answers. Then what comes next.
 */
import type { Comic } from "../comic-types";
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
          backdrop: "square",
          width: 1,
          ms: 5000,
          cues: [
            { at: 500, cue: "bonk" },
            { at: 1000, cue: "keeperNote", semitones: KEEPER_NOTES.do },
            { at: 4200, cue: "mm" },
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
              spot: { x: 76, bottom: 14, height: 20 },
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
            },
            {
              text: "mm~",
              x: 88,
              bottom: 34,
              tilt: -6,
              size: "soft",
              at: 4200,
              drift: true,
            },
          ],
          caption: "story.ch1.oneNight.rangTrue",
          captionAt: 3500,
        },
      ],
    },
    {
      // Panel 16 · medium, high angle · 4.5 s, the same morning.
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
                at: 1600,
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
              noShadow: true,
              spot: { x: 27, bottom: 41, height: 29 },
            },
            {
              who: "wombolder",
              pose: "idle",
              noShadow: true,
              moods: [{ at: 1600, mood: "focus" }],
              spot: { x: 73, bottom: 34, height: 38 },
            },
          ],
          bubbles: [
            {
              who: "plod",
              line: "story.ch1.oneNight.hundredYears",
              left: 2,
              right: 66,
              top: 7,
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
      // Panel 17 · wide, then its ear · 5 s: night in the Coliseum.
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
              x: 26,
              bottom: 8,
              tilt: -3,
              size: "soft",
              at: 1000,
              drift: true,
            },
          ],
          caption: "story.ch1.oneNight.hummedBack",
          captionAt: 600,
        },
      ],
    },
    {
      // What comes next: chapter 2's Keeper, only its shape.
      id: "next",
      panels: [
        {
          backdrop: "close",
          element: "water",
          width: 1,
          ms: 2500,
          cues: [{ at: 200, cue: "water", volume: 0.8 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 2500,
          },
          props: [
            {
              picture: "tidelotl-shape",
              spot: { x: 50, bottom: 6, height: 66 },
            },
          ],
          actors: [],
          caption: "story.ch1.oneNight.next",
          captionAt: 500,
        },
      ],
    },
  ],
};
