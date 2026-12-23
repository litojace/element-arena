/**
 * Inside the Raid Coliseum, by the north wall (scenery/paint/arena.ts): in
 * the fight's dust, in the late sun after it, and at night; and the day it
 * is open again, its seats full (scenery/paint/crowd.ts).
 *
 * Where to stand (backdrop.ts): Eye line about 44, seen head on. The wall's
 * foot 30, the tall column's 20, the broken ones' 23 and 19, the fallen
 * drum's 21. The cast: 9 to 18; a second row nearer the reader: 2.
 */
import type { Backdrop } from "./backdrop";

export const ARENA_BACKDROPS = {
  "arena-day": {
    layers: { mid: [{ picture: "arena-day" }] },
    ground: "painted",
  },
  "arena-full": {
    layers: { mid: [{ picture: "arena-day" }, { picture: "arena-crowd" }] },
    ground: "painted",
  },
  "arena-full-late": {
    layers: { mid: [{ picture: "arena-late" }, { picture: "arena-crowd" }] },
    ground: "painted",
    light: "late",
  },
  "arena-late": {
    layers: { mid: [{ picture: "arena-late" }] },
    ground: "painted",
    light: "late",
  },
  "arena-night": {
    layers: { mid: [{ picture: "arena-night" }] },
    ground: "painted",
    light: "night",
  },
} satisfies Record<string, Backdrop>;
