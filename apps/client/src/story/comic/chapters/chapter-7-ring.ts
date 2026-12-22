/**
 * Chapter 7, panel 10 of docs/story/chapter-7.md on claude/story-design:
 * the top of the Conductor Ring, and the Keepers who hold on too hard.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_RING: Comic = {
  id: "ch7.ring",
  place: { before: "c7-t8" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.ring.title",
  pages: [
    {
      // Panel 10 · wide · low angle: the two of them, whole at last.
      id: "visitors",
      panels: [
        {
          backdrop: "ring-storm",
          width: 1,
          ms: 4800,
          // "The ribbon's crackle, fraying; thunder from both sides."
          cues: [
            { at: 700, cue: "fray" },
            { at: 1500, cue: "thunder", volume: 0.5 },
            { at: 3200, cue: "grumble", volume: 0.7 },
          ],
          shake: { at: 800, strength: "light" },
          camera: {
            from: { x: 0, y: -6, zoom: 1.5 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 1500,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              mood: "focus",
              light: 0.4,
              noShadow: true,
              spot: { x: 52, bottom: 38, height: 12, width: 46 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "hurt",
              noShadow: true,
              tilt: -14,
              spot: { x: 29, bottom: 30, height: 35.5 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "hurt",
              noShadow: true,
              tilt: 14,
              spot: { x: 75, bottom: 30, height: 35.5 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "up",
              spot: { x: 42, bottom: 13.5, height: 24 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              spot: { x: 52, bottom: 13.5, height: 24 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              spot: { x: 61, bottom: 13.5, height: 21 },
            },
          ],
          sounds: [
            {
              text: "KRZZZT",
              x: 44,
              bottom: 66,
              tilt: -5,
              size: "loud",
              at: 800,
              until: 1800,
            },
          ],
          bubbles: [
            {
              who: "fizz",
              line: "story.ch7.ring.visitors",
              left: 7,
              right: 43,
              top: 7,
              at: 1800,
            },
            {
              who: "crackle",
              line: "story.ch7.ring.tellFizz",
              left: 59,
              right: 4,
              top: 7,
              at: 3500,
            },
          ],
        },
      ],
    },
    {
      // Then close on the ribbon's middle: it is fraying, and they know.
      id: "we-know",
      panels: [
        {
          backdrop: "ring-storm-close",
          width: 1,
          ms: 4200,
          cues: [
            { at: 300, cue: "fray" },
            { at: 2500, cue: "thunder", volume: 0.6 },
            { at: 2600, cue: "grumble", volume: 0.6 },
          ],
          shake: { at: 2500, strength: "light" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 1000,
          },
          actors: [
            // Beside the twins, so nothing stands before the ribbon.
            {
              who: "coilemur",
              pose: "idle",
              mood: "focus",
              noShadow: true,
              facing: "right",
              spot: { x: 10.6, bottom: 5, height: 40 },
            },
            {
              who: "ribbon",
              pose: "idle",
              mood: "focus",
              light: 0.5,
              noShadow: true,
              // From under one bell to under the other, clear of their mouths: they
              // hold still, arms sway.
              spot: { x: 57, bottom: 16.5, height: 27, width: 53 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "hurt",
              facing: "right",
              noShadow: true,
              tilt: -8,
              spot: { x: 31, bottom: 8, height: 58 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "hurt",
              facing: "left",
              noShadow: true,
              tilt: 8,
              spot: { x: 83, bottom: 8, height: 58 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.ring.itSnaps",
              left: 2,
              right: 60,
              top: 8,
              at: 500,
            },
            {
              who: "ribbon",
              line: "story.ch7.ring.weKnow",
              left: 56,
              right: 26,
              top: 10,
              at: 2500,
            },
          ],
        },
      ],
    },
  ],
};
