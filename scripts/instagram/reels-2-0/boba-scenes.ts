/**
 * The 5 Jan Reel: Volt Boba, then the Dash Track, as the tortoise and the
 * hare. Everybody runs at the Plaza's own speeds: Terradon catches Astrabun
 * only because a Volt Boba makes it faster (PLAZA.boba).
 */
import {
  PLAZA,
  PLAZA_CAFE,
  trackPoint,
} from "../../../packages/shared/src/plaza";
import type { Place, PlazaScene, Visitor } from "./plaza-scene";

/** A place on the track: degrees clockwise from the right, and the lane. */
const on = (degrees: number, lane: number): Place => {
  const { x, y } = trackPoint((degrees * Math.PI) / 180, lane);
  return [x, y];
};

/** The finish: the start line, at the top. */
const LINE = -90;
/** Where to be in `lane` to cross the line in so many seconds at `speed`. */
function before(lane: number, speed: number, seconds: number): Place {
  let left = speed * seconds,
    a = LINE;
  for (; left > 0; a -= 0.25) {
    const [x0, y0] = on(a, lane),
      [x1, y1] = on(a - 0.25, lane);
    left -= Math.hypot(x1 - x0, y1 - y0);
  }
  return on(a, lane);
}
const FULL = PLAZA.speed;
const BOOSTED = PLAZA.speed * PLAZA.boba.speed;
/** Mossloth's lane, and its pace: a stroll, from the first shot to the last. */
const STROLL = { lane: 0.05, pace: 0.3 };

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
  // The whole race, from its first frame (owner, 26 Dec: "giữ kịch bản cũ
  // giữa terradon và thỏ"): side by side past the line, to the hurdle, where
  // Terradon trips and Astrabun runs away.
  "boba-race": {
    clearSky: true,
    seconds: 5.4,
    warm: 0.4,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "fast",
        character: "astrabun",
        from: before(OUTSIDE, FULL, 1.6 + 0.4),
        deeds: [
          { at: -0.4, lap: OUTSIDE },
          // Past the hurdle it cuts in, clear of the apple tree.
          { at: 3.3, lap: 0.42 },
        ],
      },
      {
        id: "slow",
        character: "terradon",
        from: before(INSIDE, FULL, 1.6 + 0.4),
        deeds: [
          { at: -0.4, lap: INSIDE, trips: [0] },
          { at: 3.3, walk: on(-21, INSIDE) },
        ],
      },
    ],
    look: {
      watchedFrom: [1420, 700],
      moves: [
        { at: -1, on: ["slow", "fast"], zoom: 0.82 },
        { at: 2, on: [789, 800], zoom: 0.92 },
      ],
    },
  },
  // The chase at the game's own speeds: Terradon starts 330 px behind,
  // closes in for 3 s, they are level a moment, and it is over the line
  // half a second first (4 s and 4.5 s). Astrabun can't believe it (owner,
  // 27 Dec: "cho con thỏ vẻ mặt ngạc nhiên vì rùa thắng mình"), then claps.
  "boba-chase": {
    clearSky: true,
    seconds: 8.3,
    warm: 0.4,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    bubbles: true,
    people: [
      {
        id: "fast",
        character: "astrabun",
        from: before(OUTSIDE, FULL, 4.5 + 0.4),
        deeds: [
          { at: -0.4, lap: OUTSIDE },
          { at: 4.5, walk: on(-62, OUTSIDE) },
          { at: 5.2, gasp: 1.5 },
          { at: 6.75, emote: "👏" },
        ],
      },
      {
        id: "slow",
        character: "terradon",
        from: before(0.36, BOOSTED, 4 + 0.4),
        deeds: [
          { at: -0.4, boba: true },
          { at: -0.4, lap: 0.36 },
          { at: 4.05, walk: on(-44, 0.36) },
          { at: 4.7, jump: true },
        ],
      },
    ],
    look: {
      watchedFrom: [1420, 700],
      moves: [
        { at: -1, on: ["slow", "fast"], zoom: 0.72 },
        { at: 2.3, on: ["slow", "fast"], off: [20, 0], zoom: 0.84 },
        { at: 3.2, on: ["slow", "fast"], off: [90, 60], zoom: 0.84 },
        // First along, clear of the lap board, then up.
        { at: 3.65, on: [588, 785], zoom: 0.84 },
        { at: 4.05, on: [620, 690], zoom: 0.9 },
        // In on her face.
        { at: 4.5, on: [700, 700], zoom: 1.25 },
        { at: 5.05, on: [737, 674], zoom: 1.88 },
      ],
    },
  },
  // The truck: up to the counter, a Volt Boba, the bolts, a hop, a cool
  // face, and off, back the way it came.
  "boba-truck": {
    clearSky: true,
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
  // The story with a turn (owner, 26 Dec: "hay hơn nữa thì duyệt"). One
  // stroller is on the track in every shot, and nobody minds it.
  // Neck and neck to the line, and Terradon loses by a nose (1 s).
  "boba-nose": {
    seconds: 3.6,
    warm: 0.6,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "fast",
        character: "astrabun",
        from: before(OUTSIDE, FULL, 1.55),
        deeds: [
          { at: -0.6, lap: OUTSIDE },
          { at: 1.2, walk: on(-70, OUTSIDE) },
          { at: 1.7, jump: true },
          { at: 2.5, jump: true },
        ],
      },
      {
        id: "slow",
        character: "terradon",
        from: before(0.42, FULL, 1.66),
        deeds: [
          { at: -0.6, lap: 0.42 },
          { at: 1.25, walk: on(-77, 0.42) },
        ],
      },
      {
        id: "stroll",
        character: "mossloth",
        from: on(-84, STROLL.lane),
        deeds: [{ at: -0.6, lap: STROLL.lane, pace: 0.14 }],
      },
    ],
    look: {
      watchedFrom: [1420, 700],
      moves: [
        { at: -1, on: [475, 770], zoom: 0.92 },
        { at: 1.9, on: [560, 770], zoom: 0.95 },
      ],
    },
  },
  // The truck, with the others looking on. It drinks, and is gone; and then
  // they all want one.
  "boba-queue": {
    seconds: 4,
    warm: 0.3,
    tod: 0.42,
    seed: 1,
    now: true,
    you: "slow",
    people: [
      {
        id: "slow",
        character: "terradon",
        from: [PLAZA_CAFE.x - 150, PLAZA_CAFE.y + 96],
        deeds: [
          { at: -0.3, walk: [PLAZA_CAFE.x - 42, PLAZA_CAFE.y + 62] },
          { at: 0.75, boba: true },
          { at: 1.0, jump: true },
          { at: 1.85, walk: [PLAZA_CAFE.x - 800, PLAZA_CAFE.y + 90] },
        ],
      },
      ...(
        [
          ["lumoth", -128, 160, -92, 74, 2.35],
          ["pyranda", -66, 186, -34, 74, 2.45],
          ["voltkit", -4, 196, 24, 78, 2.5],
          ["cindrake", -168, 210, -76, 130, 2.6],
          ["fast", -104, 246, -14, 136, 2.7],
        ] as const
      ).map(([id, x, y, toX, toY, at]): Visitor => ({
        id,
        character: id === "fast" ? "astrabun" : id,
        from: [PLAZA_CAFE.x + x, PLAZA_CAFE.y + y],
        deeds: [
          { at, walk: [PLAZA_CAFE.x + toX, PLAZA_CAFE.y + toY] },
          { at: at + 0.75, boba: true },
          { at: at + 0.95, jump: true },
        ],
      })),
    ],
    look: {
      watchedFrom: [PLAZA_CAFE.x + 860, PLAZA_CAFE.y + 300],
      moves: [
        { at: -1, on: [PLAZA_CAFE.x - 40, PLAZA_CAFE.y + 10], zoom: 1.02 },
      ],
    },
  },
  // Past Astrabun on the bend as if it stood still; past the stroller too.
  "boba-pass": {
    seconds: 3,
    warm: 0.4,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "fast",
        character: "astrabun",
        from: on(-14, OUTSIDE),
        deeds: [{ at: -0.4, lap: OUTSIDE }],
      },
      {
        id: "slow",
        character: "terradon",
        from: on(-24, 0.36),
        deeds: [
          { at: -0.4, boba: true },
          { at: -0.4, lap: 0.36 },
        ],
      },
      {
        id: "stroll",
        character: "mossloth",
        from: on(30, STROLL.lane),
        deeds: [{ at: -0.4, lap: STROLL.lane, pace: 0.2 }],
      },
    ],
    look: {
      watchedFrom: [1420, 700],
      moves: [
        { at: -1, on: ["slow", "fast"], off: [-30, 0], zoom: 0.95 },
        { at: 1.7, on: ["slow", "fast"], off: [-60, 0], zoom: 0.9 },
      ],
    },
  },
  // Alone in front, it looks back; and here comes everybody.
  "boba-crowd": {
    seconds: 3.4,
    warm: 0.4,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "slow",
        character: "terradon",
        from: on(66, 0.36),
        deeds: [
          { at: -0.4, boba: true },
          { at: -0.4, lap: 0.36 },
          // A look over the shoulder, a hop, and off again.
          { at: 0.8, walk: on(104, 0.36) },
          { at: 1.3, jump: true },
          { at: 1.6, lap: 0.36 },
        ],
      },
      {
        id: "stroll",
        character: "mossloth",
        from: on(96, STROLL.lane),
        deeds: [{ at: -0.4, lap: STROLL.lane, pace: 0.2 }],
      },
      ...(
        [
          ["fast", 0.6, 14],
          ["lumoth", 0.86, 8],
          ["pyranda", 0.3, 4],
          ["voltkit", 0.72, -4],
          ["cindrake", 0.46, -10],
        ] as const
      ).map(([id, lane, from]): Visitor => ({
        id,
        character: id === "fast" ? "astrabun" : id,
        from: on(from, lane),
        deeds: [
          { at: -0.4, boba: true },
          { at: 0.3, lap: lane },
        ],
      })),
    ],
    look: {
      watchedFrom: [1420, 700],
      moves: [
        { at: -1, on: [600, 1060], zoom: 0.86 },
        { at: 1.9, on: [470, 1040], zoom: 0.8 },
      ],
    },
  },
  // They all tear for the line. Mossloth, who has been strolling all along,
  // steps over it a moment before them (2.4 s).
  "boba-photo": {
    seconds: 6.4,
    warm: 0.4,
    tod: 0.42,
    seed: 3,
    now: true,
    you: "slow",
    people: [
      {
        id: "stroll",
        character: "mossloth",
        from: before(STROLL.lane, FULL * STROLL.pace, 2.8),
        deeds: [
          { at: -0.4, lap: STROLL.lane, pace: STROLL.pace },
          { at: 2.75, walk: on(-82, STROLL.lane) },
          { at: 4, jump: true },
          { at: 4.7, emote: "😎" },
        ],
      },
      ...(
        [
          ["slow", 0.32, 2.62, [-71, 0.34]],
          ["fast", 0.54, 2.68, [-73, 0.88]],
          ["lumoth", 0.76, 2.78, [-61, 0.66]],
          ["pyranda", 0.18, 2.9, [-54, 0.12]],
          ["voltkit", 0.64, 3, [-59, 1]],
          ["cindrake", 0.9, 3.12, [-46, 0.5]],
        ] as const
      ).map(([id, lane, crosses, stops]): Visitor => ({
        id,
        character: id === "fast" ? "astrabun" : id === "slow" ? "terradon" : id,
        from: before(lane, BOOSTED, crosses + 0.4),
        deeds: [
          { at: -0.4, boba: true },
          { at: -0.4, lap: lane },
          { at: crosses + 0.12, walk: on(stops[0], stops[1]) },
        ],
      })),
    ],
    look: {
      watchedFrom: [1420, 700],
      moves: [
        { at: -1, on: [470, 820], zoom: 0.8 },
        { at: 1.5, on: [545, 735], zoom: 1.2 },
        { at: 3.3, on: [640, 745], zoom: 1.16 },
      ],
    },
  },
};
