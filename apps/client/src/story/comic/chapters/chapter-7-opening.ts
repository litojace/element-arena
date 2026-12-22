/**
 * Chapter 7's opening, before its first stage: panels 1 to 3a of
 * docs/story/chapter-7.md on claude/story-design. A town split in two by an
 * argument, and two friends who can't let go of each other.
 *
 * (Its "Previously", chapter 6's last panel, comes with that chapter's
 * comics: previously.ts, story.ch7.previously.)
 */
import type { Comic } from "../comic-types";

export const CHAPTER_7_OPENING: Comic = {
  id: "ch7.opening",
  place: { before: "c7-t1" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.title",
  pages: [
    {
      // Panel 1 · establishing · over the town · 5 s: the west lit, then a
      // surge along the storm line, and the east.
      id: "town",
      panels: [
        {
          backdrop: "coilworks-wide-swap",
          width: 1,
          ms: 5000,
          // "A hum of current; thunder that argues with itself."
          cues: [
            { at: 100, cue: "current", volume: 0.7 },
            { at: 2000, cue: "powerDown", volume: 0.5 },
            { at: 3000, cue: "thunder", volume: 0.7 },
            { at: 3500, cue: "grumble" },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -4, y: 5, zoom: 1.22 },
            ms: 5000,
          },
          actors: [
            {
              who: "ribbon",
              pose: "idle",
              layer: "mid",
              noShadow: true,
              spot: { x: 59, bottom: 84, height: 2.6 },
            },
            {
              who: "crackle",
              pose: "idle",
              mood: "hurt",
              layer: "mid",
              noShadow: true,
              tilt: -14,
              spot: { x: 54.2, bottom: 79, height: 13 },
            },
            {
              who: "fizz",
              pose: "idle",
              mood: "hurt",
              layer: "mid",
              noShadow: true,
              tilt: 14,
              spot: { x: 63.8, bottom: 79, height: 13 },
            },
          ],
          caption: "story.ch7.opening.place",
          captionAt: 1000,
        },
      ],
    },
    {
      // Panel 2 · medium · eye level · 4 s: the laundry by the storm line.
      id: "laundry",
      panels: [
        {
          backdrop: "coilworks-street",
          width: 1,
          ms: 4000,
          cues: [
            { at: 500, cue: "static" },
            { at: 700, cue: "grumble", volume: 0.5 },
          ],
          camera: {
            from: { x: -1, y: 0, zoom: 1.04 },
            to: { x: 1.5, y: 0, zoom: 1.08 },
            ms: 4000,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              tag: true,
              spot: { x: 34, bottom: 14, height: 34 },
            },
            {
              who: "rinse",
              pose: "idle",
              facing: "left",
              beats: [{ at: 2600, pose: "jump" }],
              spot: { x: 60, bottom: 14, height: 30 },
            },
          ],
          sounds: [
            {
              text: "tk!",
              x: 72,
              bottom: 57,
              tilt: 6,
              size: "soft",
              at: 500,
              until: 2200,
            },
          ],
          bubbles: [
            {
              who: "rinse",
              line: "story.ch7.opening.notWeather",
              left: 30,
              right: 4,
              top: 7,
              at: 1000,
            },
            {
              who: "rinse",
              line: "story.ch7.opening.arguing",
              left: 30,
              right: 4,
              top: 26,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // Panel 3 · wide: Voltkit streaks over the roof, into Coilemur's tail.
      id: "thwack",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 3400,
          // "A whoosh; a magnetic clang; then a buzz."
          cues: [
            { at: 150, cue: "whoosh" },
            { at: 950, cue: "clang" },
            { at: 1250, cue: "buzz" },
          ],
          shake: { at: 950, strength: "strong" },
          camera: {
            from: { x: 3, y: 0, zoom: 1.08 },
            to: { x: -3, y: 0, zoom: 1.08 },
            ms: 900,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              tag: true,
              spot: { x: 26, bottom: 13, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 55, bottom: 14, height: 36 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [{ at: 950, mood: "dizzy" }],
              spot: { x: 68, bottom: 14, height: 31 },
              walkIn: { from: 46, ms: 950, how: "run" },
            },
          ],
          sounds: [
            {
              text: "THWACK",
              x: 74,
              bottom: 40,
              tilt: -8,
              size: "loud",
              at: 950,
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "quips.voltkit.fastest",
              left: 30,
              right: 3,
              top: 8,
              at: 200,
            },
          ],
        },
      ],
    },
    {
      // Then close: Coilemur, deadpan, and what is stuck to its tail.
      id: "stuck",
      panels: [
        {
          backdrop: "neon-roof-close",
          width: 1,
          ms: 4600,
          cues: [{ at: 200, cue: "buzz", volume: 0.5 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 4600,
          },
          actors: [
            {
              who: "voltkit",
              pose: "idle",
              mood: "dizzy",
              moods: [{ at: 2400, mood: "normal" }],
              tilt: 168,
              noShadow: true,
              spot: { x: 62, bottom: 16, height: 36 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              noShadow: true,
              spot: { x: 40, bottom: 4, height: 60 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "quips.coilemur.stuckTogether",
              left: 3,
              right: 52,
              top: 8,
              at: 500,
            },
            {
              who: "voltkit",
              line: "story.ch7.opening.stuck",
              left: 54,
              right: 3,
              top: 8,
              at: 2300,
            },
            {
              who: "voltkit",
              line: "story.ch7.opening.tussleMe",
              left: 54,
              right: 3,
              top: 30,
              at: 3900,
            },
          ],
        },
      ],
    },
    {
      // Panel 3a · your reply · over your shoulder.
      id: "reply",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 900,
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: 0, y: 0, zoom: 1.14 },
            ms: 900,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              spot: { x: 58, bottom: 20, height: 32 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              spot: { x: 69.5, bottom: 20, height: 28 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 30, bottom: 14, height: 44 },
            },
          ],
        },
      ],
      replies: [
        { id: "letGo", line: "story.ch7.opening.letGo" },
        { id: "kindOfCute", line: "story.ch7.opening.kindOfCute" },
      ],
    },
    {
      id: "clingy",
      panels: [
        {
          backdrop: "neon-roof",
          width: 1,
          ms: 2400,
          camera: {
            from: { x: 0, y: 0, zoom: 1.14 },
            to: { x: -6, y: 1, zoom: 1.3 },
            ms: 1200,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 58, bottom: 20, height: 32 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 69.5, bottom: 20, height: 28 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              spot: { x: 30, bottom: 14, height: 44 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "quips.coilemur.dontLetGo",
              left: 30,
              right: 3,
              top: 8,
              at: 300,
            },
          ],
        },
      ],
    },
  ],
};
