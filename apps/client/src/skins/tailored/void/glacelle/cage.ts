import {
  dot,
  flat,
  group,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import { livingLight } from "../../glow";
import { drape } from "../../../drape";
import type { Kit, Piece, TailorView } from "../../types";
import { blackIce, icicles, INK, IRON } from "./ice";

/**
 * The armor of one that has no legs: a breastplate with a cage in it, lames
 * that close below like a lily's petals, and the point of a spear. In the cage
 * its heart still burns; it is the only thing that keeps the ice in.
 */
const BREAST =
    "M75 113Q100 122 125 113Q135 125 132 141Q122 153 100 154Q78 153 68 141Q65 125 75 113Z",
  LAMES = [
    "M69 139Q100 158 131 139L127 154Q100 170 73 154Z",
    "M74.6 151Q100 167 125.4 151L117.6 164.6Q100 177 82.4 164.6Z",
  ],
  POINT = "M83 161Q100 174 117 161L102 190Q100 192.6 98 190Z";
const HEART =
  "M0 13Q-11.6 5.4 -9.6 -2.4Q-6.4 -8.6 0 -3Q6.4 -8.6 9.6 -2.4Q11.6 5.4 0 13Z";
const cage = (k: Kit, stage: number) =>
  dot(0, 0, 16.4, 16.4, IRON.deep) +
  dot(0, 0, 14, 14, "#0f2c46") +
  livingLight(
    group(
      dot(0, 1, 13, 12.6, IRON.rune, 0.34) +
        line(HEART, INK, 3) +
        flat(
          HEART,
          k.radial(
            "heart",
            [-2, -1, 14],
            [
              [0, IRON.hot],
              [0.45, IRON.rune],
              [1, "#2f8fd0"],
            ],
          ),
        ),
      `scale(${0.88 + stage * 0.03})`,
    ),
    IRON.rune,
  ) +
  ["M-7 -13Q-12.6 0 -7 13", "M0 -15V15", "M7 -13Q12.6 0 7 13"]
    .map((d) => line(d, IRON.deep, 2.8) + line(d, IRON.light, 1.2))
    .join("") +
  line("M-15 0A15 15 0 1 1 15 0A15 15 0 1 1 -15 0Z", IRON.deep, 6) +
  line("M-15 0A15 15 0 1 1 15 0A15 15 0 1 1 -15 0Z", IRON.light, 3.2) +
  line("M-14.6 -4A15 15 0 0 1 3 -14.8", IRON.edge, 1.5, 0.9) +
  rivets(
    IRON,
    [
      [-15, 0],
      [15, 0],
      [0, -15],
      [0, 15],
    ],
    1.6,
  );
export const armor =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const suit =
      // (Folded away on one who sits, or it stuck into the ground.)
      drape(
        blackIce(
          k,
          "point",
          POINT,
          [88, 162, 112, 186],
          line("M100 168V188", IRON.rune, 1.6, 0.9) +
            line("M92 166L98 182", "#ffffff", 1.6, 0.8),
        ),
      ) +
      [...LAMES]
        .map((d, i) => ({ d, i }))
        .reverse()
        .map(({ d, i }) =>
          plate(k, `lame${i}`, d, IRON, {
            span: [74, 140 + i * 12, 126, 162 + i * 10],
            rim: 1.3,
          }),
        )
        .join("") +
      plate(k, "breast", BREAST, IRON, {
        span: [74, 116, 126, 150],
        rim: 1.4,
        inner: nicks(IRON, "M118 146l5 -2M77 128l3 3"),
      });
    if (dir === "up")
      return (
        suit +
        line("M100 116V154", IRON.deep, 3) +
        rune(
          IRON,
          "M100 126V148M91 129Q95 136 93 145M109 129Q105 136 107 145",
          1.7,
        ) +
        rivets(IRON, [
          [77, 138],
          [123, 138],
        ])
      );
    const set = (art: string) =>
      dir === "left" ? group(art, "translate(6 0) scale(.94 1)") : art;
    return set(
      suit +
        group(
          cage(k, stage),
          dir === "left"
            ? "translate(90 137) scale(.78 .94)"
            : "translate(100 136.6)",
        ) +
        icicles(
          k,
          "ai",
          dir === "left"
            ? [[118, 158, 9]]
            : [
                [80, 158, 8],
                [120, 158, 9],
              ],
        ),
    );
  };

/** A fin in plate: three blades that spread and close like a gauntlet's. */
const BLADES = [
  "M126 121Q141 106 158 104L177 107Q166 116 150 123L128 132Z",
  "M127 130Q146 120 162 121L180 127Q166 133 148 137L128 141Z",
  "M126 139Q143 136 154 140L168 150Q152 153 140 150L126 147Z",
];
export const finBlades: Piece = (k) =>
  [2, 1, 0]
    .map((i) =>
      plate(k, `fb${i}`, BLADES[i], IRON, {
        span: [128, 108 + i * 14, 176, 126 + i * 13],
        rim: 1.3,
      }),
    )
    .join("") +
  rune(IRON, "M140 119Q152 112 164 109M142 132Q156 127 167 127", 1.3) +
  line(
    "M146 107.6Q152 105 158 104.6L174 107M156 121.4L176 126.6",
    "#eefbff",
    1.6,
    0.9,
  ) +
  plate(
    k,
    "cop",
    "M125 118Q134 111 143 117Q148 131 142 146Q134 152 125.6 146Q121 131 125 118Z",
    IRON,
    { span: [124, 114, 146, 148], rim: 1.4 },
  ) +
  rivets(
    IRON,
    [
      [133, 121],
      [133, 142],
    ],
    1.5,
  );

/** Ice broken through the plate on its shoulders, from Stage II. */
const SHARDS = [
  { d: "M117 122L121 101L129 119Z", span: [118, 103, 128, 120] },
  { d: "M126 121L137 95L139 121Z", span: [127, 98, 139, 120] },
  { d: "M135 124L152 107L146 129Z", span: [136, 108, 150, 128] },
] as const;
const shards = (k: Kit, name: string, stage: number) =>
  SHARDS.map(({ d, span }, i) =>
    group(
      blackIce(
        k,
        `${name}${i}`,
        d,
        span,
        line(
          `M${span[0] + 4} ${span[3]}L${span[2] - 4} ${span[1] + 8}`,
          IRON.rune,
          1.2,
          0.8,
        ),
      ),
      stage < 3 ? "" : "translate(126 122) scale(1.24) translate(-126 -122)",
    ),
  ).join("");
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    stage < 2
      ? ""
      : dir === "left"
        ? group(
            shards(k, "sn", stage),
            "translate(134 131) rotate(84) scale(.8) translate(-128 -122)",
          )
        : shards(k, "sr", stage) + mirrored(shards(k, "sl", stage));
