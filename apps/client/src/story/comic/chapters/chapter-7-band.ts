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
            { at: 500, cue: "strum" },
            { at: 1500, cue: "strum", volume: 0.8 },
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
              noShadow: "cut off",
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
              noShadow: "cut off",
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
            { at: 1100, cue: "strum" },
            { at: 2100, cue: "strum", volume: 0.8 },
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
              spot: { x: 34, bottom: 14, height: 34 },
            },
            {
              who: "amp",
              pose: "idle",
              beats: [{ at: 1100, pose: "victory" }],
              spot: { x: 66, bottom: 14, height: 34 },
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
            from: { x: 14, y: -6, zoom: 1.42 },
            to: { x: -22, y: -6, zoom: 1.46 },
            ms: 2600,
          },
          actors: [
            {
              who: "spike",
              pose: "idle",
              facing: "right",
              spot: { x: 47, bottom: 14, height: 34 },
            },
            {
              who: "amp",
              pose: "idle",
              facing: "left",
              mood: "normal",
              spot: { x: 85, bottom: 14, height: 34 },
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
      // Who came to listen. (Dense: the stage's stripes run behind them.)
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
              echo: "dense",
              spot: { x: 20, bottom: 6, height: 43 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "up",
              echo: "dense",
              spot: { x: 35, bottom: 6, height: 38 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "up",
              echo: "dense",
              spot: { x: 50, bottom: 6, height: 43 },
            },
            {
              who: "amp",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 76, bottom: 12.2, height: 36 },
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
      // And who is on the big screen: you, watching from the floor.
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
              facing: "left",
              tag: true,
              layer: "near",
              spot: { x: 73, bottom: 18, height: 34 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "down",
              mood: "happy",
              on: "the big screen",
              spot: { x: 60, bottom: 20, height: 52 },
            },
            {
              who: "spike",
              pose: "idle",
              facing: "right",
              mood: "happy",
              layer: "near",
              spot: { x: 27, bottom: 18, height: 38 },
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
