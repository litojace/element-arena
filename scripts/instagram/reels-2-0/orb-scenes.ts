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
  // The story the owner asked for (26 Dec: "hay hơn nữa thì duyệt"), found with
  // tools/orb-tale-search.ts. First, in one take: a bot's shot is in the air;
  // Mystowl steps into it on the line (0.5 s; without it, a goal), runs the
  // ball up the whole pitch, and shoots four times for nothing (2.1, 3.8,
  // 5.15 and 5.7 s). 24 of 24 nudges.
  "orb-save": {
    seconds: 7.2,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2315, 1021],
    roll: [-589, -169],
    score: [0, 0],
    bots: {
      keeper0: [2059, 857],
      field0: [2261, 756],
      keeper1: [2544, 880],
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
              go: 0.48,
              pace: 0.82,
              shots: [
                { aim: [2610, 894], carry: 1.6 },
                { aim: [2610, 929], carry: 0.1 },
                { aim: [2610, 923], carry: 0.2 },
                { aim: [2610, 861], carry: 0.2 },
                { aim: [2610, 940], carry: 0.7 },
              ],
            },
          },
        ],
      },
    ],
  },
  // Fed up, it walks home without looking, the game left behind; it ends
  // where "orb-home" starts, alone in the same close picture, and the two
  // are cut as one (tools/orb-walk-search.ts).
  "orb-walk": {
    seconds: 3.4,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2534, 1090],
    roll: [12, 42],
    score: [0, 0],
    bots: {
      keeper0: [2016, 943],
      field0: [2417, 979],
      keeper1: [2544, 919],
      field1: [2309, 915],
    },
    look: {
      watchedFrom: [1790 + 430, 900],
      moves: [{ at: -2, on: ["Zap"], off: [0, 0], zoom: 1.35 }],
    },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2485, 898],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 0,
              pace: 0.5,
              shots: [{ aim: [1950, 900], carry: 99 }],
              trudge: { to: [2087, 893], pace: 0.38 },
            },
          },
        ],
      },
    ],
  },
  // The picture draws back as a red field bot boots the ball out of its own end
  // (0.6 s); it hits them square in the back (1.2 s) and trickles into the net
  // they saved (1.9 s): their goal by the pitch's rules. 24 of 24 nudges.
  "orb-home": {
    seconds: 7.6,
    warm: 2,
    tod: 0.42,
    seed: 3,
    pitch: true,
    bubbles: true,
    heldTill: 14,
    // At the feet of who kicks it, by its own rules (PITCH_BOT.clear).
    waits: [2431, 814],
    ball: [2431, 814],
    roll: [0, 0],
    score: [0, 0],
    bots: {
      keeper0: [2067, 683],
      field0: [2422, 1021],
      keeper1: [2544, 866],
      field1: [2489, 821],
    },
    look: {
      watchedFrom: [1790 + 430, 900],
      moves: [
        { at: -2, on: ["Zap"], off: [0, 0], zoom: 1.35 },
        // Out, to see who kicks it; with it; up to the board; in on them.
        { at: 0.02, on: [2270, 850], zoom: 0.74 },
        { at: 0.85, on: [2105, 880], zoom: 1 },
        { at: 2.25, on: [2212, 790], zoom: 0.8 },
        { at: 4.5, on: [2095, 905], zoom: 1.35 },
      ],
      // On from the walk's frame 76, at its speed (tools/orb-walk-search.ts).
      enters: { at: [2281.4, 895.4], speed: [-91.2, -1.1] },
    },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        // At [2202, 895] as the ball is let go.
        from: [2253.6, 895.9],
        deeds: [
          {
            at: -0.1,
            orb: {
              go: 0,
              pace: 0.5,
              shots: [{ aim: [1950, 900], carry: 99 }],
              trudge: { to: [2087, 893], pace: 0.38 },
            },
          },
          { at: 2.5, walk: [2108, 930] },
          { at: 5.1, jump: true },
          { at: 5.7, emote: "💃" },
        ],
      },
    ],
  },
};
