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
    warm: 2,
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
    seconds: 5.9,
    warm: 2,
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
    look: {
      ball: [0, 10],
      watchedFrom: [2700 + 430, 500],
      closer: 1.1,
      cheer: { at: 3.8, on: [2275, 830], zoom: 1.3 },
    },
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
          { at: 3.2, jump: true },
          { at: 3.75, walk: [2246, 780] },
        ],
      },
      // A friend from the touchline, for the cheer: on the grass only once
      // the goal is in, so the bots play as they were found.
      {
        id: "Moss",
        character: "lumoth",
        from: [2345, 1250],
        deeds: [
          { at: 2.3, walk: [2318, 780] },
          { at: 4.2, pair: "highfive", with: "Zap" },
        ],
      },
    ],
  },
  // The Reel's opening and its first beat: Mystowl watches from the touchline
  // while the title holds, runs in (2.1 s), loses the ball to a field bot
  // (4 s) and wins it back (4.8 s; tools/orb-steal-search.ts, 14 of 16
  // nudges).
  "orb-lost": {
    seconds: 6.2,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2229, 1049],
    roll: [-30, 12],
    score: [0, 0],
    bots: {
      keeper0: [2016, 940],
      field0: [2397, 865],
      keeper1: [2544, 922],
      field1: [2390, 1009],
    },
    look: {
      ball: [0, 10],
      // Near enough to see all of it: far-off players are not drawn.
      watchedFrom: [1790 + 430, 900],
      closer: 1.1,
      wide: { until: 2, zoom: 0.74 },
    },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2208, 1196],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 2.1,
              pace: 0.7,
              shots: [{ aim: [1950, 936], carry: 99 }],
            },
          },
        ],
      },
    ],
  },
};
