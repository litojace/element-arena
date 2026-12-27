import { group, line, smooth } from "../../../../champion-redesign/kit";
import { drape, type Drape } from "../../drape";
import type { Kit } from "../../types";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { bunko } from "../obi";
import { BLUE, INK, SHADE, VERMILION, WHITE } from "./cloth";

/**
 * The bathing robe of a hot-spring inn: thin cotton in blue stripes, short
 * enough to walk in, tied with a soft narrow sash. Cut for a loaf of a body.
 */
export const CUT: Record<Side, string> = {
  front:
    "M72 111L128 111Q140 122 146.4 138Q150.6 152 152.4 162Q126 169 100 169Q74 169 47.6 162Q49.4 152 53.6 138Q60 122 72 111Z",
  side: "M84 111H121Q140 122 148.6 136Q153.6 150 155.8 162Q133 168.8 110 168.8Q86 168.8 62 162Q62.4 152 64.6 142Q71 123 84 111Z",
};
export const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.6, 146.4, 6],
    [162, 47.6, 152.4, 7],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 149.4, 6],
    [162, 62, 155.8, 6.8],
  ]),
};
/** Stripes in pairs, one broad and one fine. */
const BROAD = [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84];
const stripes = (on: Drape) => {
  const at = (shift: number) =>
    BROAD.map((u) => smooth(on.down(u + shift, 108, 168), false)).join("");
  return line(at(0), BLUE, 2.4, 0.9) + line(at(0.09), BLUE, 0.9, 0.75);
};
export const yukata = kimono({
  cloth: WHITE,
  cut: CUT,
  on: ROUND,
  waist: 150,
  foot: 164,
  lining: "#dfe7ee",
  neck: "#d6f0e4",
  ink: INK,
  shade: SHADE,
  collar: {
    cloth: WHITE,
    worked: (lineAt) => line(lineAt(0.5), BLUE, 1.6),
  },
  obi: {
    cloth: VERMILION,
    ink: INK,
    from: 141,
    to: 150,
    woven: (on) =>
      line(on.level(143.6) + on.level(147.4), VERMILION.light, 1, 0.85),
  },
  dyed: (_, on) => stripes(on),
});
/** Its bow, soft and small in the small of the back. */
export const bow = (dir: "left" | "up") => (k: Kit) =>
  group(
    bunko(k, {
      cloth: VERMILION,
      lining: VERMILION.light,
      at: [0, 0],
      wide: dir === "left" ? 0.5 : 0.8,
    }),
    dir === "left"
      ? "translate(149 143) scale(.62)"
      : "translate(100 146.6) scale(.74)",
  );
