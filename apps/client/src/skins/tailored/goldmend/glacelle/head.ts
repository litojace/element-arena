import {
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import {
  beads,
  gloss,
  goldLine,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { goldFlake, INK, LACE, laceFlake, WARE } from "./ware";

/**
 * A snow maiden's kokoshnik: a high crescent of white ware with frost worked
 * in it, pearls of gold along its edge, and a veil of lace down its back.
 */
const CREST = {
  round:
    "M55.6 77Q56 60 72 50Q84 42 91 47Q95 38 100 35Q105 38 109 47Q116 42 128 50Q144 60 144.4 77L140 79Q134 70 127 68Q100 62 73 68Q66 70 60 79Z",
  left: "M57 77Q56 58 66 46Q74 34 82 33Q90 44 100 52Q114 57 127 68L122 71Q96 64 71 69Q64 71 59.6 80Z",
};
const CREST_EDGE = {
  round:
    "M59 74Q60 62 74 54Q85 47 92.6 52Q96 43 100 40Q104 43 107.4 52Q115 47 126 54Q140 62 141 74",
  left: "M60 74Q60 60 69 49Q75 40 81.6 38Q89 49 98 56Q111 62 121 72",
};
const BAND = {
  round:
    "M56 77Q60 66 70 63Q100 56 130 63Q140 66 144 77L140.4 80Q134 71 127 69Q100 63 73 69Q66 71 59.6 80Z",
  left: "M57 77Q60 66 69 63.4Q97 57 127 66Q139 70 143 80L141 86Q132 75 122 71.6Q96 64 71 69.4Q63 71.6 59.6 81Z",
};
const VEIL = {
  down: "M60 72Q46 88 46.6 108Q46 119 51 127Q61 126 72 117L128 117Q139 126 149 127Q154 119 153.4 108Q154 88 140 72Z",
  left: "M98 66Q124 66 139 77Q150 92 150 108Q150 118 153 126Q144 132 134 128.6Q122 133 111.6 125Q117 108 111 94Q102 80 98 66Z",
  up: "M60 76Q100 62 140 76Q150 92 150 108Q150 120 154 128Q144 135 133 130Q122 137 111 131.6Q100 138 89 131.6Q78 137 67 130Q56 135 46 128Q50 120 50 108Q50 92 60 76Z",
};
const VEIL_HEM = {
  down: "M51 127Q61 126 72 117M128 117Q139 126 149 127",
  left: "M153 126Q144 132 134 128.6Q122 133 111.6 125",
  up: "M154 128Q144 135 133 130Q122 137 111 131.6Q100 138 89 131.6Q78 137 67 130Q56 135 46 128",
};
/** Crystals worked in the lace. */
const WORKED: Record<"left" | "up", readonly [...Pt, number][]> = {
  left: [
    [131, 96, 9],
    [140, 113, 6],
    [122, 114, 5.4],
  ],
  up: [
    [100, 98, 17],
    [68, 104, 9],
    [132, 104, 9],
    [84, 122, 6],
    [116, 122, 6],
  ],
};
const veil = (k: Kit, dir: TailorView["dir"]) => {
  const runs: readonly (readonly Pt[])[] =
    dir === "left"
      ? [
          [
            [124, 68.4],
            [124, 100],
            [122, 128],
          ],
          [
            [134, 78],
            [142, 100],
            [143, 128],
          ],
        ]
      : [62, 80, 120, 138].map((x) => [
          [100 + (x - 100) * 0.8, 76],
          [x, 100],
          [x, 130],
        ]);
  return k.form(
    VEIL[dir],
    clothFill(k, "veil", LACE, [56, 76, 146, 120]),
    runs
      .map((run, i) => fold(k, `v${i}`, run, 9, LACE, { depth: 0.5 }))
      .join("") +
      (dir === "down"
        ? ""
        : WORKED[dir]
            .map(
              ([x, y, r]) =>
                laceFlake(x, y, r + 0.6, "#7f9dd0") + laceFlake(x, y, r),
            )
            .join("")) +
      hem(VEIL_HEM[dir], LACE, WARE.glaze, WARE.light, 3.4),
  );
};
/** Strings of beads from the band down past the cheek. */
const strand = (x: number, out: number) =>
  goldLine(`M${x} 78Q${x + out} 98 ${x + out * 0.6} 113`, 1.6) +
  beads(
    [
      [x + out * 0.5, 92],
      [x + out * 0.84, 101],
      [x + out * 0.7, 110],
    ],
    2,
  );
/** Beads looped over the veil behind, from the band. */
const swag = (from: Pt, to: Pt, drop: number, count: number) => {
  const along = (t: number): Pt => [
    +(from[0] + (to[0] - from[0]) * t).toFixed(1),
    +(from[1] + (to[1] - from[1]) * t + drop * 4 * t * (1 - t)).toFixed(1),
  ];
  return (
    goldLine(
      `M${from.join(" ")}Q${(from[0] + to[0]) / 2} ${(from[1] + to[1]) / 2 + drop * 2} ${to.join(" ")}`,
      1.4,
    ) +
    beads(
      Array.from({ length: count }, (_, i) => along((i + 1) / (count + 1))),
      1.9,
    )
  );
};
const swags = (side: boolean) =>
  side
    ? swag([112, 70], [141, 84], 11, 5)
    : swag([62, 80], [100, 71], 12, 5) + swag([100, 71], [138, 80], 12, 5);
const kokoshnik = (k: Kit, { dir, stage }: TailorView) => {
  const cut = dir === "left" ? "left" : "round",
    side = cut === "left";
  return (
    tile(k, "crest", CREST[cut], WARE, {
      span: [64, 40, 136, 80],
      rim: 1.6,
      inner:
        line(CREST_EDGE[cut], WARE.glaze, 5, 0.85) +
        (dir === "up"
          ? ""
          : side
            ? laceFlake(81, 58, 10, WARE.pool) +
              laceFlake(102, 64, 5, WARE.glaze)
            : laceFlake(75, 59, 6, WARE.pool) +
              laceFlake(125, 59, 6, WARE.pool)) +
        gloss(side ? "M65 66Q66 56 72 47" : "M65 72Q66 63 74 57", 2),
    }) +
    (dir === "up"
      ? ""
      : group(
          goldFlake(12.6, 2.4) + stone(k, "eye", WARE, [0, 0], 4.4),
          side
            ? "translate(74 52) scale(.66 .92)"
            : `translate(100 50.6) scale(${0.86 + stage * 0.03})`,
        )) +
    (dir === "down" ? "" : swags(side)) +
    beads(
      side
        ? [
            [66, 47],
            [82, 34],
            [101, 53],
          ]
        : [
            [72, 51],
            [86, 44],
            [100, 36],
            [114, 44],
            [128, 51],
          ],
      2.2,
    ) +
    goldwork(k, "band", BAND[cut], [62, 66, 136, 84]) +
    beads(
      side
        ? [
            [76, 66.4],
            [92, 64],
            [108, 64.6],
            [124, 68.4],
          ]
        : [
            [72, 66.6],
            [86, 63.6],
            [100, 63],
            [114, 63.6],
            [128, 66.6],
          ],
      1.8,
    )
  );
};

/** Its halo, from Stage II; at III wider, with more stones. */
const HALO: Record<2 | 3, Halo> = {
  2: { x: 100, y: 15, rx: 28, ry: 3, light: WARE.light, ink: INK },
  3: { x: 100, y: 15, rx: 46, ry: 3, light: WARE.light, ink: INK },
};
const glory = (k: Kit, { dir, stage }: TailorView) => {
  const h = HALO[stage as 2 | 3];
  return group(
    halo(h, 3) +
      (stage < 3 ? [-0.66, 0, 0.66] : [-0.84, -0.48, 0, 0.48, 0.84])
        .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(h, t), t ? 2.6 : 3))
        .join(""),
    dir === "left" ? "translate(-4 0)" : "",
  );
};
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view;
  return {
    head: {
      ...(dir === "down" && { under: (k: Kit) => veil(k, dir) }),
      over: (k) =>
        (dir === "down" ? "" : veil(k, dir)) +
        kokoshnik(k, view) +
        (dir === "down"
          ? strand(140, 8) + mirrored(strand(140, 8))
          : dir === "left"
            ? strand(117, 5)
            : ""),
    },
    flame: {
      keep: "",
      ...(stage > 1 && { over: (k) => glory(k, view) }),
    },
  };
};
