/**
 * The Storm Twins, chapter 7's Keepers (docs/story/chapter-7.md on
 * claude/story-design): the raid's own Fizz and Crackle, and the ribbon
 * they hold between them, which speaks when they do it together.
 *
 * The ribbon stands behind them, its ends tucked under their bells: list it
 * first, halfway between the two, its spot's `width` how far apart they
 * stand (in a scenery layer, whose shape never changes, it needs none).
 */
import type { Guest } from "./guest";
import type { Room } from "../still-sheet";

/** Their arms and curls reach past a champion's cell, more so tilted. */
const TWIN_ROOM: Room = { left: 130, right: 130, top: 165, bottom: 85 };
/** The ribbon with its light, from one twin to the other. */
const RIBBON_ROOM: Partial<Room> = { left: 130, right: 130, bottom: 85 };

export const STORM_TWINS = {
  fizz: {
    name: "Fizz",
    element: "electric",
    room: TWIN_ROOM,
    prepare: async () => (await import("./storm-twins-rig")).prepareTwin(0),
  },
  crackle: {
    name: "Crackle",
    element: "water",
    room: TWIN_ROOM,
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
