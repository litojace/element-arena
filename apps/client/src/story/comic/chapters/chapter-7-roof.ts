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
          // (Over the rain.)
          cues: [
            { at: 500, cue: "tailSlide", volume: 1.5 },
            // Its tail bumps into Coilemur's.
            { at: 2200, cue: "softBump", volume: 1.5 },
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
              // From the first tug until it bumps into it.
              charged: { at: 500, until: 2250 },
              spot: { x: 46, bottom: 14, height: 36 },
            },
            {
              who: "voltkit",
              pose: "sit",
              // Its back to the tail that pulls it in.
              facing: "right",
              mood: "dizzy",
              spot: { x: 56.5, bottom: 14, height: 31 },
              walkIn: { from: 26, at: 500, ms: 1700, how: "pulled" },
            },
          ],
          puffs: [
            // Its tail's light where it is a still (Low graphics).
            {
              of: "charge",
              x: 49.1,
              bottom: 13,
              size: 23,
              at: 500,
              ms: 2400,
            },
            // The wet roof, off its heels, more of it as it goes faster.
            ...[
              { at: 1240, x: 83.9, size: 3.5 },
              { at: 1400, x: 82.6, size: 4.2 },
              { at: 1540, x: 80.5, size: 5.0 },
              { at: 1660, x: 78.0, size: 5.8 },
              { at: 1770, x: 75.1, size: 6.5 },
              { at: 1870, x: 71.9, size: 7.2 },
              { at: 1960, x: 68.6, size: 8.0 },
              { at: 2040, x: 65.3, size: 8.8 },
            ].map(
              (skid) =>
                ({
                  of: "spray",
                  bottom: 12.6,
                  ms: 340,
                  blow: -14,
                  front: true,
                  ...skid,
                }) as const,
            ),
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
          // It runs up the street, and lies there spitting.
          cues: [
            { at: 1500, cue: "surge" },
            {
              at: 3900,
              cue: "static",
              volume: 0.6,
              repeat: { times: 2, every: 650 },
            },
          ],
          shake: { at: 2100, strength: "light" },
          camera: {
            from: { x: 2, y: 0, zoom: 1.06 },
            to: { x: -2, y: 0, zoom: 1.06 },
            at: 1500,
            ms: 1600,
          },
          // (It sets out with its sound, and the first Echo comes once it has
          // run the street.)
          waters: [
            {
              of: "street-surge",
              x: 62.5,
              bottom: 17,
              size: 0.88,
              lands: 1500,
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
