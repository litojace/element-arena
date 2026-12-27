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
  // The story LEAD and the owner asked for (26 Dec: "hay hơn nữa thì duyệt"),
  // in three takes found with tools/orb-tale-search.ts. First: a bot's shot
  // is in the air; Mystowl steps into it on the line (0.6 s; without it, a
  // goal) and is off up the pitch with the ball. 24 of 24 nudges.
  "orb-save": {
    seconds: 4.4,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2311, 1026],
    roll: [-589, -169],
    score: [0, 0],
    bots: {
      keeper0: [2059, 857],
      field0: [2271, 805],
      keeper1: [2544, 931],
      field1: [2359, 1027],
    },
    look: {
      ball: [0, 10],
      watchedFrom: [1790 + 430, 900],
      closer: 1.1,
      wide: { until: 2, zoom: 0.74 },
    },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2013, 981],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 0.46,
              pace: 0.78,
              shots: [{ aim: [2610, 922], carry: 99 }],
            },
          },
        ],
      },
    ],
  },
  // Then everything at the other goal, and nothing goes in: shots at 0.6,
  // 1.45, 3.05 and 3.7 s. 23 of 24 nudges.
  "orb-tries": {
    seconds: 5.2,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2347, 857],
    roll: [108, -14],
    score: [0, 0],
    bots: {
      keeper0: [2016, 908],
      field0: [2156, 729],
      keeper1: [2544, 934],
      field1: [2284, 983],
    },
    look: { ball: [0, 10], watchedFrom: [2700 + 430, 500], closer: 1.1 },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2298, 825],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 0.1,
              pace: 0.84,
              shots: [
                { aim: [2610, 861], carry: 0.3 },
                { aim: [2610, 852], carry: 0.3 },
                { aim: [2610, 945], carry: 0.5 },
                { aim: [2610, 865], carry: 0.2 },
                { aim: [2610, 888], carry: 0.2 },
              ],
            },
          },
        ],
      },
    ],
  },
  // Fed up, it walks home without looking, the game left behind; at 2.9 s it
  // is where "orb-home" starts, alone in the same close picture, and the two
  // are cut as one (tools/orb-walk-search.ts).
  "orb-walk": {
    seconds: 3.4,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2469, 673],
    roll: [-11, -38],
    score: [0, 0],
    bots: {
      keeper0: [2016, 943],
      field0: [2455, 779],
      keeper1: [2544, 857],
      field1: [2524, 884],
    },
    look: {
      watchedFrom: [1790 + 430, 900],
      moves: [{ at: -2, on: ["Zap"], off: [0, 0], zoom: 1.35 }],
    },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2465, 941],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 0,
              pace: 0.5,
              shots: [{ aim: [1950, 900], carry: 99 }],
              trudge: { to: [1990, 852], pace: 0.46 },
            },
          },
        ],
      },
    ],
  },
  // And a ball booted out of the other end hits it in the back (0.3 s) and
  // rolls in off it (1.1 s): its own goal by the pitch's rules, in the net it
  // saved. 20 of 24 nudges.
  "orb-home": {
    seconds: 5.6,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    bubbles: true,
    // It comes from behind them, from out of the picture on the right.
    heldTill: 2,
    waits: [2560, 903],
    ball: [2346, 901],
    roll: [-591, 5],
    score: [0, 0],
    bots: {
      keeper0: [2016, 943],
      field0: [2410, 1109],
      keeper1: [2544, 873],
      field1: [2453, 1072],
    },
    look: {
      watchedFrom: [1790 + 430, 900],
      moves: [
        { at: -2, on: ["Zap"], off: [0, 0], zoom: 1.35 },
        // Out, to see where the ball goes; in again on whoever scored.
        { at: 0.4, on: [2085, 885], zoom: 0.95 },
        { at: 2.3, on: [2095, 900], zoom: 1.35 },
      ],
      // On from the walk's frame 81, at its speed.
      enters: { at: [2204.7, 892.2], speed: [-108.5, -20.3] },
    },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        // On their way since 5 frames before the ball: at [2155, 883] by then.
        from: [2173.1, 886.4],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 0,
              pace: 0.5,
              shots: [{ aim: [1950, 900], carry: 99 }],
              trudge: { to: [1990, 852], pace: 0.46 },
            },
          },
          // It stops, turns to us, and only then gets it.
          { at: 1.5, walk: [2098, 935] },
          { at: 2.9, jump: true },
          { at: 3.6, emote: "💃" },
        ],
      },
    ],
  },
};
