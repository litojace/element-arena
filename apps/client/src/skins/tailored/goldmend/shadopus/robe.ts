import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { goldLine, goldRod, goldwork, tile } from "../../vestment/porcelain";
import { INK, PAPER, WARE, WASH, WET } from "./ware";

/** A writer's robe, crossed in front, that has trailed through the ink. */
const ROBE = {
  round:
    "M84 110Q78 114 74.6 122Q71 133 71 143Q69 153 64 162Q82 169 100 169Q118 169 136 162Q131 153 129 143Q129 133 125.4 122Q122 114 116 110Z",
  left: "M87 110Q81 114 77 122Q73.4 133 73.6 143Q72 153 67 162Q84 169 101 169Q119 169 135.6 162Q131 153 128.4 143Q128 132 122 121Q118 113 112 110Z",
};
/** How far up the ink has climbed, twice: wet, and where it is drying. */
const SOAKED = {
  round: [
    "M56 158Q66 149 74 155Q82 162 90 154Q98 147 107 155Q115 162 123 154Q132 148 144 157V174H56Z",
    "M56 163Q68 155 77 161Q86 167 94 160Q102 154 110 161Q118 167 126 160Q134 156 144 162V174H56Z",
  ],
  left: [
    "M58 158Q68 149 76 155Q84 162 92 154Q100 147 109 155Q117 162 125 154Q133 148 146 157V174H58Z",
    "M58 163Q70 155 79 161Q88 167 96 160Q104 154 112 161Q120 167 128 160Q136 156 146 162V174H58Z",
  ],
} as const;
const COLLAR = {
  down: { under: "M77 116L102 139", over: "M123 116L84 147" },
  left: { under: "M75 118L84 132", over: "M108 114L77 147" },
};
const lapel = (d: string) =>
  line(d, INK, 11) + line(d, WET.base, 8) + goldLine(d, 1.2);
const SASH = {
  round: "M70.6 142Q100 150 129.4 142L130.6 151Q100 159 69.4 151Z",
  left: "M73 142Q101 150 128.6 142L130 151Q101 159 72 151Z",
};
/** Its seal, hung from the sash: it signs everything, the rug too. */
const seal = (k: Kit) =>
  goldRod("M0 0V5", INK, 2.4) +
  tile(k, "seal", "M-6 5H6L7 18H-7Z", WARE, {
    span: [-6, 5, 6, 18],
    rim: 1.1,
    inner: flat("M-9 13H9V20H-9Z", WARE.glaze),
  }) +
  dot(0, 9.6, 2, 2, WARE.light);
/** One wave in a ring, on its back. */
const wave = () =>
  dot(0, 0, 15, 15, INK) +
  dot(0, 0, 13, 13, PAPER.light) +
  flat(
    "M-13 3Q-8 -9 2 -9Q9 -8 8 -2Q5 -5 1.6 -3Q-1 0 2 4Q6 7 12.4 4Q9 13 0 13Q-10 12 -13 3Z",
    WASH[0],
  ) +
  line("M-9 5Q-5 -4 1 -5.4", WASH[2], 1.4) +
  `<circle r="14" fill="none" stroke="#e8b43c" stroke-width="1.8"/>`;
export const robe =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round",
      [damp, wet] = SOAKED[cut];
    return (
      k.form(
        ROBE[cut],
        clothFill(k, "robe", PAPER, [72, 122, 130, 158]),
        [80, 91, 109, 120]
          .map((x, i) =>
            fold(
              k,
              `rf${i}`,
              [
                [x, 148],
                [x + (x - 100) * 0.12, 158],
                [x + (x - 100) * 0.3, 172],
              ],
              6,
              PAPER,
              { depth: 0.7 },
            ),
          )
          .join("") +
          flat(damp, WASH[2], 0.9) +
          flat(wet, WASH[0]) +
          line(wet, WASH[1], 1.6) +
          headShade(k, PAPER) +
          (dir === "up"
            ? ""
            : lapel(COLLAR[dir].under) + lapel(COLLAR[dir].over)),
      ) +
      // From Stage II its work, rolled up, lies over it.
      (dir === "up" && stage < 2
        ? group(wave(), "translate(100 128) scale(.9)")
        : "") +
      k.form(
        SASH[cut],
        clothFill(k, "sash", WET, [72, 142, 130, 156]),
        goldLine(
          cut === "left"
            ? "M71 147Q101 155 131 147"
            : "M69 147Q100 155 131 147",
          1.6,
        ),
      ) +
      (dir === "up"
        ? ""
        : group(
            seal(k),
            dir === "left"
              ? "translate(86 150) scale(.86)"
              : "translate(112 151)",
          ) +
          goldwork(
            k,
            "knot",
            dir === "left"
              ? "M81 146Q86 142 91 147Q90 154 86 154Q82 153 81 146Z"
              : "M106 147Q112 142 118 147Q117 155 112 155Q107 155 106 147Z",
            [104, 144, 120, 156],
          ))
    );
  };

/** The band the collar stands up from, bound in gold. */
const NECK = {
  down: "M74 111Q100 122 126 111L128 118Q100 131 72 118Z",
  left: "M77 117Q98 127 122 115L124 122Q100 135 75 124Z",
  up: "M74 110Q100 118 126 110L128 117Q100 126 72 117Z",
};
export const neckband =
  ({ dir }: TailorView): Piece =>
  (k) =>
    k.form(
      NECK[dir],
      clothFill(k, "collar", PAPER, [78, 112, 122, 126]),
      goldLine(NECK[dir], 2.6),
    );
