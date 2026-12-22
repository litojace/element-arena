/**
 * Inside the Raid Coliseum, by the north wall (scenery/paint/arena.ts): in
 * the fight's dust, in the late sun after it, at night, and the sand from
 * above.
 */
import type { Backdrop } from "./backdrop";

export const ARENA_BACKDROPS = {
  "arena-day": {
    layers: { mid: [{ picture: "arena-day" }] },
    ground: "painted",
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
  "arena-above": {
    layers: { mid: [{ picture: "arena-above" }] },
    ground: "painted",
    light: "late",
  },
} satisfies Record<string, Backdrop>;
