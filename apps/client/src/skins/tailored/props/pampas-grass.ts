import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * Pampas grass (susuki), which stands for the rice at a moon viewing: a thin
 * stalk that bows under one feathery plume.
 */
interface Colors {
  lit: string;
  base: string;
  deep: string;
  stalk: string;
}
/** A plume from its root at (0, 0) to its tip, bowing to the right. */
const PLUME =
    "M0 2Q-3.4 -3 -3.6 -9Q-5 -10.4 -4.4 -14Q-5.2 -16.4 -3.6 -20Q-4 -23 -1.6 -26.4Q-1 -30 2 -32.6Q3.8 -36.4 7.6 -38Q11 -40.8 15.4 -39.6Q20.6 -39 22.6 -33.4Q23.6 -30 22.4 -26.8Q20.6 -28.6 20 -30.6Q20.4 -26 18.6 -22.6Q16.6 -24 16.2 -26.4Q16.2 -21 13.8 -17.6Q12 -19 11.8 -21.4Q11.4 -16 8.8 -12.6Q7.4 -14 7.2 -16Q6.6 -10.6 4.4 -7.4Q3.2 -2 0 2Z",
  HAIRS =
    "M-0.6 -4Q-1.6 -18 5 -28Q9.6 -35 16 -36M-2 -13Q-1.6 -19 0.8 -24M2 -7Q2.6 -14 6.4 -20M6 -17Q8 -23 11.4 -26.6M10.4 -23.6Q13 -28.6 16.4 -31M15.4 -29.6Q18 -33 19.6 -34";
export const pampas = (
  k: Kit,
  name: string,
  {
    root,
    turn,
    size = 1,
    way = 1,
    stalk: long,
    ink,
    colors: { lit, base, deep, stalk },
  }: {
    /** Where the plume begins. */
    root: Pt;
    turn: number;
    size?: number;
    /** Which way it bows. */
    way?: 1 | -1;
    /** How far its stalk goes on below. */
    stalk: number;
    ink: string;
    colors: Colors;
  },
) =>
  group(
    line(`M0 0Q-1.4 ${long * 0.6} 1 ${long}`, ink, 4) +
      line(`M0 0Q-1.4 ${long * 0.6} 1 ${long}`, stalk, 2) +
      path(
        PLUME,
        k.linear(
          name,
          [-4, 0, 14, -34],
          [
            [0, base],
            [0.6, lit],
            [1, lit],
          ],
        ),
        ` stroke="${ink}" stroke-width="1.9"`,
      ) +
      line(HAIRS, deep, 1.1, 0.8),
    `translate(${root.join(" ")}) rotate(${turn}) scale(${size * way} ${size})`,
  );

/** The same as a dyer paints it on cloth: a stalk and its plume, no outline. */
export const paintedPampas = (
  [x, y]: Pt,
  tall: number,
  way: 1 | -1,
  { lit, base, stalk }: Colors,
) => {
  const at = (dx: number, dy: number) =>
    `${(x + dx * way).toFixed(1)} ${(y - dy).toFixed(1)}`;
  return (
    line(
      `M${at(0, 0)}Q${at(0, tall * 0.5)} ${at(1.6, tall * 0.62)}`,
      stalk,
      1.1,
    ) +
    flat(
      `M${at(1, tall * 0.5)}Q${at(-1.6, tall * 0.74)} ${at(3, tall * 0.92)}Q${at(5.4, tall * 1.02)} ${at(9, tall * 0.94)}Q${at(6.6, tall * 0.78)} ${at(4.6, tall * 0.64)}Q${at(3.4, tall * 0.54)} ${at(1, tall * 0.5)}Z`,
      base,
    ) +
    line(
      `M${at(1.8, tall * 0.58)}Q${at(1.8, tall * 0.8)} ${at(6.4, tall * 0.93)}`,
      lit,
      1.1,
    )
  );
};
