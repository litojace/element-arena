import type { CharacterId } from "@arena/shared";
import type { ClosedPaw } from "../../closed-paw";

/**
 * Each champion's own paw under this collection's tint, for a hand drawn by a
 * costume (closed-paw.ts, open-palm.ts). `ink` is its outline.
 */
export const FURS = {
  voltkit: { lit: "#daefd2", mid: "#eff57b", deep: "#d4d139", ink: "#656206" },
  cindrake: { lit: "#e6c0be", mid: "#f49783", deep: "#d67965", ink: "#822411" },
  tidefin: { lit: "#a6bbc2", mid: "#47abda", deep: "#388ab1", ink: "#0d2d3d" },
  auralynx: { lit: "#c4e7e7", mid: "#a2aee6", deep: "#808bc2", ink: "#1e285a" },
  lumoth: { lit: "#bce4cf", mid: "#eedb74", deep: "#c4b359", ink: "#4d430b" },
  terradon: { lit: "#bfc78a", mid: "#7fc043", deep: "#659935", ink: "#1c2b0f" },
  coilemur: { lit: "#dad7e7", mid: "#96d3d7", deep: "#76afb3", ink: "#1c494c" },
  astrabun: { lit: "#fffdff", mid: "#b5dbfd", deep: "#98cdfd", ink: "#083d6f" },
  wombolder: {
    lit: "#c39a78",
    mid: "#b3652c",
    deep: "#8a4e22",
    ink: "#160c05",
  },
  pyranda: { lit: "#c0b89d", mid: "#d4664e", deep: "#b21809", ink: "#3a0803" },
  pangrove: { lit: "#a9c9b4", mid: "#45c187", deep: "#369769", ink: "#0a1e15" },
  mossloth: { lit: "#dcdad6", mid: "#94bccb", deep: "#789dab", ink: "#274550" },
} as const satisfies Partial<Record<CharacterId, ClosedPaw["fur"]>>;
