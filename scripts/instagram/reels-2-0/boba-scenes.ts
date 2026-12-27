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
  // Under the title (opening.ts): what a Volt Boba does. Voltkit drinks one
  // at the counter, hops, and is gone; the next in line steps up.
  "boba-open": {
    seconds: 3.2,
    warm: 0.6,
    tod: 0.42,
    seed: 1,
    now: true,
    you: "first",
    people: [
      {
        id: "first",
        character: "voltkit",
        from: [PLAZA_CAFE.x - 42, PLAZA_CAFE.y + 62],
        deeds: [
          { at: 0.35, boba: true },
          { at: 0.6, jump: true },
          { at: 1.35, jump: true },
          { at: 2.05, walk: [PLAZA_CAFE.x - 800, PLAZA_CAFE.y + 62] },
        ],
      },
      {
        id: "next",
        character: "lumoth",
        from: [PLAZA_CAFE.x - 112, PLAZA_CAFE.y + 138],
        deeds: [
          { at: 1.05, jump: true },
          { at: 2.35, walk: [PLAZA_CAFE.x - 42, PLAZA_CAFE.y + 66] },
        ],
      },
    ],
    look: {
      watchedFrom: [PLAZA_CAFE.x + 860, PLAZA_CAFE.y + 300],
      moves: [
        // Further out while the title's window shows it, the queue whole.
        { at: -1, on: [PLAZA_CAFE.x - 14, PLAZA_CAFE.y - 42], zoom: 0.88 },
        { at: 1.9, on: [PLAZA_CAFE.x - 14, PLAZA_CAFE.y - 42], zoom: 1.08 },
      ],
    },
  },
  // The start line, a breath, and off: Astrabun with a dash. Terradon trips
  // on the first hurdle and stands there while Astrabun runs away.
  "boba-start": {
    seconds: 4.4,
    warm: 1.3,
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
          { at: 0.7, lap: OUTSIDE },
          { at: 1.15, dash: true },
          // Past the hurdle it cuts in, clear of the apple tree.
          { at: 2.3, lap: 0.45 },
        ],
      },
      {
        id: "slow",
        character: "terradon",
        from: on(-108, INSIDE),
        deeds: [
          { at: 0.9, lap: INSIDE, trips: [0] },
          { at: 2.65, walk: on(-21, INSIDE) },
        ],
      },
    ],
    look: {
      watchedFrom: [1500, 1200],
      moves: [
        { at: -1, on: [560, 770], zoom: 0.88 },
        { at: 1, on: ["slow", "fast"], off: [0, 40], zoom: 0.82 },
        // Still on the first hurdle, with plain grass above for the line.
        { at: 1.7, on: [785, 806], zoom: 1 },
      ],
    },
  },
  // The truck: up to the counter, a Volt Boba, the bolts, a hop, a cool
  // face, and off, back the way it came.
  "boba-truck": {
    seconds: 3.7,
    warm: 0.1,
    tod: 0.42,
    // No birds fly behind the line in this one.
    seed: 1,
    now: true,
    you: "slow",
    bubbles: true,
    people: [
      {
        id: "slow",
        character: "terradon",
        from: [PLAZA_CAFE.x - 215, PLAZA_CAFE.y + 118],
        deeds: [
          { at: -0.1, walk: [PLAZA_CAFE.x - 42, PLAZA_CAFE.y + 62] },
          { at: 1.15, boba: true },
          { at: 1.45, jump: true },
          { at: 2.15, emote: "😎" },
          { at: 3.05, walk: [PLAZA_CAFE.x - 800, PLAZA_CAFE.y + 130] },
        ],
      },
    ],
    look: {
      watchedFrom: [PLAZA_CAFE.x + 860, PLAZA_CAFE.y + 300],
      moves: [
        { at: -1, on: [PLAZA_CAFE.x - 14, PLAZA_CAFE.y - 42], zoom: 1.08 },
      ],
    },
  },
  // The last half of the lap: caught at the last hurdle, first over the
  // line, and a hop for the one who comes in second.
  "boba-lap": {
    seconds: 5.9,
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
          { at: 3.95, walk: on(-97, OUTSIDE) },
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
        { at: -1, on: ["slow", "fast"], zoom: 0.76 },
        { at: 0.6, on: ["slow", "fast"], zoom: 0.88 },
        { at: 2.7, on: [555, 770], zoom: 0.88 },
      ],
    },
  },
};
