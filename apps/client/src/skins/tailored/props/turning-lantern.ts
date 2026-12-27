import {
  airLight,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * Đèn kéo quân, the lantern whose army marches: six paper panes in a red
 * frame round a candle. Its hot air turns a paper fan under the open roof,
 * and riders cut from paper go round with it, their shadows on the panes.
 */
export interface TurningLantern {
  /** The end of what it hangs from. */
  from: Pt;
  size: number;
  /** Painted for a fight (TailorView): one bold rider, no paper trim. */
  small: boolean;
}
const RED = "#d8262b",
  RED_DEEP = "#8c1220",
  GOLD = "#ffcf4d",
  INK = "#3a0f10",
  SHADOW = "#5a2412";
/** The middle pane faces the viewer; the two beside it turn away. */
const PANE = 9,
  EDGE = 16,
  TOP = 13,
  FOOT = 37;

/** A soldier with a lance on a galloping horse, facing left, 14 wide. */
const RIDER =
  "M-7 -1.4Q-6.4 -4.4 -3.6 -4.6L-2 -3Q1 -2.4 3.4 -3Q5.6 -3.4 7 -1Q5.4 -1.8 4.6 -1L5.6 2.4L7 5L5.8 5.4L3.6 2.4L2 .8Q-.6 1.4 -2 .8L-4 2.8L-6.8 3.2L-6.9 2L-4.8 1.6L-3.6 -.8L-4.6 -2Q-5.8 -.8 -7 -1.4Z" +
  "M-1 -3L-1.2 -6.6Q-1 -8.4 .4 -8.2Q1.8 -8 1.8 -6.2L2 -3Z" +
  "M-1.1 -10.2a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z";
const LANCE = "M-7 -10.4L3.4 -4.6";
const rider = (x: number, y: number, squeeze: number, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${squeeze * size} ${size})">${flat(RIDER, SHADOW, 0.88)}${line(LANCE, SHADOW, 0.9, 0.88)}</g>`;

/** Its paper trim: a row of cut points under the eave. */
const trim = () => {
  const step = 4;
  const teeth = Array.from(
    { length: (EDGE * 2) / step },
    (_, i) =>
      `L${-EDGE + step * (i + 0.5)} ${TOP + 5.2}L${-EDGE + step * (i + 1)} ${TOP + 1}`,
  ).join("");
  return path(
    `M${-EDGE} ${TOP + 1}${teeth}V${TOP - 1}H${-EDGE}Z`,
    GOLD,
    ' stroke-width=".9"',
  );
};
const tassel = (x: number, y: number, long: number) =>
  line(`M${x} ${y}v3`, INK, 1.2) +
  path(
    `M${x - 1.6} ${y + 3}h3.2l1 ${long}q-2.6 1.2 -5.2 0Z`,
    RED,
    ' stroke-width="1.1"',
  ) +
  line(`M${x - 1.6} ${y + 3.4}h3.2`, GOLD, 1.3);

export function turningLantern(
  k: Kit,
  name: string,
  { from, size, small }: TurningLantern,
) {
  const paper = k.radial(
    `${name}paper`,
    [0, 27, 17],
    [
      [0, "#fffdf0"],
      [0.45, "#ffe9a0"],
      [1, "#ffb648"],
    ],
  );
  const pane = (a: number, b: number) =>
    flat(`M${a} ${TOP}H${b}V${FOOT}H${a}Z`, paper);
  const posts = [-EDGE, -PANE, PANE, EDGE];
  const art =
    airLight(
      0,
      25,
      30,
      k.radial(
        `${name}air`,
        [0, 25, 30],
        [
          [0.4, "#ffc95a", 0.6],
          [1, "#ffb03a", 0],
        ],
      ),
    ) +
    line("M0 -1V5", INK, 1.8) +
    tassel(-EDGE - 1, FOOT + 1, 8) +
    tassel(EDGE + 1, FOOT + 1, 8) +
    lit(
      path(`M${-EDGE} ${TOP}H${EDGE}V${FOOT}H${-EDGE}Z`, "#ffd27a") +
        pane(-EDGE, -PANE) +
        pane(-PANE, PANE) +
        pane(PANE, EDGE),
      "#ffc45a",
    ) +
    // The panes that turn away take a little shade.
    flat(
      `M${-EDGE} ${TOP}H${-PANE}V${FOOT}H${-EDGE}ZM${PANE} ${TOP}H${EDGE}V${FOOT}H${PANE}Z`,
      "#b2541c",
      0.22,
    ) +
    (small
      ? rider(0, 31, 1, 1.12)
      : rider(0, 31.4, 1, 1) +
        rider(-12.6, 31.4, 0.4, 0.94) +
        rider(12.6, 31.4, 0.4, 0.94)) +
    (small ? "" : trim()) +
    line(posts.map((x) => `M${x} ${TOP}V${FOOT}`).join(""), INK, 3) +
    line(posts.map((x) => `M${x} ${TOP}V${FOOT}`).join(""), RED, 1.6) +
    // The foot: a molded board on two short legs.
    path(
      `M${-EDGE - 2.4} ${FOOT - 1}H${EDGE + 2.4}L${EDGE + 0.6} ${FOOT + 4}H${-EDGE - 0.6}Z`,
      k.linear(
        `${name}foot`,
        [0, FOOT - 1, 0, FOOT + 4],
        [
          [0, "#f2554a"],
          [1, RED_DEEP],
        ],
      ),
      ' stroke-width="1.6"',
    ) +
    line(`M${-EDGE} ${FOOT + 1.2}H${EDGE}`, GOLD, 1) +
    // The roof: six slopes to an open collar, its corners swept up.
    path(
      `M-6 5H6Q10 9.6 ${EDGE + 6} 9.4Q${EDGE + 3.6} 14.4 ${EDGE} ${TOP + 1.4}Q0 ${TOP + 3} ${-EDGE} ${TOP + 1.4}Q${-EDGE - 3.6} 14.4 ${-EDGE - 6} 9.4Q-10 9.6 -6 5Z`,
      k.linear(
        `${name}roof`,
        [-8, 4, 6, 17],
        [
          [0, "#ff7a5c"],
          [0.45, RED],
          [1, RED_DEEP],
        ],
      ),
      ' stroke-width="1.7"',
    ) +
    line(
      `M-3.4 6Q-6 11 ${-PANE} ${TOP + 1.4}M3.4 6Q6 11 ${PANE} ${TOP + 1.4}`,
      RED_DEEP,
      1.2,
      0.8,
    ) +
    line(
      `M${-EDGE - 3} 11.4Q${-EDGE} 13.4 ${-EDGE + 3} 13.4Q0 15 ${EDGE - 3} 13.4Q${EDGE} 13.4 ${EDGE + 3} 11.4`,
      GOLD,
      1.4,
    ) +
    path("M-5.4 3H5.4V6.2Q0 7.6 -5.4 6.2Z", GOLD, ' stroke-width="1.5"');
  return group(art, `translate(${from.join(" ")}) scale(${size})`);
}
