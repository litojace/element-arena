import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { corpsStar } from "../kit/light";
import { CHANNEL, CLAY, INK, LEAF, OLIVE, SPROUT, STEEL } from "./cloth";

/** One leaf growing up from (0, 0), its lit half on the viewer's left. */
export const leaf = (long: number, lean: number) => {
  const w = long * 0.42;
  return group(
    path(
      `M0 0Q${-w * 1.5} ${-long * 0.45} 0 ${-long}Q${w * 1.5} ${-long * 0.45} 0 0Z`,
      LEAF.mid,
      ' stroke-width="1.8"',
    ) +
      flat(
        `M0 0Q${-w * 1.2} ${-long * 0.45} 0 ${-long * 0.9}Z`,
        LEAF.lit,
        0.75,
      ) +
      line(`M0 -1V${-long * 0.74}`, LEAF.deep, 1.1),
    `rotate(${lean})`,
  );
};
/** A seedling in a pot with its own small light, standing at (0, 0). */
export const pot = (k: Kit) =>
  line("M0 -17Q-1 -24 0 -29", INK, 5) +
  line("M0 -17Q-1 -24 0 -29", LEAF.mid, 2.6) +
  group(leaf(14, -48), "translate(0 -24)") +
  group(leaf(15, 44), "translate(0 -25)") +
  group(leaf(12, 0), "translate(0 -27)") +
  lit(dot(0, -30, 2.6, 2.6, SPROUT), SPROUT) +
  k.form(
    "M-10.6 -14H10.6L8 1Q0 4 -8 1Z",
    clothFill(k, "pot", CLAY, [-10, -12, 10, 2]),
    flat("M-14 -15H14V-10H-14Z", CLAY.deep, 0.5),
  ) +
  k.form(
    "M-12.4 -18.6Q0 -15.6 12.4 -18.6V-13Q0 -10 -12.4 -13Z",
    clothFill(k, "lip", CLAY, [-12, -18, 12, -12]),
    line("M-10.4 -15.8Q0 -13 10.4 -15.8", CLAY.light, 1.3),
  ) +
  group(corpsStar(4.6, SPROUT, CHANNEL), "translate(0 -5)");
/**
 * The dome that keeps the garden on its shell warm: clear glass on a steel
 * ring, its ribs meeting at a vent. It stands on (0, 0), `half` to a side.
 */
export const dome = (k: Kit, half: number, tall: number) => {
  const glass = `M${-half} 0Q${-half * 1.04} ${-tall * 0.98} 0 ${-tall}Q${half * 1.04} ${-tall * 0.98} ${half} 0Q0 ${half * 0.24} ${-half} 0Z`,
    rib = (share: number) =>
      `M${half * share} ${half * 0.12 * (1 - share * share)}Q${half * share * 1.05} ${-tall * 0.8} 0 ${-tall}`,
    foot = `M${-half} 0Q0 ${half * 0.24} ${half} 0`;
  return (
    path(
      glass,
      k.linear(
        "glass",
        [-half, -tall, half, 0],
        [
          [0, "#ffffff"],
          [0.35, "#d7fff0"],
          [1, "#8fe6c8"],
        ],
      ),
      ' fill-opacity=".3" stroke-width="2"',
    ) +
    line(rib(-0.42) + rib(0.42), STEEL.mid, 1.7, 0.9) +
    line(
      `M${-half * 0.82} ${-tall * 0.24}Q${-half * 0.8} ${-tall * 0.68} ${-half * 0.4} ${-tall * 0.86}`,
      "#ffffff",
      3,
      0.95,
    ) +
    line(foot, INK, 8) +
    line(foot, STEEL.mid, 5) +
    line(foot, STEEL.lit, 1.3, 0.9) +
    path(
      `M-7 ${-tall + 1.6}Q0 ${-tall - 9} 7 ${-tall + 1.6}Q0 ${-tall + 4.4} -7 ${-tall + 1.6}Z`,
      STEEL.mid,
      ' stroke-width="1.8"',
    ) +
    lit(dot(0, -tall - 1, 1.9, 1.6, SPROUT), SPROUT)
  );
};
/** Two leaves of its cap, and the light between them. */
export const capSprig = () =>
  leaf(16, -34) +
  leaf(16, 34) +
  dot(0, 0, 4.6, 3.8, INK) +
  dot(0, 0, 3, 2.4, OLIVE.light);
