import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";
import { crystal, type CrystalTones } from "../props/crystal";

const INK = "#2a1f3a";
const AMETHYST: CrystalTones = {
  glint: "#ffffff",
  lit: "#ecc8ff",
  base: "#b45cf2",
  deep: "#7327c4",
  ink: "#3b1266",
};
type Stone = readonly [
  x: number,
  y: number,
  tall: number,
  wide: number,
  lean: number,
];
/** Where the rock is broken open, and the crystals grown in from its rim. */
interface Opening {
  edge: string;
  middle: readonly [x: number, y: number, r: number];
  stones: readonly Stone[];
}
const BEHIND: Opening = {
  edge: "M104 96L111 106L124 104L128 116L138 125L132 139L133 151L118 155L107 163L94 157L77 158L72 145L62 135L70 122L69 111L83 110L92 99Z",
  middle: [100, 134, 40],
  stones: [
    [86, 108, 13, 8, 164],
    [119, 106, 17, 9, 200],
    [134, 128, 15, 8, 266],
    [66, 133, 14, 8, 84],
    [126, 152, 24, 11, -34],
    [77, 156, 27, 12, 26],
    [115, 160, 32, 13, -10],
    [95, 162, 39, 15, 5],
    [106, 163, 19, 10, 2],
    [84, 161, 15, 9, 18],
  ],
};
const ASIDE: Opening = {
  edge: "M143 106L150 113L159 112L163 124L168 134L162 144L160 154L149 153L140 158L133 149L136 138L131 126L139 118Z",
  middle: [149, 134, 25],
  stones: [
    [157, 114, 12, 7, 200],
    [135, 127, 10, 6, 96],
    [160, 150, 17, 8.4, -34],
    [137, 154, 18, 9, 24],
    [149, 156, 29, 11, -2],
    [143, 157, 13, 7, 8],
  ],
};
/** The shell's rock split open: a pale rim, a banded one, the hollow, the stones. */
const split = (k: Kit, { edge, middle: [x, y, r], stones }: Opening) =>
  path(edge, "#f3ebff", ` stroke="${INK}" stroke-width="2.2"`) +
  k.cut(
    line(edge, "#cdbbe6", 9.4) +
      line(edge, "#fbf6ff", 5.4) +
      line(edge, "#9c86c0", 1.4) +
      group(
        flat(
          edge,
          k.radial(
            "hollow",
            [x, y, r],
            [
              [0, "#8d3bdc"],
              [0.7, "#4a1788"],
              [1, "#2f0d5c"],
            ],
          ),
        ),
        `translate(${x} ${y}) scale(.84) translate(${-x} ${-y})`,
      ) +
      softGlow(k, "amethyst", "#f0a8ff", [x, y, r * 0.9], 0.85) +
      stones
        .map(([sx, sy, tall, wide, lean]) =>
          crystal(AMETHYST, [sx, sy], tall, wide, lean),
        )
        .join(""),
    edge,
  ) +
  `<path d="${edge}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
/** From the front only the tips past the shoulders show. */
const tips = () =>
  [
    [57, 124, 22, 10, -52],
    [53, 138, 19, 9, -74],
    [143, 124, 22, 10, 52],
    [147, 138, 19, 9, 74],
  ]
    .map(([x, y, tall, wide, lean]) =>
      crystal(AMETHYST, [x!, y!], tall!, wide!, lean),
    )
    .join("");
export const geode = (k: Kit, dir: RedesignView) =>
  dir === "down" ? tips() : split(k, dir === "up" ? BEHIND : ASIDE);
