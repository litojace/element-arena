/**
 * Chapter 7, panel 7 of docs/story/chapter-7.md on claude/story-design: the
 * tram brings two old friends, and something in its rail stops humming.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_TRAM: Comic = {
  id: "ch7.tram",
  place: { after: "c7-t4" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.tram.title",
  pages: [
    {
      // Panel 7 · medium · slightly low · 8 s: an empty rail that hums, then
      // the tram.
      id: "arrives",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 5000,
          // "A tiny hum in the metal; a tram bell."
          cues: [
            { at: 300, cue: "mm" },
            { at: 1200, cue: "tramBell" },
          ],
          shake: { at: 1900, strength: "light" },
          camera: {
            from: { x: 0, y: 4, zoom: 1.14 },
            to: { x: 0, y: 0, zoom: 1.03 },
            at: 900,
            ms: 1200,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 60, bottom: 17, height: 52 },
              motion: { kind: "arrive", at: 1100 },
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 24, bottom: 14, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 52, bottom: 14, height: 34 },
              rise: { at: 2200, ms: 300 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              spot: { x: 72, bottom: 15, height: 34 },
              rise: { at: 2500, ms: 300 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 36,
              bottom: 5,
              tilt: -4,
              size: "soft",
              at: 300,
              drift: true,
            },
            {
              text: "ding-ding",
              x: 78,
              bottom: 74,
              tilt: 5,
              size: "soft",
              at: 1200,
              until: 2300,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch7.tram.fastest",
              left: 14,
              right: 34,
              top: 8,
              at: 2700,
            },
            {
              who: "tidefin",
              line: "story.ch7.tram.hadntLeft",
              left: 56,
              right: 3,
              top: 24,
              at: 4200,
            },
          ],
        },
      ],
    },
    {
      // The rail again, and it is cut off. Nobody looks down.
      id: "find-it",
      panels: [
        {
          backdrop: "coilworks-stop",
          width: 1,
          ms: 3000,
          cues: [{ at: 300, cue: "mm", cutAfter: 0.35 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.12 },
            ms: 3000,
          },
          props: [
            {
              picture: "coilworks-tram",
              spot: { x: 60, bottom: 17, height: 52 },
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              spot: { x: 24, bottom: 14, height: 34 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              moods: [{ at: 600, mood: "focus" }],
              spot: { x: 52, bottom: 14, height: 34 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              spot: { x: 72, bottom: 15, height: 34 },
            },
          ],
          sounds: [
            {
              text: "m",
              x: 37,
              bottom: 5,
              tilt: -4,
              size: "soft",
              at: 300,
              until: 750,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch7.tram.findIt",
              left: 14,
              right: 24,
              top: 8,
              at: 650,
            },
          ],
        },
      ],
    },
  ],
};
