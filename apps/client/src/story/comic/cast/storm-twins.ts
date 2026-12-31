/**
 * The Storm Twins, chapter 7's Keepers (docs/story/chapter-7.md on
 * claude/story-design): the raid's own Fizz and Crackle, and the ribbon
 * they hold between them, which speaks when they do it together.
 *
 * The ribbon stands behind them, its ends tied to the wires at their hems:
 * `tiedTwins` (chapters/chapter-7-twins.ts) lists the three together, its place
 * worked out from theirs.
 */
import type { FaceSpot, Guest } from "./guest";
import type { Room } from "../still-sheet";

/** Their cloth and rod reach past a champion's cell, more so tilted. */
const TWIN_ROOM: Room = { left: 130, right: 130, top: 165, bottom: 85 };
/** A mark on a twin, from the front and looking left (Guest.face, .crown). */
type Marks = Record<"front" | "side", FaceSpot>;
/** Their faces are their whole canopies: a tail stops at the cloth's edge. */
const FIZZ_FACE: Marks = {
  front: { left: 0, right: 1, top: 0.15, bottom: 0.72 },
  side: { left: 0, right: 1, top: 0.15, bottom: 0.72 },
};
const CRACKLE_FACE: Marks = {
  front: { left: 0, right: 1, top: 0.17, bottom: 0.83 },
  side: { left: 0, right: 1, top: 0.17, bottom: 0.83 },
};
/** The gold tips of their rods, straight up or as they lean apart. */
const FIZZ_TIP: Marks = {
  front: { left: 0.25, right: 0.68, top: 0, bottom: 0.14 },
  side: { left: 0.4, right: 0.76, top: 0, bottom: 0.14 },
};
const CRACKLE_TIP: Marks = {
  front: { left: 0.45, right: 1, top: 0, bottom: 0.16 },
  side: { left: 0.35, right: 0.8, top: 0, bottom: 0.16 },
};
/** The ribbon with its light, from one twin to the other. */
const RIBBON_ROOM: Partial<Room> = { left: 130, right: 130, bottom: 85 };

export const STORM_TWINS = {
  fizz: {
    name: "Fizz",
    element: "electric",
    room: TWIN_ROOM,
    face: FIZZ_FACE,
    crown: FIZZ_TIP,
    prepare: async () => (await import("./storm-twins-rig")).prepareTwin(0),
  },
  crackle: {
    name: "Crackle",
    element: "water",
    room: TWIN_ROOM,
    face: CRACKLE_FACE,
    crown: CRACKLE_TIP,
    prepare: async () => (await import("./storm-twins-rig")).prepareTwin(1),
  },
  ribbon: {
    name: "Fizz & Crackle",
    element: "electric",
    room: RIBBON_ROOM,
    shortest: 12,
    prepare: async () => (await import("./storm-ribbon-rig")).makeRibbon,
  },
} satisfies Record<string, Guest>;
