import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { beads, gloss, goldwork, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { hue, lancet, thrownLight } from "./glass";
import { INK, VEIL as SILK, WARE } from "./ware";

/**
 * A shrine for a crown: a steep gable of white ware over the brow with a
 * window in it, a pinnacle to each side; behind it a veil of white silk with
 * the window's colors thrown on it.
 */
const BAND = {
  round:
    "M57 79Q60 69 70 66.4Q100 59 130 66.4Q140 69 143 79L139.4 84Q134 76 127 74Q100 67 73 74Q66 76 60.6 84Z",
  left: "M57.4 80Q60 70.4 69 68.4Q97 61.4 126 69Q138 72.4 143 82L141 88Q132 78 122 75.6Q96 69 71 75.4Q64 77.6 60 84.4Z",
};
const GABLE = "M-23 2Q-22 -4 -18 -6L0 -34L18 -6Q22 -4 23 2Q0 -5 -23 2Z";
const gable = (k: Kit, stage: number) =>
  tile(k, "gable", GABLE, WARE, {
    span: [-16, -28, 18, 2],
    rim: 1.7,
    inner:
      flat("M-23 4L0 -34V4Z", "#ffffff", 0.5) + gloss("M-14 -7L-6 -19", 1.8),
  }) +
  lancet(k, "gw", "translate(0 -2.6)", 6.6, 20, [hue(0), hue(4), hue(5)]) +
  // Crockets climbing its edges, and a cross of light on the point.
  beads(
    [
      [-20.4, -6],
      [20.4, -6],
      ...(stage < 2
        ? []
        : ([
            [-13.6, -15],
            [13.6, -15],
            [-7, -25],
            [7, -25],
          ] as const)),
    ],
    2.4,
  ) +
  stone(k, "gs", WARE, [0, -35], 3 + stage * 0.3);
const PINNACLE = "M-5 4V-9L0 -25L5 -9V4Z";
const pinnacle = (
  k: Kit,
  name: string,
  [x, y]: Pt,
  turn: number,
  size: number,
  color: string,
) =>
  group(
    tile(k, name, PINNACLE, WARE, {
      span: [-4, -22, 5, 4],
      rim: 1.2,
      inner:
        flat("M-2.3 1V-7L0 -11L2.3 -7V1Z", color) +
        line("M-1 0V-7", "#ffffff", 0.9, 0.8),
    }) + beads([[0, -25]], 1.8),
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
const crown = (k: Kit, { dir, stage }: TailorView) => {
  const side = dir === "left",
    band = goldwork(
      k,
      "band",
      BAND[side ? "left" : "round"],
      [62, 66, 136, 84],
    ),
    tall = 0.8 + stage * 0.1;
  if (dir === "up")
    return (
      [76, 100, 124]
        .map((x, i) =>
          pinnacle(
            k,
            `pb${i}`,
            [x, 66 - (i === 1 ? 2 : 0)],
            (x - 100) * 0.4,
            tall * (i === 1 ? 1.1 : 0.9),
            hue(i * 2),
          ),
        )
        .join("") +
      band +
      beads(
        [
          [70, 69.6],
          [85, 66.4],
          [100, 65.4],
          [115, 66.4],
          [130, 69.6],
        ],
        1.9,
      )
    );
  return side
    ? pinnacle(k, "p2", [104, 66], 4, tall * 0.84, hue(4)) +
        pinnacle(k, "p1", [91, 67], 0, tall, hue(2)) +
        band +
        group(gable(k, stage), "translate(71 70.6) rotate(-6) scale(.62 .96)") +
        beads(
          [
            [92, 66.6],
            [107, 67.4],
            [123, 71.6],
          ],
          1.9,
        )
    : pinnacle(k, "pl", [70, 70], -20, tall, hue(1)) +
        pinnacle(k, "pr", [130, 70], 20, tall, hue(3)) +
        band +
        group(gable(k, stage), "translate(100 71)") +
        beads(
          [
            [66, 72],
            [74.6, 68.4],
            [125.4, 68.4],
            [134, 72],
          ],
          1.9,
        );
};

const VEIL = {
  down: "M62 72Q47 88 47 108Q46 119 50 127Q61 126 72 117L128 117Q139 126 150 127Q154 119 153 108Q153 88 138 72Z",
  left: "M98 67Q124 66 139 77Q150 92 150 108Q150.4 118 153 126Q144 132 133.6 128Q122 133 111 125Q117 108 111 94Q102 80 98 67Z",
  up: "M60 76Q100 62 140 76Q150 92 150 108Q150 120 154 128Q144 134 133 129.6Q122 137 111 131Q100 138 89 131Q78 137 67 129.6Q56 134 46 128Q50 120 50 108Q50 92 60 76Z",
};
const VEIL_HEM = {
  down: "M50 127Q61 126 72 117M128 117Q139 126 150 127",
  left: "M153 126Q144 132 133.6 128Q122 133 111 125",
  up: "M154 128Q144 134 133 129.6Q122 137 111 131Q100 138 89 131Q78 137 67 129.6Q56 134 46 128",
};
/** Where the window's light falls on it: a rose of lozenges, and strays. */
const THROWN = {
  down: [],
  left: [
    [128, 90, 0],
    [138, 97, 2],
    [128, 105, 4],
    [139, 113, 5],
    [120, 116, 1],
  ],
  up: [
    [100, 84, 0],
    [115, 91, 1],
    [119, 106, 2],
    [100, 118, 3],
    [81, 106, 4],
    [85, 91, 5],
    [64, 96, 2],
    [136, 96, 5],
    [64, 117, 0],
    [136, 117, 3],
  ],
} as const;
const RUNS = {
  round: [66, 84, 116, 134].map((x): readonly Pt[] => [
    [100 + (x - 100) * 0.8, 76],
    [x, 100],
    [x, 132],
  ]),
  left: [
    [
      [113, 73],
      [124, 98],
      [122, 130],
    ],
    [
      [128, 76],
      [140, 98],
      [143, 130],
    ],
  ] as readonly (readonly Pt[])[],
};
const veil = (k: Kit, dir: TailorView["dir"]) =>
  k.form(
    VEIL[dir],
    clothFill(k, "veil", SILK, [54, 78, 146, 120]),
    RUNS[dir === "left" ? "left" : "round"]
      .map((run, i) => fold(k, `v${i}`, run, 9, SILK, { depth: 0.6 }))
      .join("") +
      thrownLight(THROWN[dir], dir === "up" ? 7.6 : 5.4) +
      hem(VEIL_HEM[dir], SILK, WARE.glaze, WARE.light, 3),
  );

/** Its halo, from Stage II: between the tall ears, which never cross it. */
const ROUND: Halo = {
  x: 100,
  y: 15,
  rx: 12.6,
  ry: 3.6,
  light: WARE.light,
  ink: INK,
};
/** In profile the ears stand closer, the near one's layer over the halo's. */
const HALO = {
  down: ROUND,
  up: ROUND,
  left: { ...ROUND, x: 102.4, y: 16, rx: 9 },
};
const glory = (k: Kit, { dir, stage }: TailorView) =>
  halo(HALO[dir], 2.4) +
  (stage < 3 ? [0] : [-0.8, 0, 0.8])
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO[dir], t), 1.8))
    .join("");
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view;
  return {
    head: {
      ...(dir === "down" && { under: (k: Kit) => veil(k, dir) }),
      ...(dir === "up" && { keep: "" }),
      over: (k) => (dir === "down" ? "" : veil(k, dir)) + crown(k, view),
    },
    flame: {
      keep: "",
      ...(stage > 1 && { over: (k) => glory(k, view) }),
    },
  };
};
