import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import { livingLight } from "../../glow";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { gloss, goldLine, tile } from "../../vestment/porcelain";
import { pleatedRobe } from "../../vestment/robe";
import { belt, buckle, nearFin } from "./hips";
import { scallop } from "./scallop";
import { FOAM, JADE, SEA, pearl, WARE } from "./ware";

/**
 * A gown of celadon scales over the pleated robe, each scale a tile, paler as
 * they go up; its hem is a wave with the foam on it.
 */
const GOWN = {
  round:
    "M80 111Q100 118 120 111Q128 117 130.6 131Q133 143 134 153Q129 160 123 154Q117 163 109 156.6Q103 166 95 158Q88 165 81 157Q74 162 66 153Q67 143 69.4 131Q72 117 80 111Z",
  left: "M84 111Q100 117 116 111Q123 117 126 130Q129.6 144 131 153Q126 160 120 154Q113 163 106 157Q99 165 92 158Q85 163.6 79 157Q74 160 69.6 153Q70 143 73 130Q77 117 84 111Z",
};
const EDGE = {
  round:
    "M134 153Q129 160 123 154Q117 163 109 156.6Q103 166 95 158Q88 165 81 157Q74 162 66 153",
  left: "M131 153Q126 160 120 154Q113 163 106 157Q99 165 92 158Q85 163.6 79 157Q74 160 69.6 153",
};
const ROWS = [
  { y: 118, color: "#f4fbf0" },
  { y: 126, color: "#d5f0e2" },
  { y: 134, color: "#a4dcc6" },
  { y: 142, color: "#74c6ab" },
  { y: 150, color: "#46a48d" },
];
/** Scales in rows, the lower ones first, each under the row above it. */
const scales = () =>
  [...ROWS]
    .reverse()
    .map(({ y, color }, row) => {
      const shift = row % 2 ? 5.4 : 0,
        spots = Array.from({ length: 9 }, (_, i) => 56.8 + shift + i * 10.8);
      const d = spots
        .map(
          (x) =>
            `M${(x - 5.6).toFixed(1)} ${y - 7}V${y}Q${(x - 5).toFixed(1)} ${y + 7} ${x.toFixed(1)} ${y + 7.4}Q${(x + 5).toFixed(1)} ${y + 7} ${(x + 5.6).toFixed(1)} ${y}V${y - 7}Z`,
        )
        .join("");
      const shine = spots
        .map(
          (x) =>
            `M${(x - 3).toFixed(1)} ${y + 1}Q${(x - 2.6).toFixed(1)} ${y + 4} ${x.toFixed(1)} ${y + 4.8}`,
        )
        .join("");
      return (
        flat(d, color) +
        line(d, WARE.pool, 1.2, 0.6) +
        line(shine, "#ffffff", 1.3, 0.85)
      );
    })
    .join("");
export const gown =
  ({ dir }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      pleatedRobe(k, dir, FOAM, WARE.glaze) +
      tile(k, "gown", GOWN[cut], WARE, {
        span: [72, 116, 130, 158],
        rim: 1.3,
        inner:
          scales() +
          flat(
            "M50 104H150V166H50Z",
            k.linear(
              "round",
              [68, 0, 134, 0],
              [
                [0, "#ffffff", 0.25],
                [0.4, "#ffffff", 0],
                [0.75, WARE.pool, 0],
                [1, WARE.pool, 0.42],
              ],
            ),
          ) +
          line(EDGE[cut], "#ffffff", 5) +
          goldLine(EDGE[cut], 2.2),
      }) +
      (dir === "left" ? nearFin(k) : "") +
      belt(k, dir)
    );
  };

/**
 * Over its tail: a fan of the gown's jade silk bound in gold, hung from the
 * belt's shell; from Stage II, of the train's blue.
 */
export const overTail = (stage: number) =>
  flapOverTail({
    top: 148,
    foot: 161.4,
    wide: [12, 20],
    cut: "point",
    cloth: stage > 1 ? SEA : JADE,
    worn: (_, _on, edge) =>
      goldLine("M94 146L87 166M100 146V170M106 146L113 166", 1.2) +
      goldLine(edge, 3),
    ...(stage < 2 && { tuckedUnder: (k: Kit) => belt(k, "up") }),
    // The train covers the belt; at Stage III the great shell takes its place.
    ...(stage === 2 && {
      hungBy: (k: Kit) => buckle(k, "translate(100 143)"),
    }),
  });

/** The mantle: a wave breaking over each shoulder, white where it curls. */
const WAVE =
  "M101 122Q112 108 128 108Q146 108 151 122Q153.6 132 146 136.4Q138 139 136 131.6Q136 127 140.4 127.4Q141.6 121 134 121Q126 122 124.6 131Q119 137.6 110 133.6Q102 130 101 122Z";
const wave = (k: Kit, name: string, stage: number) =>
  (stage < 2
    ? ""
    : group(
        crest(k, `${name}2`),
        "translate(9 -7) rotate(-16 126 122) scale(1.02)",
      )) + crest(k, name);
const crest = (k: Kit, name: string) =>
  tile(k, name, WAVE, WARE, {
    span: [106, 108, 150, 134],
    rim: 1.4,
    inner:
      line(
        "M103 129Q113 118 125 117Q141 116 145 124Q147 130 143 132M104 134Q113 124 122 123",
        WARE.glaze,
        3.4,
      ) + gloss("M112 115Q122 110.6 132 112.4", 2),
  });
const NEAR =
  "M86 126Q93 114 108 114Q124 114 128 126Q130 137 122.6 141Q115.4 143 114 136Q114 131.6 118 132Q118.6 126.6 112 126.6Q105 127 104 135Q99 141 92.6 138Q86 134 86 126Z";
export const mantle =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? tile(k, "near", NEAR, WARE, {
          span: [88, 114, 128, 138],
          rim: 1.4,
          inner:
            line(
              "M88 133Q96 122 107 121.6Q120 121 123 129Q124.6 135 121 137",
              WARE.glaze,
              3.2,
            ) + gloss("M96 120Q103 117 110 117.6", 1.8),
        })
      : wave(k, "wr", stage) + mirrored(wave(k, "wl", stage));
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    if (dir === "up") return goldCollar(k, dir, WARE);
    const [x, y] = heartOf(dir),
      size = 0.92 + stage * 0.08;
    return (
      goldCollar(k, dir, WARE) +
      group(
        group(
          scallop(k, "brooch", { tall: 15, wide: 12, ribs: 5, spread: 84 }),
          "rotate(180) translate(0 5)",
        ) + livingLight(pearl(k, "heart", 0, -1, 4.4), WARE.light),
        `translate(${x} ${y}) scale(${dir === "left" ? size * 0.76 : size} ${size})`,
      )
    );
  };

/** Its train, from Stage II: sea-blue silk that ends in surf. */
const TRAIN = {
  round:
    "M76 118Q100 126 124 118Q139 138 146 164Q140 173 132 167Q125 176 116 169Q108 177 100 170Q92 177 84 169Q75 176 68 167Q60 173 54 164Q61 138 76 118Z",
  left: "M112 118Q124 116 130 122Q146 140 155 163Q149 172 141 166Q134 174 126 167Q119 172 113 166Q116 140 112 118Z",
};
const SURF = {
  round:
    "M146 164Q140 173 132 167Q125 176 116 169Q108 177 100 170Q92 177 84 169Q75 176 68 167Q60 173 54 164",
  left: "M155 163Q149 172 141 166Q134 174 126 167Q119 172 113 166",
};
const train = (k: Kit, dir: TailorView["dir"]) => {
  const cut = dir === "left" ? "left" : "round";
  const runs =
    cut === "left"
      ? [
          [
            [122, 122],
            [130, 142],
            [134, 168],
          ],
          [
            [127, 122],
            [139, 142],
            [147, 166],
          ],
        ]
      : [66, 83, 117, 134].map((x) => [
          [100 + (x - 100) * 0.55, 122],
          [100 + (x - 100) * 0.85, 144],
          [x, 170],
        ]);
  return k.form(
    TRAIN[cut],
    clothFill(k, "train", SEA, [60, 124, 144, 160]),
    runs
      .map((run, i) =>
        fold(k, `tr${i}`, run as [number, number][], 10, SEA, { depth: 0.75 }),
      )
      .join("") + hem(SURF[cut], SEA, "#f4fbff", SEA.light, 5),
  );
};
/** Stage III: the shell it was born in, open behind it. */
const birthShell = (k: Kit, dir: TailorView["dir"]) =>
  dir === "left"
    ? group(
        scallop(k, "birth", { tall: 113, wide: 90, ribs: 9, spread: 92 }),
        "translate(126 146) rotate(26) scale(.5 1)",
      )
    : group(
        scallop(k, "birth", { tall: 124, wide: 97, ribs: 11, spread: 96 }),
        "translate(100 146)",
      );
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const shell = stage < 3 ? "" : birthShell(k, dir);
    // It stands behind the train: nearer than that from behind.
    return dir === "up" ? train(k, dir) + shell : shell + train(k, dir);
  };
