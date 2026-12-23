/**
 * Chapter 2's last pages: panels 14 to 16, its note, what answers it in the
 * dark, and the cliffhanger; then what comes next (chapter-2-ending.ts).
 */
import type { ComicPage } from "../comic-types";
import { HUM_IN_THE_DARK, KEEPER_NOTES } from "../cues/notes";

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
          from: { x: 0, y: 4, zoom: 1.24 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 3000,
        },
        props: [
          {
            picture: "shallows-boat",
            spot: { x: 40, bottom: 26, height: 21 },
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
            spot: { x: 40, bottom: 34, height: 17 },
          },
        ],
        sounds: [
          { text: "DING", x: 20, bottom: 52, tilt: -8, size: "soft", at: 520 },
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
  {
    // Panel 14a · in the dark · 5 s: something tries the note.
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
    // Panel 16 · wide · eye level · 5 s: the garden goes dark.
    id: "went-dark",
    panels: [
      {
        backdrop: "shallows-idol-top",
        width: 1,
        ms: 6800,
        cues: [{ at: 4300, cue: "hum", volume: 0.5 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1000,
        },
        actors: [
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
            // First, as always; then it waits for you.
            who: "tidefin",
            pose: "idle",
            facing: "right",
            legs: [{ at: 4900, ms: 800, to: { x: 7 }, gait: "walk" }],
            turns: [{ at: 5800, facing: "left" }],
            spot: { x: 57, bottom: 13, height: 36 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.night.coming",
            left: 54,
            right: 10,
            top: 26,
            at: 6000,
          },
        ],
        caption: "story.ch2.night.wentDark",
        captionAt: 4200,
      },
    ],
  },
  {
    // What comes next: chapter 3's Keeper, only its shape.
    id: "next",
    panels: [
      {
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
        caption: "story.ch2.night.next",
        captionAt: 500,
      },
    ],
  },
];
