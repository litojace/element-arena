import { group, line } from "../../../../champion-redesign/kit";
import { edgeGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { BARK, INK } from "./cloth";
import { LEAVES } from "./leaf";

/**
 * A long leaf bent at the middle, held by one end from (0, 0): its veins alight
 * down both wings. It bends to the viewer's right, or left with `way` -1.
 */
export const boomerang = (k: Kit, long: number, way: 1 | -1) => {
  const top = -long + 4,
    y = (v: number) => (top + v).toFixed(1);
  const vein = `M0 -26L0 ${y(14)}Q0 ${y(4)} 9 ${y(1)}L25 ${y(-3)}`,
    side = `M0 ${y(30)}L-5 ${y(24)}M0 ${y(30)}L5 ${y(26)}M15 ${y(-0.6)}L13 ${y(-6)}M17 ${y(-1)}L21 ${y(4)}`;
  return group(
    k.form(
      `M-3.4 0L-4.6 -20Q-9.6 ${y(34)} -9 ${y(12)}Q-7 ${y(-6)} 10 ${y(-9)}Q24 ${y(-11)} 35 ${y(-6)}Q29 ${y(6)} 17 ${y(9)}Q9 ${y(11)} 8.6 ${y(20)}Q8 ${y(38)} 4.6 -20L3.4 0Z`,
      k.linear(
        "leaf",
        [-9, top, 12, top + 40],
        [
          [0, LEAVES[0].light],
          [0.5, LEAVES[0].base],
          [1, LEAVES[1].base],
        ],
      ),
      edgeGlow(vein, "#f6ff9a") +
        line(vein + side, LEAVES[1].deep, 3.4) +
        line(vein + side, "#fbffc4", 1.9),
      { extra: ' stroke-linejoin="round"' },
    ) +
      line("M0 -1V-18", INK, 9.4) +
      line("M0 -1V-18", BARK.base, 6.4) +
      line("M-3 -5L3 -7M-3 -10L3 -12M-3 -15L3 -17", BARK.deep, 1.3),
    `scale(${way} 1)`,
  );
};
