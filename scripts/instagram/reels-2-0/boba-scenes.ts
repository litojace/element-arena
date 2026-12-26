/**
 * The 5 Jan Reel: Volt Boba, then the Dash Track, as the tortoise and the
 * hare. Everybody runs at the Plaza's own speeds: Terradon catches Astrabun
 * only because a Volt Boba makes it faster (PLAZA.boba).
 */
import { PLAZA_CAFE, trackPoint } from "../../../packages/shared/src/plaza";
import type { Place, PlazaScene } from "./plaza-scene";

/** A place on the track: degrees clockwise from the right, and the lane. */
const on = (degrees: number, lane: number): Place => {
  const { x, y } = trackPoint((degrees * Math.PI) / 180, lane);
  return [x, y];
};

/** Terradon runs inside, Astrabun outside, clear of each other. */
const INSIDE = 0.28;
const OUTSIDE = 0.74;

export const BOBA_SCENES: Record<string, PlazaScene> = {
  // The start line: Astrabun is off with a dash, Terradon trips.
  "boba-start": {
    seconds: 3.6,
    warm: 0.3,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "fast",
        character: "astrabun",
        from: on(-99, OUTSIDE),
        deeds: [
          { at: 0.25, lap: OUTSIDE },
          { at: 0.7, dash: true },
        ],
      },
      {
        id: "slow",
        character: "terradon",
        from: on(-108, INSIDE),
        deeds: [{ at: 0.45, lap: INSIDE, trips: [0] }],
      },
    ],
    look: {
      watchedFrom: [1500, 1200],
      moves: [
        { at: -1, on: [560, 770], zoom: 1.15 },
        { at: 0.6, on: ["slow", "fast"], off: [0, 40], zoom: 1 },
        { at: 2.1, on: ["slow"], off: [30, 40], zoom: 1.2 },
      ],
    },
  },
  // The truck: a Volt Boba, the bolts, and off, back the way it came.
  "boba-truck": {
    seconds: 3,
    warm: 0.3,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "slow",
        character: "terradon",
        from: [PLAZA_CAFE.x - 210, PLAZA_CAFE.y + 112],
        deeds: [
          { at: -0.3, walk: [PLAZA_CAFE.x - 62, PLAZA_CAFE.y + 92] },
          { at: 1, boba: true },
          { at: 1.25, jump: true },
          { at: 2, walk: [PLAZA_CAFE.x - 800, PLAZA_CAFE.y + 130] },
        ],
      },
    ],
    look: {
      watchedFrom: [PLAZA_CAFE.x + 860, PLAZA_CAFE.y + 300],
      moves: [
        { at: -1, on: [PLAZA_CAFE.x - 14, PLAZA_CAFE.y - 42], zoom: 1.35 },
      ],
    },
  },
  // The last half of the lap: caught at the last hurdle, first over the
  // line, and a hop for the one who comes in second.
  "boba-lap": {
    seconds: 5.6,
    warm: 0.4,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "fast",
        character: "astrabun",
        from: on(66, OUTSIDE),
        deeds: [
          { at: -0.4, lap: OUTSIDE },
          { at: 4.35, walk: on(-97, OUTSIDE) },
        ],
      },
      {
        id: "slow",
        character: "terradon",
        from: on(14, INSIDE),
        deeds: [
          { at: -0.4, boba: true },
          { at: -0.4, lap: INSIDE },
          { at: 3.35, walk: on(-76, INSIDE) },
          { at: 4.2, jump: true },
          { at: 4.95, jump: true },
        ],
      },
    ],
    look: {
      // Within reach of both runners the whole way round (830 px), or the
      // Plaza stops sending the one who falls behind.
      watchedFrom: [1420, 700],
      moves: [
        { at: -1, on: ["slow", "fast"], off: [0, 20] },
        { at: 2.7, on: [555, 770], zoom: 1.15 },
      ],
    },
  },
};
