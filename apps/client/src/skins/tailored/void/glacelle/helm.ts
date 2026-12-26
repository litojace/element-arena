import {
  flat,
  group,
  line,
  mirrored,
  ribbon,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { blackIce, icicles, IRON, rime } from "./ice";

/**
 * Antlers of black ice where its horns were: they are what winter grows as it
 * wins, a pair of prongs at first, a stag king's crown at the last. The helm
 * under them is white with rime and hung with icicles.
 */
interface Antler {
  beam: Spine;
  /** Each tine: from where on the beam, to its tip, and how thick. */
  tines: readonly (readonly [root: Pt, bend: Pt, tip: Pt, half: number])[];
}
const ANTLERS: Record<1 | 2 | 3, Antler> = {
  1: {
    beam: [
      [120, 64, 6],
      [136, 50, 5],
      [146, 34, 3.4],
      [147, 20, 1],
    ],
    tines: [[[138, 48], [151, 45], [158, 35], 3.2]],
  },
  2: {
    beam: [
      [120, 64, 6.4],
      [140, 51, 5.6],
      [156, 34, 4.2],
      [160, 13, 1],
    ],
    tines: [
      [[134, 55], [134, 42], [128, 28], 3.4],
      [[146, 45], [162, 44], [171, 33], 3.4],
    ],
  },
  3: {
    beam: [
      [120, 64, 7],
      [144, 54, 6.4],
      [164, 38, 5],
      [172, 12.8, 1.2],
    ],
    tines: [
      [[134, 58], [135, 42], [127, 24], 3.8],
      [[152, 50], [155, 32], [150, 14.6], 4],
      [[162, 41], [176, 42], [181, 28], 3.4],
      [[142, 55], [160, 63], [174, 58], 3.4],
    ],
  },
};
const antler = (k: Kit, name: string, stage: number) => {
  const { beam, tines } = ANTLERS[stage as 1 | 2 | 3];
  const tip = beam[beam.length - 1];
  return (
    tines
      .map(([root, bend, end, half], i) =>
        blackIce(
          k,
          `${name}t${i}`,
          ribbon([
            [...root, half],
            [...bend, half * 0.8],
            [...end, 0.8],
          ]),
          [end[0], end[1], root[0], root[1]],
          line(
            `M${root[0]} ${root[1]}Q${bend[0]} ${bend[1]} ${end[0]} ${end[1]}`,
            IRON.rune,
            1.2,
            0.7,
          ),
        ),
      )
      .join("") +
    blackIce(
      k,
      `${name}b`,
      ribbon(beam),
      [tip[0], tip[1], beam[0][0], beam[0][1]],
      line(
        `M${beam.map(([x, y]) => `${x} ${y}`).join("L")}`,
        IRON.rune,
        1.6,
        0.75,
      ) +
        rime(
          `M${beam
            .slice(0, 3)
            .map(([x, y, half]) => `${x - half * 0.6} ${y - half * 0.7}`)
            .join("L")}`,
          1.4,
        ),
    ) +
    (stage < 2
      ? ""
      : icicles(
          k,
          `${name}i`,
          stage < 3
            ? [
                [148, 49, 9],
                [156, 42, 7],
              ]
            : [
                [150, 58, 10],
                [160, 64, 8],
                [174, 43, 10],
              ],
        ))
  );
};
/** Side on: the near one over the helm, the far one past it. */
const SIDE = {
  near: "translate(-2 1) scale(.94 1)",
  far: "translate(168 0) scale(-.8 .94)",
};

const CAP = {
  down: "M53 80Q53 46 100 44Q147 46 147 80L141 82Q127 66 100 70Q73 66 59 82Z",
  left: "M57 80Q59 48 98 45Q135 46 146 76Q152 97 150 113L153 124Q137 131 123 125Q126 105 117 88Q104 71 80 70.6Q67 72 60 82Z",
  up: "M53 88Q51 48 100 44Q149 48 147 88Q150 108 152 123Q126 134 100 134Q74 134 48 123Q50 108 53 88Z",
};
const BAND = {
  down: "M53 80Q55 66 74 61Q100 55 126 61Q145 66 147 80L141 82Q127 66 100 70Q73 66 59 82Z",
  left: "M57 80Q60 67 76 62.6Q106 58 121 84L116 89Q104 71 80 70.6Q67 72 60 82Z",
};
const CHEEK = {
  down: "M53 79L49.6 103L57 125L64 117Q56.6 101 60 81Z",
  left: "M117 89L111 104L115 126L125 122Q129 104 122 90Z",
};
const BROW_FROST = {
  down: "M58 74Q72 63 100 59.6Q128 63 142 74",
  left: "M60 74Q68 66 80 64.6Q104 63 117 81",
};
const FROST_FLOWER =
  "M100 66V110M80.9 77L119.1 99M80.9 99L119.1 77M94 70L100 76L106 70M94 106L100 100L106 106M80 84L88.6 81.4L86 73M120 84L111.4 81.4L114 73M80 92L88.6 94.6L86 103M120 92L111.4 94.6L114 103";
const helm = (k: Kit, { dir }: TailorView) => {
  if (dir === "up")
    return (
      icicles(k, "ic", [
        [57, 125, 9],
        [68, 128.6, 14],
        [79, 131, 10],
        [90, 132.6, 16],
        [101, 133, 11],
        [112, 132.4, 15],
        [122, 130.6, 9],
        [133, 128, 14],
        [143, 125, 8],
      ]) +
      plate(k, "cap", CAP.up, IRON, {
        span: [62, 50, 140, 122],
        inner:
          line("M100 44V60M100 116V134", IRON.deep, 3) +
          nicks(IRON, "M70 72l4 -4M74 75l3 -3"),
      }) +
      rune(IRON, FROST_FLOWER, 2) +
      rime("M50 122Q74 132 100 132Q126 132 150 122", 3)
    );
  const side = dir === "left";
  return (
    (side
      ? icicles(k, "ic", [
          [130, 127, 12],
          [139, 127, 15],
          [148, 125, 10],
        ])
      : "") +
    plate(k, "cap", CAP[dir], IRON, {
      span: side ? [68, 50, 146, 118] : [62, 48, 140, 86],
      inner: side
        ? line("M106 46Q128 62 134 128", IRON.deep, 2.6) +
          line("M107.4 47Q129.4 62 135.4 128", IRON.light, 1, 0.7) +
          nicks(IRON, "M126 86l5 -3M128 90l3 -2")
        : line("M100 44V68", IRON.deep, 3) +
          line("M101.4 45V68", IRON.light, 1, 0.7) +
          nicks(IRON, "M122 54l5 3"),
    }) +
    (side ? rime("M124 124Q138 130 152 123", 2.6) : "") +
    // Fresh snow lies on the crown.
    k.form(
      side
        ? "M78 53Q84 43 100 42Q116 43 124 50Q121 54 115 51Q111 56 105 52Q98 57 92 52Q84 56 78 53Z"
        : "M77 51Q88 41 100 41Q112 41 123 51Q120 55 114 52Q109 57 102 52.6Q95 57 89 52Q82 55 77 51Z",
      k.linear(
        "snow",
        [0, 43, 0, 60],
        [
          [0, "#ffffff"],
          [0.6, "#f2fbff"],
          [1, "#a9d3e8"],
        ],
      ),
      "",
    ) +
    plate(k, "cheek", CHEEK[dir], IRON, {
      span: side ? [111, 90, 126, 122] : [52, 88, 66, 122],
      rim: 1.2,
    }) +
    (side
      ? ""
      : mirrored(
          plate(k, "cheekr", CHEEK.down, IRON, {
            span: [66, 88, 52, 122],
            rim: 1.2,
          }),
        )) +
    plate(k, "band", BAND[dir], IRON, {
      span: side ? [58, 66, 120, 90] : [58, 64, 142, 88],
      rim: 1.3,
    }) +
    rime(BROW_FROST[dir], 2) +
    blackIce(
      k,
      "gem",
      side ? "M73 55L79 63L74 74L68 65Z" : "M100 51L107 62L100 75L93 62Z",
      side ? [69, 56, 78, 73] : [94, 53, 106, 73],
      line(side ? "M73 58V71" : "M100 55V71", IRON.hot, 1.4),
    ) +
    rivets(
      IRON,
      side
        ? [
            [94, 67],
            [118, 112],
          ]
        : [
            [58, 106],
            [142, 106],
            [82, 64.6],
            [118, 64.6],
          ],
      1.6,
    )
  );
};
const shade = (side: boolean) =>
  flat(
    side
      ? "M60 82Q72 71 90 73Q112 82 116 108L111 110Q108 90 92 80Q76 77 60 88Z"
      : "M60 86Q74 68 100 71Q126 68 140 86Q124 74 100 78Q76 74 60 86Z",
    IRON.deep,
    0.32,
  );
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view,
    side = dir === "left";
  return {
    earFar: {
      keep: "",
      over: (k) =>
        side
          ? group(antler(k, "far", stage), SIDE.far)
          : antler(k, "ar", stage) + mirrored(antler(k, "al", stage)),
    },
    ears: { keep: "" },
    head: {
      over: (k) =>
        (dir === "up" ? "" : shade(side)) +
        helm(k, view) +
        (side ? group(antler(k, "near", stage), SIDE.near) : ""),
    },
    flame: { keep: "" },
  };
};
