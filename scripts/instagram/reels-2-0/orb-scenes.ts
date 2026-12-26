/**
 * The 2 Jan Reel: Orb Ball in the Plaza (docs/orb-ball.md). The pitch's four
 * bots play on their own, as the server plays them, from where each take
 * lays them; one person jumps in (tools/orb-player.ts). Both takes found with
 * tools/orb-story-search.ts, which plays them by the pitch's own rules.
 */
import type { PlazaScene } from "./plaza-scene";

export const ORB_SCENES: Record<string, PlazaScene> = {
  // The bots play; Mystowl runs in from below the pitch (1.1 s), dribbles
  // to the right and scores in the RIGHT net (3.3 s), the shot 53 px clear of
  // the keeper. 16 of 22 nudges.
  "orb-in": {
    seconds: 4.5,
    warm: 0.1,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2090, 1008],
    roll: [-18, 43],
    score: [0, 0],
    bots: {
      keeper0: [2016, 895],
      field0: [2311, 940],
      keeper1: [2544, 942],
      field1: [2121, 779],
    },
    look: { ball: [0, 10], watchedFrom: [1790 + 430, 900], closer: 1.1 },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2049, 1203],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 1.2,
              pace: 0.85,
              shots: [{ aim: [2610, 852], carry: 1.3 }],
            },
          },
          { at: 3.85, jump: true },
        ],
      },
    ],
  },
  // On the other half: a shot (1.85 s), the keeper's save, the loose ball,
  // and the second one goes in the LEFT net (2.8 s). 19 of 22 nudges. The
  // board counts the first take's goal.
  "orb-back": {
    seconds: 4.05,
    warm: 0.1,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2437, 825],
    roll: [37, 32],
    score: [1, 0],
    bots: {
      keeper0: [2016, 929],
      field0: [2293, 700],
      keeper1: [2544, 881],
      field1: [2264, 1047],
    },
    look: { ball: [0, 10], watchedFrom: [2700 + 430, 500], closer: 1.1 },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2567, 763],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 0.6,
              pace: 0.73,
              shots: [
                { aim: [1950, 884], carry: 0.9 },
                { aim: [1950, 950], carry: 0 },
              ],
            },
          },
          { at: 3.4, jump: true },
        ],
      },
    ],
  },
};
