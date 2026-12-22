/**
 * Chapter 1, panel 11: inside the Coliseum, right before its Keeper.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_GO_AWAY: Comic = {
  id: "ch1.goAway",
  place: { before: "c1-t8" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goAway.title",
  pages: [
    {
      id: "no",
      panels: [
        {
          // Panel 11 · full width, low · 4 s: out from its horns.
          backdrop: "arena-day",
          width: 1,
          ms: 4000,
          cues: [
            { at: 200, cue: "settle" },
            { at: 1450, cue: "snort" },
          ],
          camera: {
            from: { x: -8, y: 7, zoom: 1.5 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 2000,
          },
          shake: { at: 1550, strength: "light" },
          puffs: [
            {
              of: "dust",
              x: 78,
              bottom: 6,
              size: 22,
              at: 0,
              ms: 2600,
              blow: 12,
            },
            {
              of: "dust",
              x: 45,
              bottom: 4,
              size: 18,
              at: 200,
              ms: 2800,
              blow: -14,
            },
            // Out of its nose, one puff to each side.
            {
              of: "steam",
              x: 60,
              bottom: 36,
              size: 13,
              at: 1500,
              ms: 1100,
              blow: -70,
              front: true,
            },
            {
              of: "steam",
              x: 66,
              bottom: 36,
              size: 13,
              at: 2300,
              ms: 1100,
              blow: 70,
              front: true,
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "idle",
              mood: "focus",
              light: 1,
              spot: { x: 63, bottom: 9, height: 66 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "up",
              spot: { x: 26, bottom: 5, height: 34 },
            },
          ],
          sounds: [
            {
              text: "SNORT",
              x: 30,
              bottom: 42,
              tilt: -7,
              size: "loud",
              at: 1500,
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goAway.goAway",
              left: 40,
              right: 38,
              top: 10,
              at: 2200,
            },
            {
              who: "wombolder",
              line: "story.ch1.goAway.no",
              left: 3,
              right: 72,
              top: 24,
              at: 3000,
            },
            {
              who: "cragmuff",
              line: "story.ch1.hmph",
              left: 66,
              right: 8,
              top: 10,
              at: 3600,
            },
          ],
        },
      ],
    },
  ],
};
