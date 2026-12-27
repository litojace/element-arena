import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#33301e";
/** One cloud of leaves, clipped flat below, its middle at (0, 0). */
const cloud = (k: Kit, name: string, wide: number) =>
  k.form(
    `M${-wide} 3Q${-wide * 1.12} -4 ${-wide * 0.66} -5.4Q${-wide * 0.5} -10.6 ${-wide * 0.06} -9.4Q${wide * 0.44} -11 ${wide * 0.62} -5.6Q${wide * 1.12} -4.4 ${wide} 3Q0 7.4 ${-wide} 3Z`,
    k.linear(
      name,
      [-wide * 0.4, -10, wide * 0.4, 6],
      [
        [0, "#b8dc7c"],
        [0.5, "#6fa544"],
        [1, "#3f6e2c"],
      ],
    ),
    line(
      `M${-wide * 0.5} -3q2.4 -2.6 4.8 0M${wide * 0.1} -5.4q2.4 -2.6 4.8 0M${wide * 0.3} .4q2.4 -2.6 4.8 0M${-wide * 0.2} 1.2q2.4 -2.6 4.8 0`,
      "#dff0a8",
      1.2,
      0.85,
    ),
  );
const blossom = (x: number, y: number, size: number, color: string) =>
  group(
    [0, 72, 144, 216, 288]
      .map((a) => group(dot(0, -3, 2.9, 3.3, INK), `rotate(${a})`))
      .join("") +
      [0, 72, 144, 216, 288]
        .map((a) => group(dot(0, -3, 1.9, 2.4, color), `rotate(${a})`))
        .join("") +
      dot(0, 0, 1.5, 1.5, "#ffe08a"),
    `translate(${x} ${y}) scale(${size})`,
  );
/** A neat flowering bonsai in a shallow glazed pot, standing on (0, 0). */
export const bonsai = (k: Kit) => {
  const trunk = "M-3 -9Q-9 -17 -1 -22Q7 -27 1 -36",
    limbs = `${trunk}M-4 -18Q-11 -21 -15 -23M3 -25Q10 -26 14 -29`;
  return (
    line(limbs, INK, 7.6) +
    line(trunk, "#8a5e3c", 4.8) +
    line("M-4 -18Q-11 -21 -15 -23M3 -25Q10 -26 14 -29", "#8a5e3c", 3.6) +
    line("M-4 -11Q-9 -17 -2 -21.4", "#c79a6e", 1.4, 0.9) +
    group(cloud(k, "cloudl", 12), "translate(-17 -25)") +
    group(cloud(k, "cloudr", 11), "translate(17 -31)") +
    group(cloud(k, "cloudt", 13), "translate(0 -41)") +
    blossom(-22, -25, 0.72, "#ffc6dc") +
    blossom(22, -30, 0.72, "#ffc6dc") +
    softGlow(k, "blossom", "#ffd0e4", [3, -44, 18], 1) +
    blossom(3, -44, 1.24, "#ffeaf3") +
    // Moss over the earth, then the pot on its two feet.
    dot(0, -9.6, 17, 4, INK) +
    dot(0, -10, 15.4, 2.8, "#7fae4e") +
    path(
      "M-14 0H-7V3H-14ZM7 0H14V3H7Z",
      "#24506a",
      ` stroke="${INK}" stroke-width="1.6"`,
    ) +
    k.form(
      "M-21 -9.6H21L17.4 .6Q0 3 -17.4 .6Z",
      k.linear(
        "pot",
        [-20, -8, 20, 0],
        [
          [0, "#9fd0e0"],
          [0.4, "#4a8cab"],
          [1, "#24506a"],
        ],
      ),
      flat("M-21 -9.6H21L20 -6.8H-20Z", "#d5f0f6", 0.7),
    )
  );
};
