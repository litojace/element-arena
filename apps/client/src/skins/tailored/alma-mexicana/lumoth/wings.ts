import {
  dot,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { AMBER, NIGHT, ORANGE, RUST, SPOT } from "../props/monarch";

/** Its own wings (plush/lumoth.ts) as a monarch's: black veins like leading, two rows of white spots in the margin. */
interface Wing {
  d: string;
  veins: string;
  spots: readonly Pt[];
}
const UPPER: Wing = {
    d: "M112 130Q126 84 156 64Q174 54 180 68Q184 89 175 107Q160 125 112 133Z",
    veins:
      "M114 129Q136 90 166 66M116 129Q144 104 176 78M116 131Q146 116 176 98M138 98Q150 98 158 108",
    spots: [
      [158, 67.6],
      [166, 63.4],
      [173.6, 66],
      [176.6, 74],
      [177.4, 83],
      [176, 92],
      [172.6, 101],
      [166, 109.4],
      [156, 116],
    ],
  },
  LOWER: Wing = {
    d: "M112 131Q144 116 169 126Q183 137 175 150Q169 158 162 160Q160 164 163 170Q152 171.6 145 164Q124 160 112 140Z",
    veins:
      "M115 133Q144 128 174 135M115 135Q144 138 170 149M115 137Q136 146 154 162",
    spots: [
      [166, 128.4],
      [173.4, 134.6],
      [175.4, 142.6],
      [171, 150.6],
      [163.6, 156],
      [157, 165.6],
      [148.6, 162.6],
    ],
  };
const wing = (k: Kit, name: string, { d, veins, spots }: Wing) =>
  k.form(
    d,
    k.linear(
      name,
      [114, 132, 176, 80],
      [
        [0, RUST],
        [0.35, ORANGE],
        [1, AMBER],
      ],
    ),
    line(veins, NIGHT, 3) +
      line(d, NIGHT, 14) +
      spots
        .map(([x, y], i) => dot(x, y, i % 2 ? 1.5 : 2, i % 2 ? 1.5 : 2, SPOT))
        .join(""),
    { kind: "lobe" },
  );
const pair = (k: Kit, side: string) =>
  wing(k, `${side}low`, LOWER) + wing(k, `${side}up`, UPPER);
/** Where the profile sees them: as its own are turned there. */
export const wings = (k: Kit, dir: RedesignView) =>
  dir === "left"
    ? group(wing(k, "nlow", LOWER), "translate(-5 1) rotate(-3 112 130)") +
      group(wing(k, "nup", UPPER), "translate(-4 2) rotate(17 112 130)")
    : pair(k, "r") + mirrored(pair(k, "l"));
