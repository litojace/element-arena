import { dot, group, line, mirrored } from "../../../../champion-redesign/kit";
import { harness, tassets, type BreastCut } from "../../armor/harness";
import { plate, rivets, rune, steelFill } from "../../armor/steel";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit, TailorView } from "../../types";
import { kelpBehind } from "./back";
import { barnacles } from "./growth";
import { CANVAS, INK, IRON } from "./iron";

/** A breastplate riveted like a ship's hull, its pressure gauge in the middle. */
const HULL: BreastCut = {
  front:
    "M77 113Q100 122 123 113Q131 121 131 134Q131 146 124 151Q112 155.6 100 155.6Q88 155.6 76 151Q69 146 69 134Q69 121 77 113Z",
  side: "M79 113Q98 121 113 113Q116 126 114.6 138Q114 148 115 153Q99 156.4 85 153Q73 148 70.6 141Q69 131 72 124Q75 117 79 113Z",
  sideBack:
    "M109 112Q122 114 127 127Q130 139 128.6 150Q121 154 111 153.6Q107 132 109 112Z",
};
const gauge = (at: string) =>
  group(
    dot(0, 0, 11, 11, INK) +
      dot(0, 0, 8.8, 8.8, IRON.base) +
      dot(0, 0, 6, 6, IRON.hot) +
      line(
        "M-4 -3.4L-2.8 -2.4M0 -5V-3.4M4 -3.4L2.8 -2.4M4.8 1.6H3.4",
        INK,
        1.1,
      ) +
      line("M0 1L3 -2.4", "#c2263c", 1.8) +
      dot(0, 1, 1.3, 1.3, INK) +
      line("M-6.6 -5A8.4 8.4 0 0 1 2 -8", IRON.edge, 1.4, 0.8),
    at,
  );
export const hull = (view: TailorView) => (k: Kit) =>
  plates(view)(k) + kelpBehind(k, view);
const plates = (view: TailorView) => (k: Kit) =>
  harness(k, { steel: IRON, quilt: CANVAS }, view, {
    breast: HULL,
    emblem: (k, side) =>
      side
        ? gauge("translate(83 136) scale(.68 .9)")
        : line("M72 137H128", IRON.deep, 2.4) +
          rivets(
            IRON,
            [
              [76, 131.6],
              [84, 143],
              [116, 143],
              [124, 131.6],
            ],
            1.4,
          ) +
          gauge("translate(100 137.4)"),
    back: () =>
      rune(
        IRON,
        "M100 126V148M91 131Q91 146 100 148Q109 146 109 131M96 129H104",
        1.7,
      ),
    hung: (k, dir) => tassets(k, IRON, dir),
  });

/** The skirt's rear plate: a hull plate over its tail, a wave of sea light on it. */
export const REAR_PLATE = flapOverTail({
  top: 151,
  foot: 163.4,
  wide: [15, 19.4],
  cut: "point",
  fill: (k) => steelFill(k, "rear", IRON, [82, 150, 118, 168]),
  worn: (_, _on, edge) =>
    line(edge, IRON.deep, 5.4, 0.7) +
    line(edge, IRON.edge, 2.4, 0.75) +
    rune(IRON, "M91 161.4Q95.4 157 100 161.4Q104.6 165.8 109 161.4", 1.5),
  hungBy: () =>
    rivets(
      IRON,
      [
        [88, 155],
        [112, 155],
      ],
      1.5,
    ),
});

/** Pauldrons: a clam shell in Stage I, long spines on it from Stage II. */
const SHELL =
  "M110 116Q121 102 137 109Q151 116 151 132Q147 137 143 134Q140 139 134.6 135.6Q130 138.4 125.6 134Q120 134 119 128.6Q111 124 110 116Z";
const SPINES = [
  "translate(124 108) rotate(6) scale(.74)",
  "translate(137 109.6) rotate(34) scale(.96)",
  "translate(148 119) rotate(66) scale(.86)",
];
const pauldron = (k: Kit, name: string, stage: number) =>
  (stage < 2
    ? ""
    : SPINES.map((at, i) =>
        group(
          plate(k, `${name}s${i}`, "M-5 4Q-4 -8 1 -20Q5 -8 6 4Z", IRON, {
            span: [-5, -12, 6, 0],
            rim: 1.1,
          }),
          `${at} scale(1 ${stage < 3 ? 0.8 : 1.1})`,
        ),
      ).join("")) +
  plate(k, name, SHELL, IRON, {
    span: [112, 106, 150, 134],
    rim: 1.5,
    inner:
      line(
        "M115 117L124 130M122 112L131 134M131 110L139.6 133M139 112L147 130",
        IRON.deep,
        2.4,
      ) +
      line(
        "M116.4 117L125 130M123.4 112L132.4 134M132.4 110L141 133",
        IRON.light,
        1,
        0.7,
      ),
  }) +
  barnacles(k, `${name}b`, [
    [137, 116, 0.8],
    [144.6, 121.6, 0.58],
  ]);
const NEAR =
  "M88 123Q106 117 125 123Q131 132 128 142Q122 147 118 142.6Q113 149 107.6 144Q102 148.6 97.6 143Q92 145 88.6 139Q85 131 88 123Z";
const NEAR_SPINES = [
  "translate(112 121) rotate(24) scale(.62)",
  "translate(123 124) rotate(52) scale(.66)",
];
export const pauldrons =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (dir !== "left")
      return pauldron(k, "pr", stage) + mirrored(pauldron(k, "pl", stage));
    return (
      (stage < 2
        ? ""
        : NEAR_SPINES.map((at, i) =>
            group(
              plate(k, `ns${i}`, "M-5 4Q-4 -8 1 -20Q5 -8 6 4Z", IRON, {
                span: [-5, -12, 6, 0],
                rim: 1.1,
              }),
              at,
            ),
          ).join("")) +
      plate(k, "near", NEAR, IRON, {
        span: [90, 116, 128, 140],
        rim: 1.5,
        inner:
          line(
            "M95 123L96.6 141M106 121V143M118 122L118.6 141",
            IRON.deep,
            2.4,
          ) + line("M96.4 123L98 141M107.4 121V143", IRON.light, 1, 0.7),
      }) +
      barnacles(k, "nb", [[121, 130, 0.7]])
    );
  };
