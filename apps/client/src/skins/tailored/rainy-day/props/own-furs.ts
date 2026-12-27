import type { CharacterId } from "@arena/shared";
import type { ClosedPaw } from "../../closed-paw";

/**
 * This set leaves every champion its own colors, so a closed paw is the plain
 * coat of the champion (furOf in plush/base.ts, of its own palette).
 */
export const OWN_FURS = {
  cindrake: { lit: "#fece9f", mid: "#f8693c", deep: "#cf5632", ink: "#5a2015" },
  tidefin: { lit: "#c5f4fa", mid: "#45cbdf", deep: "#38a6bc", ink: "#123e58" },
  lumoth: { lit: "#e4fdf0", mid: "#86f0c0", deep: "#6bc9a1", ink: "#1d5a49" },
  terradon: { lit: "#f5ddb5", mid: "#d2a061", deep: "#b0824e", ink: "#4f2d17" },
  duskveil: { lit: "#dccdfe", mid: "#9a6cf6", deep: "#7b56c9", ink: "#22164a" },
  pangrove: { lit: "#e3f4c2", mid: "#84cf66", deep: "#6aac56", ink: "#21492a" },
  astrabun: { lit: "#f8f3ff", mid: "#d2aeff", deep: "#ae8bd8", ink: "#472868" },
  coilemur: { lit: "#f3ece4", mid: "#adafc6", deep: "#8b8ca4", ink: "#2c2a42" },
} as const satisfies Partial<Record<CharacterId, ClosedPaw["fur"]>>;
