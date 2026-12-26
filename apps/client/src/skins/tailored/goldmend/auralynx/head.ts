import type { Pt } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { goldwork } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { thrownLight } from "./glass";
import { glasshouse } from "./glasshouse";
import { INK, VEIL as SILK, WARE } from "./ware";

/**
 * A gold band for the glasshouse to stand on (glasshouse.ts); behind it a veil
 * of white silk with the light of the panes thrown on it.
 */
const BAND = {
  round:
    "M57 79Q60 69 70 66.4Q100 59 130 66.4Q140 69 143 79L139.4 84Q134 78 127 76Q100 70.6 73 76Q66 76 60.6 84Z",
  left: "M57.4 80Q60 70.4 69 68.4Q97 61.4 126 69Q138 72.4 143 82L141 88Q132 80 122 77.6Q96 72 71 77Q64 77.6 60 84.4Z",
};
/** Drops of clear glass along the band. */
const STUDS: Record<keyof typeof BAND, readonly Pt[]> = {
  round: [
    [70, 71],
    [85, 67.4],
    [100, 66.4],
    [115, 67.4],
    [130, 71],
  ],
  left: [
    [72, 72.4],
    [90, 68.4],
    [108, 69],
    [125, 73],
  ],
};
const crown = (k: Kit, view: TailorView) =>
  glasshouse(k, view) +
  goldwork(
    k,
    "band",
    BAND[view.dir === "left" ? "left" : "round"],
    [62, 66, 136, 84],
  ) +
  STUDS[view.dir === "left" ? "left" : "round"]
    .map(([x, y], i) => stone(k, `st${i}`, WARE, [x, y], 2.6))
    .join("");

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
/** Where the light of the panes falls on it. */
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
