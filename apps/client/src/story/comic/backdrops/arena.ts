/**
 * Inside the Raid Coliseum, by the north wall (scenery/paint/arena.ts): in
 * the fight's dust, in the late sun after it, and at night; and the day it
 * is open again, its seats full (scenery/paint/crowd.ts).
 *
 * The cast stands at 9 to 18, a second row nearer the reader at 4.5.
 */
import type { Backdrop, Floor } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** The sand, seen head on; what the fight knocked over (arena.ts, ruins). */
const FLOOR: Floor = {
  eye: 44,
  wall: 30,
  things: [
    { what: "the tall column", from: 658, to: 782, foot: 20 },
    { what: "the stump", from: 976, to: 1076, foot: 23 },
    { what: "the fallen drum", from: 2548, to: 2744, foot: 21 },
    { what: "the snapped column", from: 2818, to: 2942, foot: 19 },
  ],
};

export const ARENA_BACKDROPS = {
  "arena-day": {
    layers: { mid: [{ picture: "arena-day" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  "arena-full": {
    layers: { mid: [{ picture: "arena-day" }, { picture: "arena-crowd" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  "arena-full-late": {
    layers: { mid: [{ picture: "arena-late" }, { picture: "arena-crowd" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
    light: "late",
  },
  "arena-late": {
    layers: { mid: [{ picture: "arena-late" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
    light: "late",
  },
  "arena-night": {
    layers: { mid: [{ picture: "arena-night" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
    light: "night",
  },
} satisfies Record<string, Backdrop>;
