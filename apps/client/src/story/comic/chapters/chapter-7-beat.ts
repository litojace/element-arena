/**
 * Chapter 7 after stage 6: under the Ring, after two Captains, Coilemur sees
 * what the Twins need. Then the plan, and the climb.
 */
import { CLIMB_LIGHTS } from "../backdrops/conductor-ring";
import type { Comic } from "../comic-types";

export const CHAPTER_7_BEAT: Comic = {
  id: "ch7.beat",
  place: { after: "c7-t6" },
  element: "electric",
  kicker: "story.ch7.kicker",
  title: "story.ch7.beat.title",
  pages: [
    {
      // Back to back, breathing hard.
      id: "a-beat",
      panels: [
        {
          backdrop: "ring-lower",
          width: 1,
          ms: 5600,
          cues: [
            { at: 200, cue: "lever" },
            { at: 900, cue: "grumble", volume: 0.3 },
          ],
          camera: {
            from: { x: 0, y: -2.5, zoom: 1.1 },
            to: { x: 0, y: 0, zoom: 1.03 },
            ms: 4000,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              spot: { x: 36, bottom: 14, height: 34 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "left",
              mood: "focus",
              spot: { x: 53, bottom: 14, height: 34 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 62.2, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.beat.movedTogether",
              left: 18,
              right: 18,
              top: 7,
              at: 900,
            },
            {
              who: "coilemur",
              line: "story.ch7.beat.twinsNeed",
              left: 18,
              right: 18,
              top: 24,
              at: 2600,
            },
            {
              who: "coilemur",
              line: "story.ch7.beat.notAWinner",
              left: 18,
              right: 18,
              top: 38,
              at: 3900,
            },
          ],
        },
      ],
    },
    {
      // Closer: Voltkit works it out loud.
      id: "plan",
      panels: [
        {
          backdrop: "ring-lower-close",
          width: 1,
          ms: 4800,
          cues: [
            { at: 300, cue: "thunder", volume: 0.3 },
            { at: 700, cue: "grumble", volume: 0.3 },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 4800,
          },
          actors: [
            {
              who: "coilemur",
              pose: "idle",
              facing: "right",
              moods: [{ at: 2900, mood: "happy" }],
              noShadow: "cut off",
              spot: { x: 50, bottom: -9, height: 58 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              mood: "focus",
              noShadow: "cut off",
              spot: { x: 33.5, bottom: -9, height: 53 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              noShadow: "cut off",
              spot: { x: 80, bottom: -9, height: 56 },
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.ch7.beat.sameBeat",
              left: 3,
              right: 54,
              top: 8,
              at: 500,
            },
            {
              who: "coilemur",
              line: "story.ch7.beat.iHope",
              left: 50,
              right: 3,
              top: 8,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // The stair lights up, flight by flight, and what comes down it.
      id: "the-climb",
      panels: [
        {
          backdrop: "ring-climb",
          width: 1,
          ms: 6200,
          cues: [
            { at: 100, cue: "lever", volume: 0.7 },
            ...CLIMB_LIGHTS.map((at) => ({ at, cue: "breaker" as const })),
            { at: 2000, cue: "thunder", volume: 0.6 },
            { at: 2300, cue: "muffled", volume: 0.6 },
          ],
          shake: { at: 2100, strength: "light" },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 6200,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "down",
              mood: "focus",
              on: "the stair",
              echo: true,
              fall: { at: 2300, ms: 500 },
              spot: { x: 39.5, bottom: 36, height: 16.5 },
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "down",
              mood: "focus",
              on: "the stair",
              echo: true,
              fall: { at: 2600, ms: 500 },
              spot: { x: 47.5, bottom: 39, height: 16 },
            },
            {
              who: "coilemur",
              pose: "idle",
              facing: "up",
              spot: { x: 66, bottom: 13, height: 29 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "up",
              spot: { x: 74.5, bottom: 13, height: 25.5 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              tag: true,
              spot: { x: 30, bottom: 13, height: 29 },
            },
          ],
          bubbles: [
            {
              who: "coilemur",
              line: "story.ch7.beat.moreFall",
              left: 34,
              right: 28,
              top: 4,
              at: 3000,
            },
            {
              who: "voltkit",
              line: "story.ch7.beat.betweenShouts",
              left: 60,
              right: 3,
              top: 24,
              at: 4700,
            },
          ],
        },
      ],
    },
  ],
};
