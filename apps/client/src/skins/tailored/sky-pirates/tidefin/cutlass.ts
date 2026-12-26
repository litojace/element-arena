import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { unframed } from "../../../../champion-redesign/frame";
import { TIDEFIN_WEAPON } from "../../../../champion-redesign/plush/back-weapons";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { leanOf } from "../../nova-vanguard/kit/held";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, NAVY, SKY, STEEL } from "./cloth";

/**
 * Its fin-blade as an officer's cutlass, where its own lies and as long: a
 * broad curved blade, a gold basket over the grip.
 */
const cutlass = (k: Kit, long: number) =>
  k.form(
    `M-4.8 -12Q-7.4 ${-long * 0.42} -4 ${-long * 0.7}Q-.4 ${-long * 0.92} 8 ${-long - 2}Q10.4 ${-long * 0.8} 8.4 ${-long * 0.56}Q6 ${-long * 0.3} 5.4 -12Z`,
    k.linear(
      "blade",
      [-7, 0, 9, 0],
      [
        [0, STEEL.lit],
        [0.45, STEEL.mid],
        [1, STEEL.deep],
      ],
    ),
    flat(
      `M1.4 -10Q0 ${-long * 0.5} 6 ${-long}L14 ${-long * 0.6}V-10Z`,
      STEEL.deep,
      0.35,
    ) +
      line(
        `M1 -14Q-.6 ${-long * 0.46} 3.6 ${-long * 0.78}`,
        "#8fd3f7",
        1.8,
        0.9,
      ) +
      line(`M-3.4 -16Q-5 ${-long * 0.4} -2.4 ${-long * 0.66}`, "#ffffff", 1.6),
  ) +
  line("M0 -9V6", INK, 8.4) +
  line("M0 -9V6", NAVY.base, 5.4) +
  line("M-2.4 -5L2.4 -3M-2.4 -.6L2.4 1.4", GOLD.lit, 1.3) +
  // The basket: a shell of gold round the knuckles.
  k.form(
    "M-10.6 -13.6Q0 -9 10.6 -13.6Q14 -4 9 4.6Q5.4 9 1 8.6L.4 5.4Q5.6 3.6 6.4 -7.6Q0 -5 -10 -8.4Z",
    k.linear(
      "basket",
      [-8, -14, 12, 6],
      [
        [0, GOLD.lit],
        [0.5, GOLD.mid],
        [1, GOLD.deep],
      ],
    ),
    line("M-8 -11.4Q0 -7.6 8.6 -11.4", GOLD.lit, 1.3),
  ) +
  dot(0, 8.4, 4.6, 4.2, INK) +
  dot(0, 8.4, 3.2, 2.8, GOLD.mid) +
  dot(-0.6, 7.6, 1.3, 1.1, SKY.light);
/** Where it lies on the back: its length, and the way there from its grip. */
const lying = (dir: RedesignView) => {
  const { grip, tip } = TIDEFIN_WEAPON.worn[dir],
    foot = unframed(grip),
    top = unframed(tip);
  return {
    long: Math.hypot(top[0] - foot[0], top[1] - foot[1]),
    there: `translate(${foot[0].toFixed(1)} ${foot[1].toFixed(1)}) rotate(${leanOf({ foot, top }).toFixed(1)})`,
  };
};
export const wornCutlass = (k: Kit, dir: RedesignView) => {
  const { long, there } = lying(dir);
  return group(cutlass(k, long), there);
};
/** How far down the blade the sash's loop goes round it, in each view. */
const LOOP: Partial<Record<RedesignView, number>> = { left: 0.4, up: 0.54 };
/**
 * The loop of the sash that carries it, buckled round the blade. It is the
 * coat's: it stays when a paw draws the blade.
 */
export const cutlassLoop = (dir: RedesignView) => {
  const share = LOOP[dir];
  if (share === undefined) return "";
  const { long, there } = lying(dir),
    at = -long * share,
    round = `M-8 ${at + 1}Q1 ${at + 4} 9.4 ${at + 1}`;
  return group(
    line(round, INK, 11.6) +
      line(round, SKY.base, 8) +
      line(
        `M-7.6 ${at - 1.6}Q1 ${at + 1.2} 9 ${at - 1.6}`,
        SKY.light,
        1.6,
        0.9,
      ) +
      dot(0.8, at + 2.4, 3.6, 3.6, INK) +
      dot(0.8, at + 2.4, 2.4, 2.4, GOLD.mid) +
      dot(0.2, at + 1.8, 0.9, 0.9, GOLD.lit),
    there,
  );
};
