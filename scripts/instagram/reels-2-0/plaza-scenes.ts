/** Reel 4's shots of the Plaza, as data (plaza-scene.ts, README.md here). */
import type { Deed, PlazaScene } from "./plaza-scene";

/** Dances from `from` on, over and over (a dance lasts 2.6 s). */
const dancing = (from: number): Deed[] =>
  [0, 1, 2].map((k) => ({ at: from + 2.7 * k, emote: "💃" }));

export const PLAZA_SCENES: Record<string, PlazaScene> = {
  // Night: everybody on the stage, and one more up the runway.
  "plaza-dance": {
    seconds: 5,
    warm: 2.5,
    tod: 0.9,
    seed: 1,
    people: [
      {
        id: "Rin",
        character: "tidefin",
        from: [1255, 385],
        deeds: dancing(-2),
      },
      {
        id: "Moss",
        character: "pyranda",
        from: [1445, 385],
        deeds: dancing(-1.4),
      },
      {
        id: "Zap",
        character: "lumoth",
        from: [1350, 405],
        deeds: dancing(-1.7),
      },
      {
        id: "Ink",
        character: "shadopus",
        from: [1318, 468],
        deeds: dancing(-2.2),
      },
      {
        id: "Hoot",
        character: "terradon",
        from: [1384, 472],
        deeds: dancing(-1.1),
      },
    ],
    zoom: 1.7,
    look: { over: [1350, 285] },
  },
  // One shot past the keeper, who is too late. The game stands its "GOAL!" by
  // the goal where nobody is, so everybody plays below that.
  "plaza-goal": {
    seconds: 4,
    warm: 1.5,
    tod: 0.42,
    seed: 1,
    ball: [2500, 992],
    people: [
      {
        id: "Blaze",
        character: "cindrake",
        from: [2382, 1005],
        deeds: [
          { at: -0.1, walk: [2560, 1005] },
          { at: 0.2, kick: [88, -88] },
          { at: 0.35, walk: [2455, 1000] },
          { at: 1, emote: "🔥" },
        ],
      },
      {
        id: "Rin",
        character: "tidefin",
        from: [2385, 1085],
        deeds: [
          { at: -0.4, walk: [2425, 1075] },
          { at: 0.9, jump: true },
          { at: 1.6, jump: true },
          { at: 2.3, jump: true },
        ],
      },
      {
        id: "Sunny",
        character: "sunbara",
        from: [2555, 1045],
        deeds: [
          { at: -0.6, walk: [2555, 1012] },
          { at: 0.45, walk: [2555, 985] },
        ],
      },
    ],
    zoom: 1.8,
    look: { over: [2508, 895] },
  },
  // Clockwise from the start line: the one ahead, in the outer lane, forgets
  // to jump, and the other two pass on the inside, one behind the other.
  "plaza-race": {
    seconds: 4,
    warm: 0.9,
    tod: 0.42,
    seed: 1,
    people: [
      {
        id: "first",
        character: "halcyra",
        from: [570, 690],
        deeds: [{ at: -0.9, lap: 0.55, trips: [0] }],
      },
      {
        id: "second",
        character: "voltkit",
        from: [470, 749],
        deeds: [{ at: -0.9, lap: 0.15 }],
      },
      {
        id: "third",
        character: "coilemur",
        from: [374, 779],
        deeds: [{ at: -0.9, lap: 0.15 }],
      },
    ],
    zoom: 1.6,
    look: { follow: [0, 30], watchedFrom: [540, 930] },
  },
  // Half a minute into the shower the square lies full of orbs: three run in
  // and clear it, each in a part of their own, so nobody runs behind another
  // or under the words.
  "plaza-orbs": {
    seconds: 4,
    warm: 14,
    tod: 0.42,
    shower: 14,
    seed: 1,
    people: [
      {
        id: "low",
        character: "pyranda",
        from: [1090, 990],
        deeds: [{ at: -0.2, orbs: { x: [1060, 1375], y: [935, 1040] } }],
      },
      {
        id: "right",
        character: "voltkit",
        from: [1290, 715],
        deeds: [{ at: -0.2, orbs: { x: [1195, 1295], y: [680, 780] } }],
      },
      {
        id: "left",
        character: "coilemur",
        from: [1090, 860],
        deeds: [{ at: -0.2, orbs: { x: [1060, 1240], y: [800, 925] } }],
      },
    ],
    zoom: 1.7,
    look: { over: [1225, 770] },
  },
};
