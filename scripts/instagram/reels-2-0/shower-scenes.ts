/**
 * The 9 Jan Reel: an Orb Shower. Everybody runs after the orbs; Mossloth the
 * sloth doesn't move a step, and one falls right on it. The shower, its pace
 * and the catches are the game's own; only where chance drops the orbs, and
 * the last one's colour, are laid (`orbs`, `gold`).
 */
import type { Place, PlazaScene } from "./plaza-scene";

const SLOTH: Place = [1350, 1062];
/** Out of the picture, left and right: the shower doesn't stop for us. */
const LEFT: Place = [985, 905];
const RIGHT: Place = [1715, 905];

export const SHOWER_SCENES: Record<string, PlazaScene> = {
  // Under the title (opening.ts), and on: what a shower is. The middle of it,
  // orbs all over the square and four after them.
  "shower-open": {
    seconds: 4.2,
    warm: 1.6,
    tod: 0.42,
    seed: 1,
    now: true,
    dog: [1000, 700],
    shower: 1.2,
    orbs: Array.from(
      { length: 40 },
      (_, i): Place =>
        [
          [1240, 1040],
          [1452, 1092],
          [1300, 1112],
          [1420, 1030],
          [1230, 1100],
          [1360, 1062],
          [1466, 1040],
          [1284, 1050],
          [1398, 1118],
        ][i % 9] as Place,
    ),
    people: [
      {
        id: "a",
        character: "pyranda",
        from: [1250, 1070],
        deeds: [{ at: -1.4, orbs: { x: [1210, 1285], y: [1000, 1130] } }],
      },
      {
        id: "b",
        character: "halcyra",
        from: [1460, 1066],
        deeds: [{ at: -1.2, orbs: { x: [1430, 1490], y: [1000, 1130] } }],
      },
      {
        id: "c",
        character: "tidefin",
        from: [1320, 1104],
        deeds: [{ at: -1, orbs: { x: [1286, 1370], y: [1055, 1130] } }],
      },
      {
        id: "d",
        character: "glacelle",
        from: [1400, 1060],
        deeds: [{ at: -0.8, orbs: { x: [1385, 1429], y: [1000, 1130] } }],
      },
    ],
    look: {
      watchedFrom: [1780, 1540],
      moves: [{ at: -2, on: [1350, 1040], zoom: 1.05 }],
    },
  },
  "shower-sloth": {
    seconds: 10.8,
    warm: 1.3,
    tod: 0.42,
    seed: 1,
    now: true,
    bubbles: true,
    // North of the square, behind the stage's lawn.
    dog: [1000, 700],
    gold: SLOTH,
    // It begins 0.8 s into the shot, then one more every 0.35 s, each down
    // in 1.1 s. One at a time in the picture: left, right, front, and again.
    shower: -0.8,
    orbs: [
      [1218, 1012],
      RIGHT,
      LEFT,
      [1484, 1014],
      LEFT,
      RIGHT,
      [1404, 1134],
      LEFT,
      RIGHT,
      [1262, 1098],
      LEFT,
      RIGHT,
      [1474, 1086],
      LEFT,
      RIGHT,
      LEFT,
      RIGHT,
      LEFT,
      SLOTH,
      ...Array.from({ length: 12 }, (_, i) => (i % 2 ? LEFT : RIGHT)),
    ],
    people: [
      {
        id: "sloth",
        character: "mossloth",
        from: SLOTH,
        deeds: [
          { at: 8.65, jump: true },
          { at: 9.35, emote: "😎" },
        ],
      },
      {
        id: "left",
        character: "voltkit",
        from: [1244, 1070],
        deeds: [
          { at: 1.2, orbs: { x: [1190, 1290], y: [1000, 1120] } },
          { at: 6.25, walk: [1288, 1078] },
        ],
      },
      {
        id: "right",
        character: "cindrake",
        from: [1456, 1066],
        deeds: [
          { at: 2.2, orbs: { x: [1410, 1510], y: [1000, 1120] } },
          { at: 6.45, walk: [1414, 1078] },
        ],
      },
      {
        id: "front",
        character: "lumoth",
        from: [1292, 1140],
        deeds: [
          { at: 3.2, orbs: { x: [1380, 1430], y: [1121, 1150] } },
          { at: 5.9, walk: [1352, 1150] },
        ],
      },
    ],
    look: {
      watchedFrom: [1780, 1540],
      moves: [
        { at: -2, on: [1350, 992], zoom: 1.17 },
        { at: 6, on: [1350, 1040], zoom: 1.4 },
      ],
    },
  },
};
