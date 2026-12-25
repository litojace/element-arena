import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { TODAY_FIGURE } from "../../../../champion-redesign/plush/soft";
import type { Drape } from "../../drape";
import { openShoulders, shoulderCloth } from "../../bodice";
import { clothFill, fabric, type Fabric } from "../../fabric";
import { fading, fold, headShade, hem, seam } from "../../folds";
import { lit } from "../../glow";
import type { Kit, Piece, TailorView } from "../../types";

/**
 * The áo dài: a stand collar, raglan sleeves whose seams run from the collar
 * to the armpit, a row of small buttons along the one on the wearer's right,
 * a fitted waist, and below it two long panels, front and back, slit from the
 * waist so that the wide silk trousers show between them at each side.
 */
/** Tidefin's outline in this skin. */
export const INK = "#4a1430";
export const BLUE = fabric("silk", "#2f7fb8", {
    light: "#9fdcf5",
    deep: "#163a78",
  }),
  /** The same silk with the light off it. */
  FAR = { ...BLUE, light: BLUE.base },
  VIOLET = fabric("silk", "#9a57b8", { light: "#ecc9fa", deep: "#4a1f6e" }),
  PEARL = fabric("silk", "#f6ecd8", { light: "#ffffff", deep: "#a98fae" });
export const GOLD = "#f2c14e",
  GOLD_LIT = "#fff0b0",
  GOLD_DEEP = "#8f5b14";

interface PanelCut {
  shape: string;
  /** Where the cloth lies, for what is embroidered on it. */
  on: Drape;
  /** Its foot, from its left corner to its right one. */
  foot: readonly Pt[];
  /** The slit edges, from the waist down. */
  slits: readonly (readonly Pt[])[];
  folds: readonly (readonly [readonly Pt[], number, number])[];
  /** How far round each side the embroidery reaches. */
  reach: readonly [number, number];
}
export interface DressCut {
  front: PanelCut;
  /** In profile the slit parts the two panels: the front one, then the back one. */
  side: readonly [PanelCut, PanelCut];
  back: PanelCut;
  /** The back panel, where it is seen past the front one. */
  behind: PanelCut;
}

// -------------------------------------------------------------- Embroidery
/**
 * Rows of fish scales in gold thread, climbing from the foot and thinning out.
 * In the light every other row, in the paler thread, shimmers like a river.
 */
export const scales = (
  { on, reach: [from, to] }: PanelCut,
  foot: number,
  { rows = 5, wide = 7.4, shaded = false } = {},
) =>
  Array.from({ length: rows }, (_, row) => {
    const v = foot - row * 3.9;
    const { x: left } = on.spot(-0.98, v),
      { x: right } = on.spot(0.98, v),
      step = (wide * 4) / (Math.PI * (right - left));
    const count = Math.floor((to - from) / step);
    const arcs = Array.from({ length: count }, (_, i) => {
      const u = from + (i + (row % 2 ? 1 : 0.5)) * step;
      if (u > to) return "";
      const w = wide / 2;
      return smooth(
        on.onto(
          [
            [-w, -2.6],
            [-w * 0.72, 1],
            [0, 2.4],
            [w * 0.72, 1],
            [w, -2.6],
          ],
          u,
          v,
        ),
        false,
      );
    }).join("");
    const strength = +(1 - row * 0.17).toFixed(2);
    const thread = line(arcs, row % 2 ? GOLD : GOLD_LIT, 1.2, strength);
    return (
      line(arcs, GOLD_DEEP, 2.2, +(strength * 0.4).toFixed(2)) +
      (shaded || row % 2 ? thread : lit(thread, GOLD_LIT, "chase"))
    );
  }).join("");
/** Small pearl buttons down the seam that closes the dress. */
const buttons = (places: readonly Pt[]) =>
  places
    .map(
      ([x, y]) =>
        dot(x + 0.5, y + 0.8, 1.7, 1.7, BLUE.deep, 0.8) +
        dot(x, y, 1.6, 1.6, GOLD) +
        dot(x - 0.4, y - 0.5, 0.6, 0.6, "#ffffff", 0.95),
    )
    .join("");
/** The collar: a stiff band that stands round the neck, piped in gold. */
const standCollar = (k: Kit, side: boolean, cloth: Fabric) => {
  const [l, r] = side ? [83, 113] : [86, 114];
  const d = `M${l} 111Q${(l + r) / 2} 119 ${r} 111L${r + 1.4} 118Q${(l + r) / 2} 127 ${l - 1.4} 118Z`;
  return k.form(
    d,
    clothFill(k, "collar", cloth, [l, 114, r, 120]),
    line(`M${l - 1.4} 117.6Q${(l + r) / 2} 126.4 ${r + 1.4} 117.6`, GOLD, 3),
  );
};

export const panel = (
  k: Kit,
  name: string,
  { shape, foot, slits, folds }: PanelCut,
  cloth: Fabric,
  span: readonly [number, number, number, number],
  worn: string,
  /** The rest of its outline, where one edge runs on under another piece. */
  outline = shape,
) =>
  k.form(
    shape,
    clothFill(k, `${name}silk`, cloth, span),
    folds
      .map(([points, width, depth], i) =>
        fold(k, `${name}${i}`, points, width, cloth, { depth }),
      )
      .join("") +
      worn +
      slits
        .map((slit) => hem(smooth(slit, false), cloth, GOLD, GOLD_LIT, 1.1))
        .join("") +
      hem(smooth(foot, false), cloth, GOLD, GOLD_LIT, 1.6),
    { outline },
  );

/** The seam from the collar to the wearer's right armpit, and its buttons. */
const closing = () => {
  const run: Pt[] = [
    [97.6, 120],
    [90, 130],
    [81, 142],
  ];
  return (
    seam(run, BLUE, 1.4) +
    buttons([
      [94.6, 124.6],
      [90, 130.6],
      [85.4, 136.6],
    ])
  );
};

interface DressStyle {
  cut: DressCut;
  /** What is worn over a panel, inside its edge (in profile the back one is 1). */
  worn?: (panel: number) => string;
}
/** The dress in one view: on the body, over the trousers. */
export const dress =
  (dir: TailorView["dir"], { cut, worn }: DressStyle): Piece =>
  (k) => {
    if (dir === "left") {
      const [front, back] = cut.side;
      return (
        panel(
          k,
          "b",
          back,
          BLUE,
          [98, 120, 136, 146],
          scales(back, 166) +
            (worn?.(1) ?? "") +
            fading(
              k,
              "far",
              [
                [126, 112],
                [131, 142],
                [142, 170],
              ],
              -9,
              BLUE.deep,
              0.55,
              true,
            ) +
            headShade(k, BLUE),
        ) +
        panel(
          k,
          "f",
          front,
          BLUE,
          [70, 122, 108, 140],
          scales(front, 166) + (worn?.(0) ?? "") + headShade(k, BLUE),
          front.shape.replace(/L106 128L104 108Z$/, ""),
        ) +
        standCollar(k, true, BLUE)
      );
    }
    const back = dir === "up",
      cloth = back ? cut.back : cut.front,
      { outline, ends } = openShoulders(cloth.shape, INK);
    return (
      panel(
        k,
        "f",
        cloth,
        BLUE,
        [72, 120, 128, 146],
        fading(
          k,
          "far",
          [
            [128, 112],
            [127, 142],
            [128, 172],
          ],
          -11,
          BLUE.deep,
          0.5,
          true,
        ) +
          shoulderCloth(k, BLUE) +
          scales(cloth, 166.6) +
          (back ? seam(cloth.on.down(0, 118, 141), BLUE, 1.2) : closing()) +
          (worn?.(0) ?? "") +
          headShade(k, BLUE),
        outline,
      ) +
      ends +
      standCollar(k, false, BLUE)
    );
  };
/** The back panel, seen past the front one: as richly sewn, and in its shade. */
export const panelBehind =
  (cut: PanelCut): Piece =>
  (k) =>
    panel(
      k,
      "far",
      cut,
      FAR,
      [64, 150, 134, 166],
      scales(cut, 163.4, { rows: 4, shaded: true }) +
        flat(cut.shape, BLUE.deep, 0.2),
    );
/**
 * What the slits and the fitted waist leave of the body, on the body's own
 * shape: the dress's sides, turned away, and the trousers' seat below them.
 */
export const underDress =
  (side: boolean): Piece =>
  (k) =>
    k.form(
      TODAY_FIGURE.body[side ? "side" : "front"],
      BLUE.deep,
      path(
        "M60 147H140V172H60Z",
        clothFill(k, "seat", PEARL, [68, 150, 132, 162]),
        ' stroke="none"',
      ) +
        fading(
          k,
          "seatshade",
          [
            [60, 146],
            [100, 146],
            [140, 146],
          ],
          -14,
          PEARL.deep,
          0.75,
          true,
        ),
      { outline: "" },
    );
/** One leg of the wide silk trousers. */
export const trouser =
  (x: number, half = 17.4): Piece =>
  (k) =>
    k.form(
      `M${x - half + 3} 142H${x + half - 3}Q${x + half} 158 ${x + half} 171.4Q${x} 175.6 ${x - half} 171.4Q${x - half} 158 ${x - half + 3} 142Z`,
      clothFill(k, "leg", PEARL, [x - half, 158, x + half, 166]),
      fold(
        k,
        "c1",
        [
          [x - half * 0.55, 144],
          [x - half * 0.5, 158],
          [x - half * 0.7, 174],
        ],
        4,
        PEARL,
        { depth: 0.55 },
      ) +
        fold(
          k,
          "c2",
          [
            [x + half * 0.5, 144],
            [x + half * 0.45, 158],
            [x + half * 0.62, 174],
          ],
          5,
          PEARL,
          { depth: 0.6 },
        ) +
        line(`M${x - half} 169Q${x} 173.4 ${x + half} 169`, PEARL.deep, 1, 0.6),
    );
