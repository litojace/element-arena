import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, sideOf } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { braid, buttonOn, GOLD } from "../kit/gold";
import { INK, NAVY, SKY, WHITE } from "./cloth";

/** Cut away above the knee, over white breeches. */
const COATEE = cutTo({ hem: 154, wide: [32.6, 32], sag: 5 });
/** Two tails down behind it, lined in sky silk. */
const TAILS: Record<RedesignView, readonly string[]> = {
  down: [
    "M68 140Q64 156 61 170L74 172L80 146Z",
    "M132 140Q136 156 139 170L126 172L120 146Z",
  ],
  left: ["M108 140Q134 140 134 148Q142 160 145 172L118 173.6Q112 158 108 140Z"],
  // Whole behind: they close over its own tail in a deep pleat.
  up: ["M68 142Q63 158 62 171Q100 177.4 138 171Q137 158 132 142Z"],
};
/** Seen in front they are the lining's side, past the legs. */
export const tails = (k: Kit, dir: RedesignView) =>
  TAILS[dir]
    .map((d, i) =>
      k.form(
        d,
        clothFill(
          k,
          `tail${i}`,
          dir === "down" ? SKY : NAVY,
          [60, 146, 140, 170],
        ),
        (dir === "down"
          ? ""
          : fold(
              k,
              `tl${i}`,
              dir === "left"
                ? [
                    [124, 146],
                    [128, 158],
                    [131, 174],
                  ]
                : i
                  ? [
                      [118, 146],
                      [121, 160],
                      [122, 176],
                    ]
                  : [
                      [82, 146],
                      [79, 160],
                      [78, 176],
                    ],
              7,
              NAVY,
              { depth: 0.6 },
            )) +
          (dir === "up"
            ? line("M100 150V172", INK, 2) +
              line(
                "M97 160Q95.6 166 95 173M103 160Q104.4 166 105 173",
                NAVY.deep,
                3,
                0.8,
              )
            : "") +
          braid(d, 3.4),
      ),
    )
    .join("");
/** Two rows of buttons that draw in to the waist, braid between each pair. */
const rows = (on: Drape, c: number) =>
  [120, 128.6, 137.2, 145.8]
    .map((v, i) => {
      const u = 0.42 - i * 0.03,
        a = Math.max(-0.96, c - u),
        b = c + u;
      return (
        braid(on.level(v, a, b), 1.7) +
        buttonOn(on, INK, a, v, 2.1) +
        buttonOn(on, INK, b, v, 2.1)
      );
    })
    .join("");
/** The sash of its rank, over one shoulder to the other hip. */
const SASH: Record<RedesignView, string> = {
  down: "M121 108Q110 130 68 150",
  left: "M110 108Q104 128 72 148",
  up: "M84 107Q108 122 134 152",
};
const star = (k: Kit) =>
  path(
    "M0 -9L2.4 -3.2L8.6 -2.8L3.9 1.2L5.3 7.3L0 4L-5.3 7.3L-3.9 1.2L-8.6 -2.8L-2.4 -3.2Z",
    k.linear(
      "star",
      [-6, -8, 6, 8],
      [
        [0, GOLD.lit],
        [0.5, GOLD.mid],
        [1, GOLD.deep],
      ],
    ),
    ' stroke-width="1.8"',
  ) +
  dot(0, 0, 2.5, 2.5, SKY.deep) +
  dot(-0.4, -0.5, 1.4, 1.3, SKY.light);
const sash = (k: Kit, dir: RedesignView) => {
  const d = SASH[dir];
  return (
    line(d, INK, 13.4) +
    line(d, SKY.base, 9.6) +
    group(line(d, SKY.light, 2, 0.85), "translate(-1.4 -2.4)") +
    group(line(d, SKY.deep, 1.8, 0.7), "translate(1.6 2.8)") +
    (dir === "up"
      ? ""
      : group(
          star(k),
          dir === "left"
            ? "translate(97 128) scale(.96)"
            : "translate(97.4 131)",
        ))
  );
};
export const tailcoat = (k: Kit, dir: RedesignView) => {
  const on = COATEE.on[sideOf(dir)],
    c = FRONT[dir];
  return (
    seat(k, dir, WHITE) +
    (dir === "up" ? tails(k, dir) : "") +
    garment(k, dir, {
      cut: COATEE,
      cloth: NAVY,
      ink: INK,
      folds: [
        [-0.8, 134, 5],
        [0.8, 134, 5],
      ],
      sewnOn: () =>
        (dir === "up"
          ? braid(smooth(on.down(-0.34, 116, 152), false), 1.7) +
            braid(smooth(on.down(0.34, 116, 152), false), 1.7) +
            buttonOn(on, INK, -0.18, 143, 2.6) +
            buttonOn(on, INK, 0.18, 143, 2.6)
          : rows(on, c)) + braid(on.level(152.2), 3),
    }) +
    k.cut(sash(k, dir), COATEE.shape[sideOf(dir)]) +
    standCollar(k, dir, {
      cloth: NAVY,
      lining: WHITE.base,
      edge: GOLD.mid,
      tall: 12,
      gap: 5,
    }) +
    (dir === "up" ? epaulettes(k, dir) : "")
  );
};
/** Gold on both shoulders, cords hanging from it. */
const epaulette = (k: Kit, name: string) => {
  const cords = [-9.6, -6.4, -3.2, 0, 3.2, 6.4, 9.6]
    .map((x): string => `M${x} 2V${(9.6 - Math.abs(x) * 0.2).toFixed(1)}`)
    .join("");
  return (
    line(cords, INK, 5) +
    line(cords, GOLD.mid, 2.7) +
    line(cords, GOLD.lit, 0.9, 0.9) +
    k.form(
      "M-12.4 2.6Q-13.4 -5 0 -5.8Q13.4 -5 12.4 2.6Q0 6.4 -12.4 2.6Z",
      k.linear(
        name,
        [0, -6, 0, 5],
        [
          [0, GOLD.lit],
          [0.5, GOLD.mid],
          [1, GOLD.deep],
        ],
      ),
      line("M-9 .6Q0 3.4 9 .6", GOLD.lit, 1.2),
    )
  );
};
const SHOULDERS: Record<RedesignView, readonly (readonly [...Pt, number])[]> = {
  down: [
    [73, 117, -28],
    [127, 117, 28],
  ],
  left: [[106, 117.4, 6]],
  up: [
    [73, 118, -28],
    [127, 118, 28],
  ],
};
export const epaulettes = (k: Kit, dir: RedesignView) =>
  SHOULDERS[dir]
    .map(([x, y, turn], i) =>
      group(epaulette(k, `ep${i}`), `translate(${x} ${y}) rotate(${turn})`),
    )
    .join("");
