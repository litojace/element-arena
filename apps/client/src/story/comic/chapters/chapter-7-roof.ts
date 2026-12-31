/**
 * Chapter 7 after its first stage: how Voltkit takes the tussle, what the
 * storm did to Coilemur's tail, and the surge that wakes the Echoes.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_ROOF: Comic = {
  id: "ch7.roof",
  place: { after: "c7-t1" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.roof.title",
  pages: [
    {
      // On its back, pleased, and reeled in by the tail's charge.
      id: "good-tussle",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 4200,
          // "The tail sliding on the roof; rain starting."
          cues: [
            { at: 100, cue: "rain", volume: 0.8 },
            { at: 1000, cue: "tailSlide" },
          ],
          camera: {
            from: { x: -3, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.08 },
            at: 800,
            ms: 2200,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 22, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 46, bottom: 14, height: 36 },
            },
            {
              who: "voltkit",
              pose: "idle",
              mood: "dizzy",
              moods: [{ at: 400, mood: "happy" }],
              tilt: 90,
              // As long lying down as it is tall beside Coilemur (the opening).
              spot: { x: 56, bottom: 14, height: 31 },
              walkIn: { from: 26, at: 1000, ms: 1700, how: "pulled" },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.roof.youLead",
              left: 40,
              right: 3,
              top: 10,
              at: 2800,
            },
          ],
        },
      ],
    },
    {
      // Closer: the tail, what charged it, and when it will let go.
      id: "attached",
      panels: [
        {
          backdrop: "neon-roof-close",
          width: 1,
          ms: 6400,
          cues: [
            { at: 200, cue: "buzz", volume: 0.5 },
            { at: 2600, cue: "grumble", volume: 0.3 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.07 },
            ms: 6400,
          },
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "focus",
              moods: [{ at: 4600, mood: "happy" }],
              noShadow: "cut off",
              spot: { x: 53, bottom: -9, height: 55 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              spot: { x: 40, bottom: -9, height: 62 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              noShadow: "cut off",
              spot: { x: 16, bottom: -9, height: 60 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.roof.notMe",
              left: 2,
              right: 58,
              top: 8,
              at: 500,
            },
            {
              who: "voltkit",
              line: "story.ch7.roof.whenTheyDo",
              left: 46,
              right: 2,
              top: 8,
              at: 2600,
            },
            {
              who: "voltkit",
              line: "story.ch7.roof.together",
              left: 46,
              right: 2,
              top: 28,
              at: 4800,
            },
          ],
        },
      ],
    },
    {
      // Down in the street: current along the ground, and what it wakes:
      // a copy of each of them, and one of somebody not met yet.
      id: "surge-coming",
      panels: [
        {
          backdrop: "coilworks-street",
          width: 1,
          ms: 6600,
          cues: [
            { at: 300, cue: "static" },
            { at: 1500, cue: "surge" },
          ],
          shake: { at: 2100, strength: "light" },
          camera: {
            from: { x: 2, y: 0, zoom: 1.06 },
            to: { x: -2, y: 0, zoom: 1.06 },
            at: 1500,
            ms: 1600,
          },
          props: [
            {
              picture: "street-surge",
              spot: { x: 60, bottom: 13, height: 15 },
              at: 1700,
              over: 300,
              grow: {
                from: { x: 0.05, y: 1 },
                about: { x: 96, y: 86 },
                at: 1700,
                ms: 700,
              },
            },
          ],
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 34.5, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 26, bottom: 14, height: 30 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 13, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: true,
              spot: { x: 62, bottom: 20.5, height: 26.6 },
              comes: { at: 2300, ms: 500 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: true,
              spot: { x: 76, bottom: 20.5, height: 23.6 },
              comes: { at: 2600, ms: 500 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: true,
              spot: { x: 90, bottom: 20.5, height: 26.6 },
              comes: { at: 2900, ms: 500 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.roof.myFur",
              left: 2,
              right: 58,
              top: 8,
              at: 500,
            },
            {
              who: "coilemur",
              line: "story.ch7.roof.wakesEchoes",
              left: 45,
              right: 2,
              top: 8,
              at: 3200,
            },
            {
              who: "coilemur",
              line: "story.ch7.roof.everyOne",
              left: 45,
              right: 2,
              top: 26,
              at: 5000,
            },
          ],
        },
      ],
    },
  ],
};
