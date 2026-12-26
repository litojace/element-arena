import { flat, group, line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";
import {
  goldLine,
  goldwork,
  tile,
  type Porcelain,
} from "../../vestment/porcelain";

/** Halo Herald: white ware under a glaze the blue of first light. */
export const WARE: Porcelain = {
  white: "#fafcff",
  shade: "#cdd7ee",
  glaze: "#86dcff",
  pool: "#3a6cc0",
  light: "#e6fcff",
};
export const INK = "#1f2c62";
export const CLOUD = fabric("silk", "#f4f7ff", {
    light: "#ffffff",
    deep: "#9fb0d8",
  }),
  DAWN = fabric("silk", "#7fa6ee", { light: "#cfe2ff", deep: "#33519f" });

/** A letter of thin porcelain, its flap up, sealed; (0, 0) in the middle. */
export const letter = (k: Kit, name: string, sealed = true) =>
  tile(k, name, "M-15 -10H15V10H-15Z", WARE, {
    span: [-12, -10, 12, 10],
    rim: 1.1,
    inner:
      line("M-15 11L-3 0M15 11L3 0", WARE.shade, 1.8) +
      flat("M-16 -11H16L0 3Z", WARE.glaze, 0.6) +
      line("M-15 -10L0 3L15 -10", WARE.pool, 1.5),
  }) +
  (sealed
    ? goldwork(
        k,
        `${name}s`,
        "M-4.4 1.6A4.4 4.4 0 1 1 4.4 1.6A4.4 4.4 0 1 1 -4.4 1.6Z",
        [-4, -3, 4, 6],
      )
    : "");
/** The post's sign: a letter with a wing on each side. */
export const postSign = (k: Kit, name: string, at: string) => {
  const wing =
    "M13 -4Q22 -14 34 -12Q31 -7 26 -6Q30 -4 30 -1Q26 1 22 0Q24 3 22 5Q17 6 13 4Z";
  const golden = (n: string) =>
    goldwork(k, `${name}${n}`, wing, [13, -12, 32, 6]);
  return group(
    golden("r") +
      group(golden("l"), "scale(-1 1)") +
      letter(k, name) +
      goldLine("M-15 -10H15V10H-15Z", 1.2),
    at,
  );
};
