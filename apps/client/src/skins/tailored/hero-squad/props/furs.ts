import type { CharacterId } from "@arena/shared";
import type { ClosedPaw } from "../../closed-paw";

/**
 * Each champion's own paw under this collection's tint, for a hand drawn by a
 * costume (closed-paw.ts, open-palm.ts). `ink` is its outline.
 */
export const FURS = {
  voltkit: { lit: "#f1dff8", mid: "#d49ceb", deep: "#a65fc2", ink: "#4f1a65" },
  cindrake: { lit: "#ca9b8e", mid: "#b27464", deep: "#7d483b", ink: "#0d0807" },
  tidefin: { lit: "#c3d0f0", mid: "#6e8dd9", deep: "#3252a2", ink: "#0b142a" },
  auralynx: { lit: "#f7e7f3", mid: "#ebc0e1", deep: "#bf83b0", ink: "#57214a" },
  lumoth: { lit: "#fdfaca", mid: "#f9f069", deep: "#c6bd38", ink: "#363403" },
  mystowl: { lit: "#e2f6f8", mid: "#a4e5e9", deep: "#66b4b9", ink: "#154446" },
  terradon: { lit: "#9bd3de", mid: "#62b4c4", deep: "#2f7c8b", ink: "#09181b" },
  duskveil: { lit: "#d06589", mid: "#c94f78", deep: "#7f314c", ink: "#0f0509" },
  coilemur: { lit: "#f8e1e1", mid: "#e9a4ab", deep: "#b35761", ink: "#3c0e13" },
  pyranda: { lit: "#c5d9eb", mid: "#80a4d4", deep: "#375f98", ink: "#16263c" },
  glacelle: { lit: "#dae3f4", mid: "#b4c6e8", deep: "#6b82ae", ink: "#162644" },
  halcyra: { lit: "#f8ebe0", mid: "#eabd97", deep: "#b9875c", ink: "#422811" },
  sunbara: { lit: "#f89d7c", mid: "#f15016", deep: "#bc3e11", ink: "#3f1304" },
  astrabun: { lit: "#fffdff", mid: "#84abcd", deep: "#6c9bc7", ink: "#060a0e" },
  wombolder: {
    lit: "#d1d8a7",
    mid: "#a2ac60",
    deep: "#6f7834",
    ink: "#111308",
  },
  shadopus: { lit: "#9397cd", mid: "#585da6", deep: "#313673", ink: "#07070e" },
  pangrove: { lit: "#f3f5e0", mid: "#d8dfa1", deep: "#a3ad5c", ink: "#444b1a" },
  mossloth: { lit: "#e7cfb8", mid: "#ca9c6f", deep: "#94673d", ink: "#1c130a" },
} as const satisfies Record<CharacterId, ClosedPaw["fur"]>;
