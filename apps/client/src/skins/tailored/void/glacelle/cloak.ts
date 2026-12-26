import {
  group,
  inTheAir,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Piece, TailoredLayer, TailorView } from "../../types";
import { blackIce, CLOAK, FUR, icicles, IRON } from "./ice";

/** The cloak, from Stage II: frozen stiff, its hem gone to icicles. */
const CUT = {
  round:
    "M74 118Q100 126 126 118Q146 134 155 160L146 158L141 168L131 161L124 173L114 164L106 176L99 165L90 175L84 163L74 172L68 160L58 167L54 157L45 160Q54 134 74 118Z",
  left: "M108 118Q124 115 131 122Q150 138 163 158L153 159L148 169L139 161L131 171L124 162L115 168Q116 140 108 118Z",
};
const RUNS = {
  round: [66, 84, 116, 134].map((x): readonly Pt[] => [
    [100 + (x - 100) * 0.6, 122],
    [100 + (x - 100) * 0.95, 144],
    [100 + (x - 100) * 1.2, 170],
  ]),
  left: [
    [
      [120, 122],
      [128, 142],
      [130, 168],
    ],
    [
      [127, 122],
      [142, 142],
      [150, 164],
    ],
  ] as readonly (readonly Pt[])[],
};
const TIPS: Record<"round" | "left", readonly [...Pt, number][]> = {
  round: [
    [141, 166, 10],
    [124, 171, 9],
    [106, 174, 10],
    [90, 173, 8],
    [74, 170, 10],
    [58, 165, 9],
  ],
  left: [
    [148, 167, 10],
    [131, 169, 9],
  ],
};
/** A ruff of white fur, stiff with frost, over the top of it. */
const RUFF = {
  round:
    "M62 118Q58 110 66 109Q69 103 76 107Q100 116 124 107Q131 103 134 109Q142 110 138 118Q144 126 136 129Q134 137 126 134Q121 142 113 137Q107 144 100 138.6Q93 144 87 137Q79 142 74 134Q66 137 64 129Q56 126 62 118Z",
  left: "M104 112Q112 106 120 109Q130 107 134 115Q143 119 139 127Q142 136 132 137Q126 143 119 137Q110 138 108 129Q100 122 104 112Z",
};
const tufts = (cut: "round" | "left") =>
  line(
    cut === "left"
      ? "M112 115Q118 118 117 124M123 114Q129 119 127 126M116 129Q121 132 120 136M130 124Q134 128 131 133"
      : "M72 114Q78 118 77 124M88 118Q92 124 89 130M112 118Q108 124 111 130M128 114Q122 118 123 124M100 121V130M76 129Q82 131 81 135M124 129Q118 131 119 135",
    FUR.deep,
    1.7,
    0.6,
  );
export const cloak =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round",
      ruff = k.form(
        RUFF[cut],
        clothFill(k, "ruff", FUR, [66, 108, 134, 138]),
        tufts(cut),
        { kind: "lobe" },
      );
    return group(
      icicles(k, "tip", TIPS[cut]) +
        k.form(
          CUT[cut],
          clothFill(k, "cloak", CLOAK, [60, 124, 146, 164]),
          RUNS[cut]
            .map((run, i) => fold(k, `cl${i}`, run, 10, CLOAK, { depth: 0.8 }))
            .join("") +
            (stage < 3
              ? ""
              : line(
                  cut === "left"
                    ? "M112 158L122 154L130 160L140 152L150 157"
                    : "M54 152L66 154L74 162L86 154L99 158L112 154L124 162L134 153L146 152",
                  IRON.rune,
                  1.8,
                  0.9,
                )),
        ) +
        ruff,
      stage < 3
        ? ""
        : cut === "left"
          ? "translate(110 118) scale(1.12) translate(-110 -118)"
          : "translate(100 118) scale(1.14 1.06) translate(-100 -118)",
    );
  };

/** What hangs in the air round it: splinters of black ice, more each stage. */
const SPLINTERS: readonly (readonly [...Pt, turn: number, size: number])[] = [
  [34, 106, -18, 0.8],
  [168, 100, 22, 0.7],
  [40, 160, 14, 0.7],
  [166, 156, -20, 0.8],
  [22, 134, 6, 0.96],
  [180, 130, -8, 0.96],
];
const SPLINTER = "M0 -13L5 -3L1.6 14L-5 2Z";
export const splinters = ({ stage }: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) =>
    inTheAir(
      SPLINTERS.slice(0, stage * 2)
        .map(([x, y, turn, size], i) =>
          group(
            blackIce(
              k,
              `sp${i}`,
              SPLINTER,
              [-4, -11, 4, 12],
              line("M0 -9L1 9", IRON.rune, 1.2, 0.9),
            ),
            `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
          ),
        )
        .join(""),
    ),
});
