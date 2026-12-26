import { moonFur } from "../../../../champion-redesign/plush/astrabun";
import { headOf } from "../../../../champion-redesign/plush/base";
import type { Kit } from "../../types";

/** The skin's own fur (skin-art.ts, "astrabun-space-cadet"). */
const FUR = moonFur({
  light: "#e6eaff",
  mid: "#5a5aa8",
  dark: "#141438",
  glow: "#6ff0ff",
  accent: "#ffd65b",
});
/** Above its cheeks. */
const BROW = "M40 40H160V92H40Z";
/**
 * Its brow as it is where no moon lands: under the cap its own moonlight goes,
 * so that the antenna's is the only light.
 */
export const shadedBrow = (dir: "down" | "left") => (k: Kit) =>
  k.cut(headOf(k, FUR, dir === "left" ? "round" : "front", ""), BROW);
