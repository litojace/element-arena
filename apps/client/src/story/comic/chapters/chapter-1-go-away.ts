/**
 * Chapter 1, panel 11 and the silent one before it (the read-through, P12):
 * inside the Coliseum, right before its Keeper.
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
      // From the gate: Cragmuff, small, its horns to a pillar,
      // shaking. It looks up; rocks fall; it pushes down again.
      id: "alone",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 5600,
          cues: [
            { at: 200, cue: "hum", volume: 0.9 },
            { at: 2200, cue: "rumble" },
            { at: 2750, cue: "patter" },
            { at: 3500, cue: "settle" },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.16 },
            ms: 5600,
          },
          shake: { at: 2700, strength: "light" },
          puffs: [
            {
              of: "dust",
              x: 28,
              bottom: 14,
              size: 22,
              at: 2760,
              ms: 2200,
              blow: -10,
            },
            {
              of: "dust",
              x: 74,
              bottom: 14,
              size: 22,
              at: 2820,
              ms: 2200,
              blow: 10,
            },
          ],
          props: [
            // Its picture is wide: the pillar is on its right.
            {
              picture: "arena-pillar",
              spot: { x: 48, bottom: 16, height: 59 },
            },
            {
              picture: "pebbles-a",
              spot: { x: 36, bottom: 9, height: 9 },
              motion: { kind: "hop", at: 900 },
            },
            {
              picture: "pebbles-c",
              spot: { x: 74, bottom: 8, height: 9 },
              motion: { kind: "hop", at: 1250 },
            },
            {
              picture: "rubble-fall-day",
              spot: { x: 26, bottom: -28, height: 40 },
              until: 2850,
              over: 120,
              slide: {
                from: { x: 0, y: -140 },
                at: 1980,
                ms: 860,
                falls: true,
                lands: 14,
              },
            },
            {
              picture: "rubble-fall-day",
              spot: { x: 76, bottom: -28, height: 40 },
              until: 2920,
              over: 120,
              slide: {
                from: { x: 0, y: -140 },
                at: 2050,
                ms: 860,
                falls: true,
                lands: 14,
              },
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "idle",
              facing: "right",
              mood: "focus",
              light: 0.85,
              bears: { lifts: [{ at: 1900, ms: 500 }] },
              spot: { x: 48, bottom: 17, height: 40 },
            },
          ],
          caption: "story.ch1.goAway.holding",
          // Once the stones are down: nothing falls across the words.
          captionAt: 3300,
        },
      ],
    },
    {
      id: "no",
      panels: [
        {
          // Panel 11 · full width, low · 4 s: out from its horns. Cragmuff
          // speaks first, so it stands on the left: the answer reads after it.
          backdrop: "arena-day",
          width: 1,
          ms: 4000,
          cues: [
            { at: 200, cue: "settle" },
            { at: 1450, cue: "snort" },
          ],
          camera: {
            from: { x: 8, y: 7, zoom: 1.5 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 2000,
          },
          shake: { at: 1550, strength: "light" },
          puffs: [
            {
              of: "dust",
              x: 22,
              bottom: 6,
              size: 22,
              at: 0,
              ms: 2600,
              blow: -12,
            },
            {
              of: "dust",
              x: 55,
              bottom: 4,
              size: 18,
              at: 200,
              ms: 2800,
              blow: 14,
            },
            // Out of its nose, one puff to each side.
            {
              of: "steam",
              x: 27,
              bottom: 34,
              size: 13,
              at: 1500,
              ms: 1100,
              blow: -70,
              front: true,
            },
            {
              of: "steam",
              x: 33,
              bottom: 34,
              size: 13,
              at: 2300,
              ms: 1100,
              blow: 70,
              front: true,
            },
          ],
          props: [
            // The pillar it was holding, still behind it.
            {
              picture: "arena-pillar",
              spot: { x: 26, bottom: 15, height: 72 },
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "idle",
              mood: "focus",
              moods: [{ at: 3200, mood: "surprised" }],
              gazes: [{ at: 3200, gaze: "right" }],
              light: 1,
              spot: { x: 30, bottom: 9, height: 61 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "up",
              spot: { x: 73, bottom: 4.5, height: 47 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              spot: { x: 89, bottom: 4.5, height: 43 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "up",
              spot: { x: 57, bottom: 4.5, height: 46 },
            },
          ],
          sounds: [
            {
              text: "SNORT",
              x: 47,
              bottom: 52,
              tilt: 7,
              size: "loud",
              at: 1500,
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.goAway.goAway",
              left: 30,
              right: 41,
              top: 6,
              at: 2200,
            },
            {
              who: "wombolder",
              line: "story.ch1.goAway.no",
              // On the first row: the last word reads after it, not before.
              left: 72,
              right: 3,
              top: 8,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Its last word, on its own: beside "Go away" it would read before
      // the "No." it answers.
      id: "hmph",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 2400,
          cues: [{ at: 350, cue: "snort", volume: 0.6 }],
          camera: {
            from: { x: 0, y: -1, zoom: 1.12 },
            to: { x: 0, y: -1, zoom: 1.2 },
            ms: 2400,
          },
          puffs: [
            {
              of: "steam",
              x: 53,
              bottom: 22,
              size: 20,
              at: 400,
              ms: 1300,
              blow: 90,
              front: true,
            },
          ],
          props: [
            {
              picture: "arena-pillar",
              spot: { x: 40, bottom: -14, height: 128 },
            },
          ],
          actors: [
            {
              who: "cragmuff",
              pose: "idle",
              mood: "focus",
              light: 1,
              spot: { x: 46, bottom: -12, height: 100 },
            },
          ],
          bubbles: [
            {
              who: "cragmuff",
              line: "story.ch1.hmph",
              left: 70,
              right: 8,
              top: 14,
              at: 900,
            },
          ],
        },
      ],
    },
  ],
};
