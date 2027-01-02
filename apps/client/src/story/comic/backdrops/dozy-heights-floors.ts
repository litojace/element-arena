/**
 * Dozy Heights' floors (chapter 4): where each place's floor ends and what
 * stands on it, read off its picture, for the comics' feet check
 * (tests/visual/comic-feet.ts). The lines its figures stand on are in
 * dozy-heights-ground.ts. (Apart from it: the painters read that file, and
 * these numbers change no picture.)
 */
import { FRAME } from "../scenery/vale-frame";
import type { Floor } from "./backdrop";

/** The eye line of all of them. */
const EYE = 44;
/** Where a place's floor stops and the air begins: nobody's feet there. */
const air = (what: string, from: number, to: number) => ({
  what,
  from,
  to,
  foot: 0,
});
/** Nothing past the frame's sides. */
const [LEFT, RIGHT] = [0, FRAME.w];

export const HEIGHTS_FLOORS = {
  deck: {
    eye: EYE,
    wall: 26,
    things: [
      { what: "the barrel", from: 860, to: 960, foot: 24 },
      { what: "the wheel", from: 1160, to: 1250, foot: 20 },
      { what: "the coil of rope", from: 1555, to: 1960, foot: 14 },
      { what: "the crate", from: 2555, to: 2755, foot: 23 },
    ],
  },
  dock: {
    eye: EYE,
    wall: 23,
    things: [air("the air past the dock's end", 1670, RIGHT)],
  },
  roof: { eye: EYE, wall: 16.5 },
  crossing: {
    eye: EYE,
    wall: 29,
    things: [
      { what: "the house", from: 590, to: 790, foot: 22 },
      { what: "the street lamp", from: 1085, to: 1115, foot: 24 },
      air("the air under the bridge", 1540, 2130),
    ],
  },
  field: {
    eye: EYE,
    wall: 29,
    things: [
      { what: "a sheep", from: 800, to: 1040, foot: 17 },
      { what: "a sheep", from: 1025, to: 1330, foot: 9 },
      { what: "a sheep", from: 1565, to: 1775, foot: 22 },
      { what: "a sheep", from: 2690, to: 2945, foot: 13 },
    ],
  },
  observatory: {
    eye: EYE,
    wall: 17,
    things: [
      { what: "the telescope's pillar", from: 1555, to: 1845, foot: 6 },
      {
        what: "the telescope's stand",
        from: 1950,
        to: 2290,
        foot: 7,
        surface: { back: 43.05, front: 41.5 },
      },
    ],
  },
  bridge: {
    eye: EYE,
    wall: 30,
    things: [
      {
        what: "the bridge's post",
        from: 1765,
        to: 1830,
        foot: 20,
        surface: { back: 39.6, front: 38 },
      },
      air("the air under the bridge", 1830, 2240),
    ],
  },
  nest: {
    eye: EYE,
    wall: 40,
    things: [
      {
        what: "the bed",
        from: 1525,
        to: 2075,
        foot: 27,
        surface: { back: 37.7, front: 33.5 },
      },
    ],
  },
  balcony: {
    eye: EYE,
    wall: 20,
    things: [air("the air past the marble's end", LEFT, 1300)],
  },
} as const satisfies Record<string, Floor>;
