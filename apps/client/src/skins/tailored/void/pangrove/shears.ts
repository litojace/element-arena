import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { plate } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { INK, THORN } from "./thorn";

/**
 * Last Hedge, its garden shears: two blades as long as it is, open a little
 * more at each stage, a thorn on the back of each, and one bolt of light that
 * they turn on. The pivot is at (0, 0), the handles go down to the paw.
 */
const BLADE = "M-4 6L-7 -4L-13 -12L-8.6 -14Q-10 -36 0 -58Q4.4 -34 3.4 -8L4 6Z";
const half = (k: Kit, name: string, way: 1 | -1, open: number) =>
  group(
    group(
      line("M1 4L4 42", INK, 7.4) +
        line("M1 4L4 42", "#6a5735", 4.4) +
        line("M0 8L3 41", "#c4a973", 1.3, 0.8) +
        plate(k, name, BLADE, THORN, {
          span: [-9, -30, 4, -26],
          rim: 1.4,
          inner:
            flat("M0 -58Q4.4 -34 3.4 -8L0 -8Q1.6 -34 0 -58Z", THORN.edge, 0.9) +
            line("M-3.6 -14Q-4.6 -32 -0.8 -46", THORN.deep, 3.6) +
            line("M-3.6 -15Q-4.6 -32 -1 -45", THORN.rune, 1.7),
        }),
      `rotate(${-open})`,
    ),
    way < 0 ? "scale(-1 1)" : "scale(1 1)",
  );
const OPEN = [7, 11, 15] as const;
const SIZE = [0.92, 1, 1.08] as const;
const HELD = {
  down: { at: [63, 156], lean: -38, size: 1 },
  up: { at: [137, 156], lean: 38, size: 1 },
  left: { at: [68, 155], lean: -86, size: 0.84 },
} as const;
/** From the paw up to the pivot. */
const REACH = 27;
export const shears = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, size } = HELD[dir],
    grip = `translate(${at.join(" ")}) rotate(${lean})`,
    open = OPEN[stage - 1]!;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          group(
            half(k, "far", -1, open) +
              half(k, "near", 1, open) +
              dot(0, 0, 6, 6, INK) +
              livingLight(
                dot(0, 0, 4.2, 4.2, THORN.rune) +
                  dot(-0.8, -0.9, 2, 2, THORN.hot),
                THORN.rune,
              ),
            `translate(0 ${-REACH * size}) scale(${size * SIZE[stage - 1]!})`,
          ),
          grip,
        ),
      ),
  };
};
