/**
 * The 9 Jan Reel: an Orb Shower. Everybody sprints after the orbs; Mossloth
 * the sloth doesn't move a step, and one falls right on it. The shower, its
 * pace and the catches are the game's own; only where chance drops the orbs
 * is laid (`orbs`).
 */
import type { Place, PlazaScene } from "./plaza-scene";

const SLOTH: Place = [1350, 1078];
/** Out of the picture, left and right: the shower doesn't stop for us. */
const AWAY: Place[] = [
  [985, 905],
  [1715, 905],
];

export const SHOWER_SCENES: Record<string, PlazaScene> = {
  "shower-sloth": {
    seconds: 8.8,
    warm: 0.4,
    tod: 0.42,
    seed: 3,
    now: true,
    bubbles: true,
    // It begins 1.1 s into the shot, then one more every 0.35 s.
    shower: -1.1,
    orbs: [
      [1246, 1046],
      [1462, 1042],
      [1306, 1180],
      [1204, 1092],
      [1496, 1088],
      [1408, 1178],
      [1262, 1110],
      [1440, 1106],
      [1318, 1181],
      [1212, 1040],
      [1490, 1036],
      AWAY[0],
      SLOTH,
      ...Array.from({ length: 12 }, (_, i) => AWAY[i % 2]),
    ],
    people: [
      {
        id: "sloth",
        character: "mossloth",
        from: SLOTH,
        deeds: [
          { at: 6.95, jump: true },
          { at: 7.6, emote: "😎" },
        ],
      },
      {
        id: "left",
        character: "voltkit",
        from: [1216, 1082],
        deeds: [
          { at: 1.7, orbs: { x: [1190, 1280], y: [1000, 1140] } },
          { at: 5.5, walk: [1288, 1092] },
        ],
      },
      {
        id: "right",
        character: "cindrake",
        from: [1486, 1072],
        deeds: [
          { at: 2, orbs: { x: [1420, 1510], y: [1000, 1140] } },
          { at: 5.6, walk: [1414, 1092] },
        ],
      },
      {
        id: "front",
        character: "lumoth",
        from: [1396, 1176],
        deeds: [
          { at: 2.35, orbs: { x: [1280, 1440], y: [1165, 1190] } },
          { at: 5.6, walk: [1322, 1166] },
        ],
      },
    ],
    look: {
      watchedFrom: [1780, 1560],
      moves: [
        { at: -1, on: [1350, 1030], zoom: 1.12 },
        { at: 5, on: [1350, 1062], zoom: 1.4 },
      ],
    },
  },
};
