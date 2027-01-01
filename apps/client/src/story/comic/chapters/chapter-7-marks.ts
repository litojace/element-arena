/**
 * Chapter 7 before stage 5: the end of the line, the Echo with the Twins'
 * trick, what plus and minus do, and how Voltkit gets off the tail.
 */
import type { Comic, ComicActor } from "../comic-types";

/** The one in the way, from further off while its marks are the matter. */
const BIG_ECHO_FAR_OFF: ComicActor = {
  who: "coilemur",
  pose: "idle",
  facing: "left",
  mood: "focus",
  echo: true,
  spot: { x: 89.5, bottom: 19.5, height: 33 },
};

export const CHAPTER_7_MARKS: Comic = {
  id: "ch7.marks",
  place: { before: "c7-t5" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.marks.title",
  pages: [
    {
      // The Magnet Yard, from the tram.
      id: "end-of-the-line",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 6200,
          cues: [
            { at: 200, cue: "tramBell", volume: 0.7 },
            { at: 700, cue: "rain", volume: 0.6 },
          ],
          camera: {
            from: { x: 2, y: 0, zoom: 1.05 },
            to: { x: -1, y: 0, zoom: 1.05 },
            ms: 5000,
          },
          actors: [
            {
              who: "ampere",
              pose: "idle",
              facing: "right",
              mood: "normal",
              spot: { x: 26, bottom: 14, height: 29 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 45, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              spot: { x: 67, bottom: 14, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              spot: { x: 59, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "ampere",
              line: "story.ch7.marks.endOfLine",
              left: 3,
              right: 38,
              top: 8,
              at: 700,
            },
            {
              who: "ampere",
              line: "story.ch7.marks.stuckTogether",
              left: 3,
              right: 38,
              top: 28,
              at: 2900,
            },
            {
              who: "voltkit",
              line: "story.ch7.marks.knowTheFeeling",
              left: 62,
              right: 3,
              top: 28,
              at: 5000,
            },
          ],
        },
      ],
    },
    {
      // The one that stands in the way, big, at the far gate.
      id: "captain",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 5200,
          cues: [
            { at: 200, cue: "static", volume: 0.7 },
            { at: 700, cue: "rain", volume: 0.5 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 5200,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 25, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 46.5, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 38, bottom: 14, height: 30 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              echo: true,
              spot: { x: 77, bottom: 14, height: 53 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.marks.twinsTrick",
              left: 24,
              right: 38,
              top: 8,
              at: 600,
            },
            {
              who: "coilemur",
              line: "story.ch7.marks.tooLong",
              left: 28,
              right: 34,
              top: 28,
              at: 2900,
            },
          ],
        },
      ],
    },
    {
      // What its marks do, before anyone says it: a plus and a minus come
      // together and sit still in one ring; two that match shove apart.
      // (YOU are the minus: Voltkit's opposite, as in the stage that follows.)
      id: "the-marks",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 5600,
          cues: [
            { at: 700, cue: "static" },
            { at: 1500, cue: "clang", volume: 0.7 },
            { at: 1700, cue: "boing", volume: 0.6 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 5600,
          },
          props: [
            {
              picture: "calm-ring",
              spot: { x: 68.5, bottom: 6, height: 21 },
              at: 1500,
              over: 400,
            },
            {
              picture: "bucket-plus",
              spot: { x: 64.5, bottom: 12, height: 34 },
              slide: { from: { x: -7, y: 0 }, at: 800, ms: 700 },
            },
            {
              picture: "bucket-minus",
              spot: { x: 72.5, bottom: 12, height: 34 },
              slide: { from: { x: 7, y: 0 }, at: 800, ms: 700 },
            },
            {
              picture: "bucket-plus",
              spot: { x: 84, bottom: 12, height: 34 },
              tilt: -7,
              front: true,
              slide: { from: { x: 6, y: 0 }, at: 1000, ms: 600 },
            },
            {
              picture: "bucket-plus",
              spot: { x: 94, bottom: 12, height: 34 },
              tilt: 7,
              front: true,
              slide: { from: { x: -6, y: 0 }, at: 1000, ms: 600 },
            },
            {
              picture: "mark-minus",
              spot: { x: 19, bottom: 36, height: 20 },
              at: 2300,
              over: 300,
              front: true,
            },
            {
              picture: "mark-plus",
              spot: { x: 36, bottom: 36, height: 20 },
              at: 2300,
              over: 300,
              front: true,
            },
            {
              picture: "mark-plus",
              spot: { x: 57.5, bottom: 36, height: 20 },
              at: 2300,
              over: 300,
              front: true,
            },
          ],
          actors: [
            BIG_ECHO_FAR_OFF,
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 26, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              mood: "focus",
              spot: { x: 50.5, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              spot: { x: 42, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.marks.weMatch",
              left: 3,
              right: 40,
              top: 8,
              at: 3200,
            },
          ],
        },
      ],
    },
    {
      // Two that match can't stay together: off the tail, and over to you.
      id: "sproing",
      panels: [
        {
          backdrop: "magnet-yard",
          width: 1,
          ms: 4600,
          cues: [
            { at: 700, cue: "sproing" },
            { at: 750, cue: "whoosh", volume: 0.6 },
            { at: 1500, cue: "static", volume: 0.6 },
          ],
          shake: { at: 700, strength: "light" },
          camera: {
            from: { x: -3, y: 0, zoom: 1.06 },
            to: { x: 2, y: 0, zoom: 1.06 },
            at: 600,
            ms: 1000,
          },
          props: [
            {
              picture: "calm-ring",
              spot: { x: 35, bottom: 3, height: 22 },
              at: 1700,
              over: 400,
            },
            {
              picture: "mark-plus",
              spot: { x: 77, bottom: 38, height: 20 },
              front: true,
            },
            {
              picture: "mark-plus",
              spot: { x: 55, bottom: 38, height: 20 },
              until: 600,
              over: 250,
              front: true,
            },
            {
              picture: "mark-plus",
              spot: { x: 48, bottom: 36, height: 20 },
              at: 1500,
              over: 300,
              front: true,
            },
            {
              picture: "mark-minus",
              spot: { x: 22, bottom: 38, height: 20 },
              front: true,
            },
          ],
          actors: [
            BIG_ECHO_FAR_OFF,
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              spot: { x: 29, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "dizzy",
              moods: [{ at: 1500, mood: "happy" }],
              begins: { x: 20, up: 0 },
              legs: [{ at: 700, ms: 800, to: { x: 0, up: 0 }, leap: 26 }],
              spot: { x: 41, bottom: 14, height: 30 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              mood: "focus",
              moods: [{ at: 900, mood: "happy" }],
              spot: { x: 69.5, bottom: 14, height: 35 },
            },
          ],
          sounds: [
            {
              text: "SPROING",
              x: 78,
              bottom: 66,
              tilt: 8,
              size: "loud",
              at: 700,
              until: 2100,
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.marks.free",
              left: 3,
              right: 30,
              top: 8,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
