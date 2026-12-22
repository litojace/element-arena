/**
 * Chapter 4, panel 7: the Observatory, after the fifth stage. Astrabun looks
 * at the moon, close, and leaves in a hurry; then Mystowl, whose own dream
 * you just beat. "Medium, then close": a page each.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_4_DOME: Comic = {
  id: "ch4.dome",
  place: { after: "c4-t5" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.dome.title",
  pages: [
    {
      id: "nice-view",
      panels: [
        {
          // Up the telescope to Astrabun on the stand, its eye to it; it
          // goes still, then it goes.
          backdrop: "heights-observatory",
          width: 1,
          ms: 4200,
          // "The telescope creaking; a hop."
          cues: [
            { at: 250, cue: "creak", volume: 0.7 },
            { at: 2900, cue: "hop" },
          ],
          camera: {
            from: { x: 8, y: -28, zoom: 1.6 },
            to: { x: 1, y: 3, zoom: 1.06 },
            ms: 1500,
          },
          actors: [
            {
              who: "nebula",
              pose: "idle",
              asleep: true,
              facing: "right",
              layer: "mid",
              spot: { x: 37.4, bottom: 6.4, height: 17 },
            },
            {
              who: "astrabun",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [{ at: 1200, mood: "focus" }],
              spot: { x: 61.7, bottom: 44.4, height: 25 },
              blinkOff: { at: 2900 },
            },
          ],
          sounds: [
            {
              text: "fwip",
              x: 71,
              bottom: 41,
              tilt: -9,
              size: "loud",
              at: 2950,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.dome.niceView",
              left: 66,
              right: 3,
              top: 4,
              at: 1600,
            },
            {
              who: "astrabun",
              line: "story.ch4.dome.anyway",
              left: 66,
              right: 3,
              top: 16,
              at: 2400,
            },
          ],
        },
      ],
    },
    {
      id: "prove-me-wrong",
      panels: [
        {
          // Down to the floor: Mystowl, awake and ruffled, the last sparks
          // of the Echo that wore its face going out round it.
          backdrop: "heights-observatory",
          width: 1,
          ms: 4200,
          // "A star's chime."
          cues: [{ at: 700, cue: "chime", volume: 0.6 }],
          camera: {
            from: { x: 14, y: 14, zoom: 1.5 },
            to: { x: 25, y: -25, zoom: 1.5 },
            ms: 1000,
          },
          actors: [
            {
              who: "nebula",
              pose: "idle",
              asleep: true,
              facing: "right",
              layer: "mid",
              spot: { x: 37.4, bottom: 6.4, height: 17 },
            },
            {
              who: "mystowl",
              pose: "idle",
              mood: "hurt",
              moods: [{ at: 1500, mood: "normal" }],
              spot: { x: 20.4, bottom: 3.6, height: 28 },
            },
          ],
          props: [
            {
              picture: "heights-sparks",
              front: true,
              spot: { x: 20.4, bottom: 1, height: 36 },
              motion: { kind: "fade", at: 900 },
            },
          ],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.dome.thatWasMe",
              left: 4,
              right: 40,
              top: 4,
              at: 1200,
            },
            {
              who: "mystowl",
              line: "story.ch4.dome.proveMeWrong",
              left: 4,
              right: 40,
              top: 18,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
