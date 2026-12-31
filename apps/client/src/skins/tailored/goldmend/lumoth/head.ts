import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { petalShape } from "../../vestment/petals";
import { beads, gloss, goldwork, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { veil } from "../../vestment/veil";
import { candle, INK, LEAF, WARE } from "./ware";

/**
 * A crown of candles, as the ones that are worn on the darkest morning of the
 * year: a wreath of porcelain leaves on a gold ring, candles burning in it,
 * and a short veil of leaf-green silk behind.
 */
const RING = {
  round:
    "M56 73Q74 59.6 100 59.6Q126 59.6 144 73L141 82Q124 70 100 70Q76 70 59 82Z",
  left: "M57 76Q72 61 98 60Q126 60.4 144 76L141.4 85Q124 71.6 98 70.4Q76 71 60.4 84.6Z",
};
type Leaf = readonly [...Pt, turn: number];
const LEAVES: Record<"round" | "left", readonly Leaf[]> = {
  round: [
    [60, 75, 132],
    [140, 75, -132],
    [69, 69, 118],
    [131, 69, -118],
    [80, 65.4, 106],
    [120, 65.4, -106],
    [92, 63.6, 96],
    [108, 63.6, -96],
  ],
  left: [
    [60, 77, 130],
    [139, 74, -128],
    [68, 70.4, 118],
    [128, 68, -116],
    [79, 66, 106],
    [115, 64.6, -104],
  ],
};
const leaf = (k: Kit, name: string, [x, y, turn]: Leaf) =>
  group(
    tile(k, `${name}a`, petalShape(4.6, 15), WARE, {
      span: [-4, 0, 5, 15],
      rim: 1,
      colored: true,
      inner: gloss("M-1.4 2V9", 1.2),
    }),
    `translate(${x} ${y}) rotate(${turn - 34 * Math.sign(turn)})`,
  ) +
  group(
    tile(k, `${name}b`, petalShape(4.6, 14), WARE, {
      span: [-4, 0, 5, 14],
      rim: 1,
      inner: line("M0 1V10", WARE.glaze, 1.6),
    }),
    `translate(${x} ${y + 3}) rotate(${turn - 78 * Math.sign(turn)})`,
  );
/** Its candles: one on each side of the middle one, taller at each stage. */
const candles = (k: Kit, dir: TailorView["dir"], stage: number) => {
  const tall = 9.4 + stage * 1.5,
    row: readonly (readonly [...Pt, number])[] =
      dir === "left"
        ? [
            [124, 65, tall - 3],
            [76, 65.6, tall - 1],
            [100, 62, tall + 0.6],
          ]
        : [
            [70, 67.6, tall - 3],
            [130, 67.6, tall - 3],
            [84, 63.4, tall],
            [116, 63.4, tall],
            [100, 61.6, tall + 1.4],
          ];
  return row
    .map(([x, y, long], i) =>
      candle(k, `can${i}`, `translate(${x} ${y})`, long, 4.4),
    )
    .join("");
};
const wreath = (k: Kit, { dir, stage }: TailorView) => {
  const cut = dir === "left" ? "left" : "round";
  return (
    candles(k, dir, stage) +
    goldwork(k, "ring", RING[cut], [62, 60, 138, 80]) +
    LEAVES[cut].map((one, i) => leaf(k, `lf${i}`, one)).join("") +
    (dir === "up"
      ? beads([[100, 65]], 2.6)
      : stone(k, "gem", WARE, [dir === "left" ? 97 : 100, 65.4], 4.6))
  );
};
/** The light it carries, worked down its back. */
const TAPER =
  group(
    flat(petalShape(9, 34), "#fff6df", 0.95),
    "translate(100 118) rotate(180)",
  ) +
  group(
    flat(petalShape(4.6, 18), "#ffd66b"),
    "translate(100 114) rotate(180)",
  ) +
  line("M78 112Q88 122 100 122Q112 122 122 112", "#ffe58a", 2);
/** Its halo, from Stage II: over the flames, inside its two lights. */
const HALO: Record<2 | 3, Halo> = {
  2: { x: 100, y: 18, rx: 21, ry: 4, light: WARE.light, ink: INK },
  3: { x: 100, y: 18, rx: 27, ry: 4.2, light: WARE.light, ink: INK },
};
const glory = (k: Kit, { dir, stage }: TailorView) => {
  const h = HALO[stage as 2 | 3];
  return group(
    halo(h, 3.4) +
      (stage < 3 ? [0] : [-0.76, 0, 0.76])
        .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(h, t), 2.4))
        .join(""),
    dir === "left" ? "translate(-7 0)" : "",
  );
};
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view;
  return {
    head: {
      ...(dir === "up" && { keep: "" }),
      over: (k) =>
        (dir === "down"
          ? ""
          : veil(k, dir, {
              silk: LEAF,
              edge: "#fff6df",
              light: WARE.light,
              worked: TAPER,
            })) + wreath(k, view),
    },
    flame: {
      keep: "",
      ...(stage > 1 && { over: (k) => glory(k, view) }),
    },
  };
};
