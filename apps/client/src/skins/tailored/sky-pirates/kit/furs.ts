import type { CharacterId } from "@arena/shared";
import type { ClosedPaw } from "../../closed-paw";

/**
 * Each champion's own paw under this collection's tint, for a hand drawn by a
 * costume (closed-paw.ts, open-palm.ts). `ink` is its outline.
 */
export const FURS = {
  voltkit: { lit: "#dbddd3", mid: "#7da9c8", deep: "#6689a6", ink: "#232c47" },
  cindrake: { lit: "#edb88c", mid: "#e62b37", deep: "#b4212b", ink: "#270608" },
  auralynx: { lit: "#a8d0e4", mid: "#755ad2", deep: "#5944a1", ink: "#0a0715" },
  lumoth: { lit: "#e0e9eb", mid: "#efe6b0", deep: "#d1c78a", ink: "#7a6d1c" },
  terradon: { lit: "#ceab98", mid: "#60727b", deep: "#49575e", ink: "#090a0b" },
  coilemur: { lit: "#d8e1e0", mid: "#cec5a9", deep: "#aca388", ink: "#4a4129" },
  astrabun: { lit: "#fffdff", mid: "#e093e2", deep: "#dd8ce0", ink: "#2a0f2b" },
  wombolder: {
    lit: "#caccb8",
    mid: "#569364",
    deep: "#43734e",
    ink: "#0d1810",
  },
  pangrove: { lit: "#e5dbc4", mid: "#c0e85b", deep: "#9fc347", ink: "#41580d" },
  mossloth: { lit: "#d5d9d9", mid: "#bf8b9d", deep: "#9e7080", ink: "#40232d" },
} as const satisfies Partial<Record<CharacterId, ClosedPaw["fur"]>>;
