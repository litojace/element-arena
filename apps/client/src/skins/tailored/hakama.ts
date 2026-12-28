import { flat, line, smooth, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import type { Drape } from "./drape";
import { clothFill, type Fabric } from "./fabric";
import { fading, fold, stitches } from "./folds";
import type { Kit } from "./types";

/**
 * Hakama: wide pleated trousers worn over a kimono or a jacket. Five deep
 * pleats fall from the waist in front and one behind; the sides are open at
 * the hip; a stiff board sits in the small of the back; and the ties go round
 * and are knotted in front.
 */
type Side = "front" | "side";
export interface Hakama {
  cloth: Fabric;
  ink: string;
  cut: Record<Side, string>;
  on: Record<Side, Drape>;
  /** From the ties down to the hem. */
  from: number;
  to: number;
  /** What shows in the opening at the hip. */
  under: string;
  /** Woven or dyed on the cloth, under its folds' shade. */
  worked?: (on: Drape, dir: RedesignView) => string;
}
/** Where the pleats fall, and which way each opens: their foot is wider. */
const PLEATS: Record<
  RedesignView,
  readonly (readonly [u: number, foot: number])[]
> = {
  down: [
    [-0.56, -0.68],
    [-0.28, -0.36],
    [0, 0.02],
    [0.28, 0.38],
    [0.56, 0.7],
  ],
  left: [
    [-0.72, -0.8],
    [-0.44, -0.54],
    [-0.16, -0.24],
    [0.62, 0.66],
  ],
  up: [
    [-0.5, -0.62],
    [0, 0],
    [0.5, 0.62],
  ],
};
/** The opening at the hip, in profile. */
const HIP = [0.14, 0.34] as const;

const pleats = (
  k: Kit,
  on: Drape,
  dir: RedesignView,
  { cloth, from, to }: Hakama,
) =>
  PLEATS[dir]
    .map(([top, foot], i) => {
      const run = [0, 0.5, 1].map((t): Pt => {
        const { x, y } = on.spot(
          top + (foot - top) * t,
          from + (to + 4 - from) * t,
        );
        return [x, y];
      });
      return fold(k, `pleat${i}`, run, foot > 0.01 ? 7 : -7, cloth, {
        depth: 0.8,
        crease: 1.5,
      });
    })
    .join("");
const hipOpening = (on: Drape, { from, cloth, under }: Hakama) => {
  const [a, b] = HIP,
    foot = on.spot((a + b) / 2, from + 13);
  const mouth = [on.spot(a, from - 1), on.spot(b, from - 1)];
  const d = `M${mouth[0].x} ${mouth[0].y}Q${foot.x - 1} ${foot.y - 5} ${foot.x} ${foot.y}Q${foot.x + 2} ${foot.y - 6} ${mouth[1].x} ${mouth[1].y}Z`;
  return flat(d, under) + line(d, cloth.deep, 1.3, 0.9);
};
/** The board at the back, its edges sewn. */
const board = (k: Kit, on: Drape, { cloth, from }: Hakama) => {
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const d = `M${at(-0.3, from - 9.4)}L${at(0.3, from - 9.4)}L${at(0.48, from + 1)}L${at(-0.48, from + 1)}Z`;
  return k.form(
    d,
    clothFill(k, "board", cloth, [84, from - 10, 116, from + 2]),
    stitches(
      `M${at(-0.26, from - 7.6)}L${at(0.26, from - 7.6)}L${at(0.41, from - 0.8)}M${at(-0.26, from - 7.6)}L${at(-0.41, from - 0.8)}`,
      cloth.light,
      0.8,
      1.8,
    ),
  );
};
const knot = (k: Kit, { cloth }: Hakama, [x, y]: Pt, narrow: number) => {
  const n = (v: number) => +v.toFixed(1),
    at = (dx: number, dy: number) => `${n(x + dx * narrow)} ${n(y + dy)}`;
  const fill = clothFill(k, "tie", cloth, [x - 9, y - 4, x + 9, y + 6]);
  return (
    // Two ends hang from a flat bow.
    k.form(
      `M${at(-3, 1)}L${at(-6, 13)}L${at(-1.6, 14)}L${at(0, 2)}Z`,
      fill,
      "",
    ) +
    k.form(
      `M${at(0, 2)}L${at(2.4, 15)}L${at(6.6, 13.6)}L${at(3, 1)}Z`,
      fill,
      "",
    ) +
    k.form(
      `M${at(0, -1)}Q${at(-5, -5.4)} ${at(-9.6, -3.6)}Q${at(-10.6, 0.6)} ${at(-9, 3.6)}Q${at(-5, 4.4)} ${at(0, 1.6)}Q${at(5, 4.4)} ${at(9, 3.6)}Q${at(10.6, 0.6)} ${at(9.6, -3.6)}Q${at(5, -5.4)} ${at(0, -1)}Z`,
      fill,
      line(
        `M${at(-8, 0)}L${at(-2, 0.4)}M${at(2, 0.4)}L${at(8, 0)}`,
        cloth.deep,
        1.1,
        0.8,
      ),
    ) +
    k.form(
      `M${at(-2.4, -2.8)}H${n(x + 2.4 * narrow)}V${y + 3.4}H${n(x - 2.4 * narrow)}Z`,
      fill,
      "",
    )
  );
};
const KNOT: Record<"down" | "left", readonly [u: number, narrow: number]> = {
  down: [0, 1],
  left: [-0.72, 0.62],
};

export const hakama = (k: Kit, dir: RedesignView, made: Hakama) => {
  const side: Side = dir === "left" ? "side" : "front",
    { cloth, cut, from, to, ink, worked } = made,
    on = made.on[side];
  const skirt = k.form(
    cut[side],
    clothFill(k, "hakama", cloth, [68, 146, 134, 160]),
    (worked?.(on, dir) ?? "") +
      pleats(k, on, dir, made) +
      (dir === "left" ? hipOpening(on, made) : "") +
      line(on.level(to - 1.4), cloth.deep, 1, 0.6) +
      fading(
        k,
        "hakamafar",
        on.down(0.99, from, to + 4),
        12,
        cloth.deep,
        0.5,
        true,
      ),
  );
  const ties =
    line(on.level(from), ink, 6.6) +
    line(on.level(from), cloth.base, 3.8) +
    line(smooth(on.along(from - 0.9), false), cloth.light, 1, 0.6);
  if (dir === "up") return skirt + ties + board(k, on, made);
  const [u, narrow] = KNOT[dir],
    { x, y } = on.spot(u, from + 0.6);
  return skirt + ties + knot(k, made, [x, y], narrow);
};
