/**
 * Chapter 7 before the side stage: the works floor's band can't keep time any
 * more, has a chair nobody can account for, and an odd front row. Nobody says
 * what the chair is for.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_BAND: Comic = {
  id: "ch7.band",
  place: { before: "c7-s2" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.band.title",
  pages: [
    {
      // A chord, then itself again, a second late.
      id: "off-beat",
      panels: [
        {
          backdrop: "coilworks-floor",
          width: 0.5,
          ms: 3200,
          cues: [
            { at: 500, cue: "guitar" },
            { at: 1300, cue: "guitar", volume: 0.5 },
            { at: 1400, cue: "powerDown", volume: 0.3 },
          ],
          camera: {
            from: { x: -9.5, y: 0, zoom: 1.2 },
            to: { x: -10, y: 0, zoom: 1.24 },
            ms: 3200,
          },
          actors: [
            {
              who: "amp",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              noShadow: true,
              beats: [{ at: 500, pose: "victory" }],
              spot: { x: 42, bottom: -6, height: 54 },
            },
          ],
          bubbles: [
            {
              who: "amp",
              line: "story.ch7.band.twice",
              left: 6,
              right: 6,
              top: 8,
              at: 1700,
            },
          ],
        },
        {
          backdrop: "coilworks-floor",
          width: 0.5,
          ms: 3200,
          cues: [{ at: 300, cue: "muffled", volume: 0.3 }],
          camera: {
            from: { x: 9.5, y: 0, zoom: 1.2 },
            to: { x: 10, y: 0, zoom: 1.24 },
            ms: 3200,
          },
          actors: [
            {
              who: "spike",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: true,
              spot: { x: 58, bottom: -6, height: 54 },
            },
          ],
          bubbles: [
            {
              who: "spike",
              line: "story.ch7.band.keptTime",
              left: 6,
              right: 6,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // All seven of them. And then the count.
      id: "sound-check",
      panels: [
        {
          backdrop: "coilworks-floor",
          width: 1,
          ms: 3400,
          cues: [
            { at: 1100, cue: "guitar" },
            { at: 2100, cue: "guitar", volume: 0.5 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3400,
          },
          actors: [
            {
              who: "spike",
              pose: "idle",
              beats: [{ at: 300, pose: "wave" }],
              spot: { x: 34, bottom: 18, height: 34 },
            },
            {
              who: "amp",
              pose: "idle",
              beats: [{ at: 1100, pose: "victory" }],
              spot: { x: 66, bottom: 18, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "spike",
              line: "story.ch7.band.soundCheck",
              left: 4,
              right: 36,
              top: 8,
              at: 400,
            },
            {
              who: "amp",
              line: "story.ch7.band.eightChairs",
              left: 50,
              right: 4,
              top: 26,
              at: 2000,
            },
          ],
        },
      ],
    },
    {
      // Along the chairs to the empty one, dusted.
      id: "eighth-chair",
      panels: [
        {
          backdrop: "coilworks-floor",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 14, y: 0, zoom: 1.42 },
            to: { x: -22, y: 0, zoom: 1.46 },
            ms: 2600,
          },
          actors: [
            {
              who: "spike",
              pose: "idle",
              facing: "right",
              spot: { x: 47, bottom: 18, height: 34 },
            },
            {
              who: "amp",
              pose: "idle",
              facing: "left",
              mood: "normal",
              spot: { x: 85, bottom: 18, height: 34 },
            },
          ],
          bubbles: [
            {
              who: "spike",
              line: "story.ch7.band.alwaysEight",
              left: 3,
              right: 50,
              top: 8,
              at: 2300,
            },
            {
              who: "amp",
              line: "story.ch7.band.weDustIt",
              left: 54,
              right: 2,
              top: 8,
              at: 4000,
            },
          ],
        },
      ],
    },
    {
      // Who came to listen.
      id: "front-row",
      panels: [
        {
          backdrop: "coilworks-floor",
          width: 1,
          ms: 3000,
          cues: [{ at: 200, cue: "static", volume: 0.6 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 3000,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              echo: true,
              noShadow: true,
              spot: { x: 30, bottom: 2, height: 38 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              echo: true,
              noShadow: true,
              spot: { x: 42, bottom: -2, height: 36 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "up",
              echo: true,
              noShadow: true,
              spot: { x: 54, bottom: 2, height: 38 },
            },
            {
              who: "amp",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              noShadow: true,
              spot: { x: 74, bottom: 8, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "amp",
              line: "story.ch7.band.allEchoes",
              left: 30,
              right: 6,
              top: 8,
              at: 600,
            },
          ],
        },
      ],
    },
    {
      // And who is on the big screen.
      id: "big-screen",
      panels: [
        {
          backdrop: "coilworks-screen",
          width: 1,
          ms: 3400,
          cues: [{ at: 200, cue: "buzz", volume: 0.5 }],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "down",
              mood: "happy",
              spot: { x: 60, bottom: 20, height: 52 },
            },
            {
              who: "spike",
              pose: "idle",
              facing: "right",
              mood: "happy",
              layer: "near",
              noShadow: true,
              spot: { x: 27, bottom: 1, height: 42 },
            },
          ],
          bubbles: [
            {
              who: "spike",
              line: "story.ch7.band.lookHuge",
              left: 3,
              right: 56,
              top: 4,
              at: 600,
            },
          ],
        },
      ],
    },
  ],
};
