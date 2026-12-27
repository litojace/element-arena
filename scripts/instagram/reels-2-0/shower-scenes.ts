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
    warm: 5.6,
    tod: 0.42,
    seed: 1,
    now: true,
    dog: [1000, 700],
    // Six seconds in, at the game's own pace: some still fall, many lie there.
    shower: 6.2,
    orbs: [
      [1236, 1034],
      [1462, 1100],
      [1300, 1118],
      [1418, 1022],
      [1356, 1066],
      [1232, 1096],
      [1476, 1040],
      [1398, 1112],
      [1284, 1062],
      [1440, 1070],
      [1330, 1100],
      [1262, 1008],
      [1370, 1124],
      [1488, 1078],
      [1214, 1064],
      [1424, 1090],
      [1312, 1050],
      [1454, 1014],
      [1270, 1112],
      [1386, 1050],
      [1346, 1096],
      [1240, 1070],
      [1470, 1120],
      [1294, 1088],
      [1406, 1066],
      [1228, 1016],
      [1444, 1046],
      [1322, 1072],
      [1480, 1094],
      [1256, 1048],
    ],
    people: [
      {
        id: "a",
        character: "pyranda",
        from: [1250, 1070],
        deeds: [
          { at: -1.4, orbs: { x: [1210, 1245], y: [1000, 1108] } },
          // Then off through what lies on its side.
          { at: 0.9, orbs: { x: [1255, 1300], y: [1055, 1125] } },
          { at: 1.3, orbs: { x: [1210, 1245], y: [1000, 1108] } },
        ],
      },
      {
        id: "b",
        character: "halcyra",
        from: [1460, 1066],
        deeds: [{ at: -1.2, orbs: { x: [1460, 1492], y: [1000, 1108] } }],
      },
      {
        id: "c",
        character: "tidefin",
        from: [1326, 1084],
        deeds: [
          { at: -1, orbs: { x: [1305, 1350], y: [1060, 1108] } },
          // The front row, one after another, from the title's first moment.
          { at: 0.1, orbs: { x: [1290, 1420], y: [1080, 1130] } },
          // Two are enough: the rest stay in the picture.
          { at: 0.36, orbs: { x: [1318, 1334], y: [1080, 1108] } },
        ],
      },
      {
        id: "d",
        character: "glacelle",
        from: [1400, 1060],
        deeds: [{ at: -0.8, orbs: { x: [1410, 1428], y: [1010, 1080] } }],
      },
    ],
    look: {
      watchedFrom: [1780, 1540],
      moves: [{ at: -2, on: [1350, 1040], zoom: 1 }],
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
