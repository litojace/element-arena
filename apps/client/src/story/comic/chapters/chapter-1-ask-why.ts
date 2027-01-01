/**
 * Chapter 1, panel 9 (the read-through, P10): the Coliseum's gate, after the
 * canyon. Three plans are over; Terradon opens its eyes for the first time,
 * asks the question the chapter turns on, and falls asleep again.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_ASK_WHY: Comic = {
  id: "ch1.askWhy",
  place: { after: "c1-t5" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.askWhy.title",
  pages: [
    {
      // Plan C, all of it: a shout from off the page, a run-up, the gate, the
      // ground.
      id: "gate-wins",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 5000,
          // The gate, and Wombolder back on its bottom.
          cues: [
            { at: 1840, cue: "gateBonk" },
            { at: 2360, cue: "touchDown", semitones: -4 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 5000,
          },
          shake: { at: 1900, strength: "strong" },
          puffs: [
            {
              of: "dust",
              x: 60,
              bottom: 24,
              size: 22,
              at: 1900,
              ms: 2000,
              blow: 14,
            },
            {
              of: "dust",
              x: 54,
              bottom: 12,
              size: 18,
              at: 2380,
              ms: 1800,
              blow: -14,
            },
          ],
          actors: [
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 1900, mood: "worried" }],
              facing: "right",
              spot: { x: 18, bottom: 17, height: 34 },
            },
            {
              who: "wombolder",
              pose: "sit",
              facing: "down",
              turns: [
                { at: -1, facing: "right" },
                { at: 2100, facing: "down" },
              ],
              mood: "determined",
              moods: [
                { at: 1900, mood: "dizzy" },
                { at: 2900, mood: "ashamed" },
              ],
              gazes: [{ at: 2900, gaze: "left" }],
              begins: { x: -72, up: -5 },
              legs: [
                // In front of "you" and the pillar, then up to the gate.
                { at: 700, ms: 900, to: { x: -14, up: -4 }, gait: "run" },
                { at: 1600, ms: 300, to: { x: 4, up: 5 }, gait: "run" },
                { at: 1940, ms: 420, to: { x: 0, up: 0 } },
              ],
              holds: [{ at: 2380, pose: "sit" }],
              spot: { x: 56, bottom: 17, height: 38 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              spot: { x: 84, bottom: 17, height: 42 },
            },
          ],
          sounds: [
            {
              text: "BONK!",
              x: 73,
              bottom: 64,
              tilt: -7,
              size: "loud",
              at: 1900,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.askWhy.hereIGo",
              voice: "shout",
              offstage: "left",
              left: 2,
              right: 74,
              top: 8,
              at: 150,
            },
            {
              who: "wombolder",
              line: "story.ch1.askWhy.gateWins",
              left: 36,
              right: 34,
              top: 10,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Out of plans, and still outside. Behind the gate, something snorts.
      id: "three-plans",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 4000,
          cues: [{ at: 2300, cue: "snort" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.1 },
            to: { x: 3, y: 0, zoom: 1.14 },
            ms: 4000,
          },
          actors: [
            {
              who: "wombolder",
              pose: "sit",
              mood: "worried",
              gaze: "left",
              moods: [{ at: 2350, mood: "listening" }],
              gazes: [{ at: 2350, gaze: "right" }],
              spot: { x: 56, bottom: 17, height: 38 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              facing: "right",
              spot: { x: 26, bottom: 17, height: 34 },
            },
            {
              who: "terradon",
              pose: "idle",
              facing: "left",
              spot: { x: 84, bottom: 17, height: 42 },
            },
          ],
          sounds: [
            {
              text: "SNORT",
              x: 70,
              bottom: 56,
              tilt: 4,
              size: "soft",
              at: 2350,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.askWhy.threePlans",
              left: 3,
              right: 50,
              top: 7,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // Panel 9 · medium · 4 s, pushing in on Terradon: its eyes open.
      id: "why",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 4000,
          camera: {
            from: { x: 0, y: 0, zoom: 1.05 },
            to: { x: 5, y: 0, zoom: 1.18 },
            ms: 4000,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              facing: "right",
              mood: "gentle",
              spot: { x: 38, bottom: 12, height: 52 },
            },
            {
              who: "wombolder",
              pose: "sit",
              mood: "listening",
              gaze: "left",
              moods: [{ at: 2600, mood: "normal" }],
              spot: { x: 68, bottom: 12, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.ch1.askWhy.ask",
              left: 3,
              right: 46,
              top: 7,
              at: 800,
            },
            {
              who: "wombolder",
              line: "story.ch1.askWhy.stubborn",
              left: 66,
              right: 3,
              top: 16,
              at: 2600,
            },
          ],
        },
      ],
    },
    {
      // Its answer, by itself: the camera has gone to it, it stands where it stood.
      id: "holding",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 2400,
          camera: {
            from: { x: 18, y: 5, zoom: 1.9 },
            to: { x: 19, y: 5.5, zoom: 1.98 },
            ms: 2400,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              facing: "right",
              mood: "worried",
              spot: { x: 38, bottom: 11, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.ch1.askWhy.holding",
              // Clear of the flower on its head.
              left: 50,
              right: 3,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
    {
      // It knows more than it says, and it is tired.
      id: "once-before",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 5600,
          camera: {
            from: { x: 6, y: 2, zoom: 1.2 },
            to: { x: 8, y: 3, zoom: 1.3 },
            ms: 5600,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              facing: "right",
              mood: "listening",
              moods: [
                { at: 3000, mood: "worried" },
                { at: 4700, mood: "happy" },
              ],
              spot: { x: 36, bottom: 10, height: 56 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "listening",
              spot: { x: 70, bottom: 10, height: 40 },
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.ch1.askWhy.onceBefore",
              // Both clear of the flower on its head.
              left: 0,
              right: 72,
              top: 2,
              at: 400,
            },
            {
              who: "terradon",
              line: "story.ch1.askWhy.planted",
              left: 48,
              right: 14,
              top: 3,
              at: 3000,
            },
          ],
        },
      ],
    },
    {
      // Too late.
      id: "planted-what",
      panels: [
        {
          backdrop: "gate-shut",
          width: 1,
          ms: 3000,
          cues: [{ at: 1300, cue: "snore" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: 0, y: 0, zoom: 1.12 },
            ms: 3000,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              mood: "happy",
              facing: "right",
              asleep: true,
              spot: { x: 34, bottom: 15.5, height: 54 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              mood: "surprised",
              beats: [{ at: 500, pose: "basic" }],
              spot: { x: 64, bottom: 15.5, height: 43 },
            },
            {
              who: "you",
              pose: "idle",
              tag: true,
              moods: [{ at: 700, mood: "listening" }],
              facing: "right",
              spot: { x: 14, bottom: 15.5, height: 34 },
            },
          ],
          sounds: [
            {
              text: "Zzz",
              x: 22,
              bottom: 64,
              tilt: -10,
              size: "soft",
              at: 1300,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.askWhy.plantedWhat",
              left: 56,
              right: 14,
              top: 12,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
