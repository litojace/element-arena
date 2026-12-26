/**
 * The 2 Jan Reel: Orb Ball in the Plaza (#1780's pitch, docs/orb-ball.md).
 * The pitch's four bots play on their own, as the server plays them; only
 * our two people are walked (plaza-scene.ts). A friend opens with a goal into
 * the left net; our champion runs on, dribbles from the middle and KICKs the
 * second into the right net, so "either goal" shows without sound.
 */
import type { PlazaScene } from "./plaza-scene";

const LEFT = 1980,
  RIGHT = 2580,
  MOUTH = 900;

export const ORB_SCENES: Record<string, PlazaScene> = {
  // A friend's shot beats the keeper into the left net in the first second.
  "orb-open": {
    seconds: 2.2,
    warm: 0.3,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2115, MOUTH - 34],
    bots: {
      keeper0: [2016, MOUTH - 42],
      field0: [2330, 760],
      keeper1: [2544, MOUTH],
      field1: [2420, 1050],
    },
    // The page's own player stands off the right of the picture: near
    // enough to see the GOAL! sign (plaza-goal-sign.ts WATCHING, 200 px off
    // the pitch) and every body on it (PLAZA.view, 830 px across), too far
    // to play (plaza-pitch.ts PITCH_NEAR + 60).
    look: { ball: [10, 30], watchedFrom: [2770 + 430, 900] },
    people: [
      {
        id: "Kai",
        character: "terradon",
        from: [2200, MOUTH - 82],
        deeds: [
          { at: 0.0, shoot: [LEFT - 30, MOUTH + 60] },
          { at: 1.0, walk: [2130, 1000] },
        ],
      },
    ],
  },
  // Our champion runs on from the touchline onto a loose ball and shoots it
  // into the OTHER (right) net, past a keeper the ball drew low.
  "orb-jump": {
    seconds: 4,
    warm: 0.3,
    tod: 0.42,
    seed: 3,
    pitch: true,
    // Found with tools/orb-shot-search.ts: a loose ball high on the right,
    // the keeper drawn up with it, a low shot to the far post.
    ball: [2420, 850],
    // The friend's goal (orb-open) is on the board: red 1.
    score: [0, 1],
    bots: {
      keeper0: [2016, MOUTH],
      field0: [2150, 800],
      keeper1: [2544, 853],
      field1: [2300, 1000],
    },
    // ...and off its left here.
    look: { ball: [-20, -40], watchedFrom: [1790 + 430, 900] },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2340, 610],
        deeds: [
          { at: -0.3, shoot: [2610, 950], cone: 0.5 },
          { at: 1.2, walk: [2480, 900] },
          { at: 1.6, emote: "💃" },
        ],
      },
    ],
  },

  // Rough 2 (LEAD, 26 Dec): the same champion scores in both nets. Both
  // takes found with tools/orb-play-search.ts (its times are from the
  // warm-up's start, 0.3 s before the film's).
  // Take 1: the bots play a loose ball; Mystowl walks in from below the
  // pitch, wins it, carries it and kicks from beside it into the RIGHT net.
  "orb-in": {
    seconds: 4.0,
    warm: 0.3,
    tod: 0.42,
    seed: 3,
    pitch: true,
    // Rough 4 (LEAD, 26 Dec): tools/orb-play-search.ts, readable(), 16 of 16
    // nudges, and the scorer within 330 px of the goal line at the goal, so
    // the kick, the ball's flight, the net and the GOAL! sign share one
    // picture. Mystowl runs in from below the pitch at once, takes the ball
    // off the blue striker and kicks it into the RIGHT net.
    ball: [2418, 782],
    roll: [49, -85],
    score: [0, 0],
    bots: {
      keeper0: [2016, 871],
      field0: [2219, 1046],
      keeper1: [2544, 900],
      field1: [2177, 1005],
    },
    look: { ball: [0, 30], watchedFrom: [1790 + 430, 900], closer: 1.22 },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2321, 1207],
        deeds: [
          { at: -0.3, shoot: [2610, 920], style: "run", close: 70, carry: 0.4 },
          { at: 3.55, jump: true },
        ],
      },
    ],
  },
  // Take 2, on the other half (12 of 16 nudges): Mystowl takes the ball off
  // the red striker, turns with it and kicks it into the LEFT net. The
  // board counts take 1's goal.
  "orb-back": {
    seconds: 4.3,
    warm: 0.3,
    tod: 0.42,
    seed: 3,
    pitch: true,
    ball: [2192, 896],
    roll: [-12, 63],
    score: [1, 0],
    bots: {
      keeper0: [2016, 905],
      field0: [2273, 975],
      keeper1: [2544, 924],
      field1: [2195, 862],
    },
    look: { ball: [0, 30], watchedFrom: [2770 + 430, 900], closer: 1.22 },
    people: [
      {
        id: "Zap",
        character: "mystowl",
        from: [2352, 895],
        deeds: [
          { at: -0.1, shoot: [1950, 871], style: "run", close: 70, carry: 0.4 },
          { at: 3.83, jump: true },
        ],
      },
    ],
  },
};
