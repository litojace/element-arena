/** Reel 4's shots of the Plaza, as data (plaza-scene.ts, README.md here). */
import { BOBA_SCENES } from "./boba-scenes";
import { HUG_SCENES } from "./hug-scenes";
import { ORB_MATCH_SCENES } from "./orb-match-scenes";
import { OUTRUN_SCENES } from "../newcomer/outrun-scenes";
import { ORB_SCENES } from "./orb-scenes";
import { SHOWER_SCENES } from "./shower-scenes";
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
        from: [1318, 478],
        deeds: dancing(-2.2),
      },
      {
        id: "Hoot",
        character: "terradon",
        from: [1384, 484],
        deeds: dancing(-1.1),
      },
    ],
    look: { over: [1350, 270] },
  },
  // A dash, a goal, and the keeper too late.
  "plaza-goal": {
    seconds: 4,
    warm: 1.5,
    tod: 0.42,
    seed: 1,
    ball: [2400, 912],
    people: [
      {
        id: "striker",
        character: "cindrake",
        from: [2230, 912],
        deeds: [
          { at: -0.1, walk: [2560, 912] },
          { at: 0.42, dash: true },
          { at: 0.62, walk: [2440, 965] },
          { at: 1.5, emote: "🔥" },
        ],
      },
      {
        id: "mate",
        character: "tidefin",
        from: [2330, 1080],
        deeds: [
          { at: -0.4, walk: [2440, 1040] },
          { at: 1.3, walk: [2365, 985] },
          { at: 1.9, jump: true },
          { at: 2.7, jump: true },
        ],
      },
      {
        id: "keeper",
        character: "sunbara",
        from: [2545, 1010],
        deeds: [
          { at: -0.6, walk: [2545, 990] },
          { at: 0.55, walk: [2545, 965] },
        ],
      },
    ],
    look: { over: [2505, 935] },
  },
  // Clockwise from the start line: one of them forgets to jump.
  "plaza-race": {
    seconds: 4,
    warm: 0.9,
    tod: 0.42,
    seed: 1,
    people: [
      {
        id: "first",
        character: "halcyra",
        from: [470, 725],
        deeds: [{ at: -0.9, lap: 0.5, trips: [0] }],
      },
      {
        id: "second",
        character: "voltkit",
        from: [375, 765],
        deeds: [{ at: -0.9, lap: 0.2 }],
      },
      {
        id: "third",
        character: "coilemur",
        from: [345, 700],
        deeds: [{ at: -0.9, lap: 0.6 }],
      },
    ],
    look: { follow: [0, 60], watchedFrom: [540, 930] },
  },
  // Orbs rain on the square, and everybody runs for them, each in a part of
  // their own, so that nobody runs behind another.
  "plaza-orbs": {
    seconds: 4,
    warm: 6,
    tod: 0.42,
    shower: 7,
    seed: 1,
    people: [
      { id: "bouncer", character: "lumoth", from: [1145, 765] },
      {
        id: "low",
        character: "pyranda",
        from: [1100, 950],
        deeds: [{ at: -0.5, orbs: { x: [1040, 1290], y: [910, 985] } }],
      },
      {
        id: "right",
        character: "voltkit",
        from: [1290, 730],
        deeds: [{ at: -0.5, orbs: { x: [1200, 1380], y: [660, 785] } }],
      },
      {
        id: "left",
        character: "coilemur",
        from: [1060, 850],
        deeds: [{ at: -0.5, orbs: { x: [1030, 1240], y: [805, 880] } }],
      },
    ],
    look: { over: [1215, 790] },
  },
  ...HUG_SCENES,
  ...BOBA_SCENES,
  ...OUTRUN_SCENES,
  ...SHOWER_SCENES,
  ...ORB_SCENES,
  ...ORB_MATCH_SCENES,
};
