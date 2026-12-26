import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { goldRod, goldwork } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { SPECTRUM } from "./glass";
import { INK, WARE } from "./ware";

/**
 * Its sacred thing: the First Prism, a wedge of clear crystal bound in gold on
 * a staff. Light goes in white on one side and comes out in every color.
 */
const FRAME = "M0 -24L20.6 12H-20.6Z",
  CLEAR = "M0 -19L16.4 9.6H-16.4Z";
/** The fan of colors, wider at each stage. */
const fan = (stage: number) => {
  const reach = 30 + stage * 5,
    step = 3.4 + stage * 1.1;
  return SPECTRUM.map((color, i) => {
    const at = (t: number) => {
      const a = ((-8 + (t - 3) * step + 14) * Math.PI) / 180;
      return `${(Math.cos(a) * reach).toFixed(1)} ${(Math.sin(a) * reach).toFixed(1)}`;
    };
    return flat(`M0 0L${at(i)}L${at(i + 1)}Z`, color, 0.95);
  }).join("");
};
/** `ray`: the white light going in; in profile the chin is there. */
const reliquary = (k: Kit, stage: number, ray: boolean) =>
  group(fan(stage), "scale(-1 1)") +
  (ray
    ? line("M34 -13L7 -2", INK, 5.4) + line("M34 -13L7 -2", "#ffffff", 3)
    : "") +
  goldRod(FRAME, INK, 5) +
  flat(
    CLEAR,
    k.linear(
      "prism",
      [-11, -10, 12, 10],
      [
        [0, "#ffffff"],
        [0.5, "#d6f3ff"],
        [1, WARE.glaze],
      ],
    ),
  ) +
  flat("M0 -19L16.4 9.6L3 4Z", WARE.glaze, 0.55) +
  flat("M-16.4 9.6L3 4L16.4 9.6Z", WARE.pool, 0.4) +
  line("M0 -19L3 4L-16.4 9.6M3 4L16.4 9.6", "#ffffff", 1.2, 0.95) +
  livingLight(
    SPECTRUM.map((color, i) =>
      line(`M3 -3L-9 ${(-1 + i * 1.5).toFixed(1)}`, color, 1.6, 0.9),
    ).join("") + dot(3, -3, 3.4, 3.4, "#ffffff"),
    WARE.light,
  ) +
  stone(k, "point", WARE, [0, -26], 3.4 + stage * 0.5) +
  goldwork(k, "socket", "M-6 11H6L4 19H-4Z", [-5, 11, 5, 19]);
const HELD = {
  down: { at: "translate(64 153)", lean: -66, staff: 34 },
  up: { at: "translate(136 153)", lean: 66, staff: 34 },
  left: { at: "translate(71 154)", lean: -86, staff: 33 },
} as const;
/** How much of the lean the arch keeps: it stands up on its staff. */
const UPRIGHT = 0.12;
const SIZE = [0.84, 0.92, 1] as const;
export const firstPrism =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const { at, lean, staff } = HELD[dir],
      size = SIZE[stage - 1]!,
      // The colors come out on the side away from the face.
      out = dir === "up" ? -1 : 1;
    return heldUp(
      group(
        goldRod(`M0 15V${-staff}`, INK, 5) +
          line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", WARE.pool, 1.6) +
          group(
            reliquary(k, stage, dir !== "left"),
            `translate(0 ${-staff}) rotate(${-lean * (1 - UPRIGHT)}) scale(${size * out} ${size}) translate(0 -17)`,
          ),
        `${at} rotate(${lean})`,
      ),
    );
  };
