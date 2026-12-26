import {
  airLight,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * A Hội An lantern: old bamboo split thin and bent into upright ribs between
 * two turned wooden caps, silk stretched over them, and a silk tassel. (The
 * ribs of a Chinese or Japanese lantern lie in rings.)
 */
export type LanternShape = "garlic" | "round";
export interface SilkLantern {
  /** The end of what it hangs from. */
  from: Pt;
  /** The cord from there to the top cap. */
  cord: number;
  shape: LanternShape;
  size: number;
  silk: { lit: string; base: string; deep: string };
}
const WOOD = "#8a4a1e",
  INK = "#3d1708",
  GOLD = "#ffd257";
/** Half its width at even steps from the top cap to the bottom one. */
const PROFILE: Record<LanternShape, readonly number[]> = {
  garlic: [2.6, 3.4, 6.2, 9.6, 11, 9.6, 5],
  round: [4.4, 8.4, 10.6, 11.2, 10.6, 8.4, 4.4],
};
const TALL = 20;
/** Where the ribs stand round it, as seen: 0 the middle, 1 its edge. */
const RIBS = [-0.72, -0.27, 0.27, 0.72];

export function silkLantern(
  k: Kit,
  name: string,
  { from, cord, shape, size, silk }: SilkLantern,
) {
  const half = PROFILE[shape],
    y = (i: number) => 3 + (TALL * i) / (half.length - 1);
  const rib = (u: number) =>
    smooth(
      half.map((w, i): Pt => [w * u, y(i)]),
      false,
    );
  const body = `${rib(-1)}${smooth(
    half.map((w, i): Pt => [w, y(i)]).reverse(),
    false,
  ).replace("M", "L")}Z`;
  const cap = (at: number, wide: number) =>
    path(
      `M${-wide} ${at}Q0 ${at + 1.4} ${wide} ${at}L${wide - 0.8} ${at + 3}Q0 ${at + 4.2} ${0.8 - wide} ${at + 3}Z`,
      WOOD,
      ' stroke-width="1.3"',
    ) +
    line(
      `M${1.2 - wide} ${at + 1.4}Q0 ${at + 2.6} ${wide - 1.2} ${at + 1.4}`,
      GOLD,
      0.9,
    );
  const foot = 3 + TALL;
  const art =
    airLight(
      0,
      13,
      19,
      k.radial(
        `${name}air`,
        [0, 13, 19],
        [
          [0.4, "#ffcf6a", 0.5],
          [1, "#ffb84a", 0],
        ],
      ),
    ) +
    line(`M0 ${-cord}V1`, INK, 1.3) +
    lit(
      k.form(
        body,
        k.radial(
          name,
          [0, shape === "garlic" ? 16 : 13, 12.5],
          [
            [0, "#fff6c4"],
            [0.3, silk.lit],
            [0.72, silk.base],
            [1, silk.deep],
          ],
        ),
        RIBS.map((u) => line(rib(u), silk.deep, 1.1, 0.85)).join("") +
          flat(
            `M${-half[2] * 0.6} ${y(2)}Q${-half[3] * 0.86} ${y(3)} ${-half[4] * 0.6} ${y(4)}Q${-half[3] * 0.62} ${y(3)} ${-half[2] * 0.6} ${y(2)}Z`,
            "#ffffff",
            0.6,
          ),
        { extra: "" },
      ),
      "#ffc45a",
    ) +
    cap(0.4, half[0] + 1.2) +
    cap(foot - 1.4, half[half.length - 1] + 1) +
    // The tassel: a knot, and its cut strands.
    path(
      `M-1.8 ${foot + 3.4}h3.6l1.5 9q-3.3 1.5 -6.6 0Z`,
      silk.base,
      ' stroke-width="1.2"',
    ) +
    line(`M-.8 ${foot + 6}l-.5 6M.9 ${foot + 6}l.4 6`, silk.deep, 0.8, 0.8) +
    line(`M-1.8 ${foot + 4}h3.6`, GOLD, 1.5);
  return group(
    art,
    `translate(${from[0]} ${+(from[1] + cord * size).toFixed(1)}) scale(${size})`,
  );
}
