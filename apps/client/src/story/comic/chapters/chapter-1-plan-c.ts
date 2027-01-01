/**
 * Chapter 1, after its third stage (the read-through, P6): on top of the
 * tallest column, the Coliseum right there; then the column goes over.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_PLAN_C: Comic = {
  id: "ch1.planC",
  place: { after: "c1-t3" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.planC.title",
  pages: [
    {
      id: "top",
      panels: [
        {
          backdrop: "heights",
          width: 1,
          ms: 3200,
          camera: {
            // (Down a little: sky enough for three lines clear of Pangrove's
            // sprout, on the lowest phone.)
            from: { x: 2, y: 2.4, zoom: 1.05 },
            to: { x: -2, y: 3.8, zoom: 1.08 },
            ms: 3200,
          },
          props: [
            { picture: "column-top", spot: { x: 29, bottom: -14, height: 48 } },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 15, bottom: 24, height: 31 },
            },
            {
              who: "wombolder",
              pose: "victory",
              mood: "happy",
              facing: "right",
              spot: { x: 29, bottom: 24, height: 37 },
            },
            {
              who: "pangrove",
              pose: "idle",
              facing: "right",
              mood: "gentle",
              crest: { lean: 0.8 },
              spot: { x: 42, bottom: 24, height: 36 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planC.see",
              // (Between the two: further right its tail starts over the
              // sprout.)
              left: 28,
              right: 50,
              top: 2,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // It leans. They lean. Nobody says anything.
      id: "four-seconds",
      panels: [
        {
          backdrop: "heights",
          width: 1,
          ms: 4000,
          // It grinds for as long as it tips.
          cues: [{ at: 1000, cue: "columnTips" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 4000,
          },
          props: [
            {
              picture: "column-top",
              spot: { x: 29, bottom: -14, height: 48 },
              tilt: 13,
              motion: { kind: "tip", at: 1000 },
            },
          ],
          puffs: [
            {
              of: "dust",
              x: 20,
              bottom: 2,
              size: 20,
              at: 1100,
              ms: 2400,
              blow: -20,
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              moods: [{ at: 1200, mood: "worried" }],
              gazes: [{ at: 1200, gaze: "down" }],
              noShadow: "the ground tips",
              begins: { x: -3.4, up: -9 },
              legs: [{ at: 1000, ms: 1600, to: { x: 0, up: 0 } }],
              on: "the tipping column",
              spot: { x: 18.4, bottom: 33, height: 31 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: "the ground tips",
              moods: [{ at: 1300, mood: "normal" }],
              begins: { x: -2.8, up: 0 },
              legs: [{ at: 1000, ms: 1600, to: { x: 0, up: 0 } }],
              on: "the tipping column",
              spot: { x: 31.8, bottom: 23, height: 37 },
            },
            {
              who: "pangrove",
              pose: "idle",
              facing: "right",
              mood: "gentle",
              moods: [{ at: 1500, mood: "normal" }],
              noShadow: "the ground tips",
              crest: { lean: 0.8 },
              begins: { x: -2.4, up: 10 },
              legs: [{ at: 1000, ms: 1600, to: { x: 0, up: 0 } }],
              on: "the tipping column",
              spot: { x: 44.4, bottom: 14, height: 36 },
            },
          ],
          caption: "story.ch1.planC.fourSeconds",
          captionAt: 2200,
        },
      ],
    },
    {
      // The same three, in the same order, at the bottom.
      id: "bottom",
      panels: [
        {
          backdrop: "columns-dug",
          width: 1,
          ms: 3600,
          cues: [
            {
              at: 100,
              cue: "touchDown",
              semitones: -5,
              repeat: { times: 3, every: 170 },
            },
          ],
          shake: { at: 120, strength: "strong" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.07 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 3600,
          },
          puffs: [
            {
              of: "dust",
              x: 20,
              bottom: 6,
              size: 46,
              at: 0,
              ms: 2600,
              blow: -20,
              front: true,
            },
            {
              of: "dust",
              x: 38,
              bottom: 4,
              size: 54,
              at: 0,
              ms: 2900,
              front: true,
            },
            {
              of: "dust",
              x: 57,
              bottom: 6,
              size: 46,
              at: 0,
              ms: 2600,
              blow: 20,
              front: true,
            },
          ],
          actors: [
            {
              who: "you",
              pose: "sit",
              facing: "right",
              tag: true,
              mood: "dizzy",
              moods: [{ at: 1800, mood: "normal" }],
              spot: { x: 22, bottom: 16, height: 31 },
            },
            {
              who: "wombolder",
              pose: "sit",
              facing: "right",
              mood: "dizzy",
              moods: [{ at: 1900, mood: "ashamed" }],
              spot: { x: 38, bottom: 16, height: 37 },
            },
            {
              who: "pangrove",
              pose: "sit",
              facing: "right",
              mood: "dizzy",
              crest: { lean: 0.8 },
              spot: { x: 54, bottom: 16, height: 36 },
            },
          ],
          sounds: [
            {
              text: "KRUMP!",
              x: 72,
              bottom: 36,
              tilt: -8,
              size: "loud",
              at: 120,
              until: 1700,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planC.planC",
              left: 26,
              right: 40,
              top: 12,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      // Off it goes, so the next road is yours alone.
      id: "scout",
      panels: [
        {
          backdrop: "columns-dug",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: -3, y: 0, zoom: 1.12 },
            ms: 4600,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 14, bottom: 16, height: 33 },
            },
            {
              who: "pangrove",
              pose: "idle",
              facing: "left",
              moods: [{ at: 2600, mood: "gentle" }],
              crest: { lean: 0.8 },
              spot: { x: 76, bottom: 16, height: 36 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "gentle",
              begins: { x: -8 },
              legs: [{ at: 200, ms: 900, to: { x: 0 }, gait: "walk" }],
              beats: [{ at: 1500, pose: "basic" }],
              spot: { x: 40, bottom: 16, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.planC.scout",
              left: 5,
              right: 52,
              top: 7,
              at: 900,
            },
            {
              who: "pangrove",
              line: "story.ch1.planC.fillHoles",
              left: 54,
              right: 3,
              top: 9,
              at: 2600,
            },
          ],
        },
      ],
    },
  ],
};
