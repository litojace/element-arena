import { flat, line, smooth, type Pt } from "../../../champion-redesign/kit";
import { HEADS } from "../../../champion-redesign/plush/base";
import type { RedesignView } from "../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../fabric";
import { flying } from "../ribbon";
import type { Kit } from "../types";
import { browRun } from "./circlet";

/**
 * A square of linen drawn over the crown of the head and tied at the nape: its
 * folds, and any stripes, run from the brow back to the knot.
 */
export interface HeadCloth {
  cloth: Fabric;
  ink: string;
  /** Printed along it: every other fold in another color. */
  stripe?: string;
  /** The band folded back along the brow. */
  band?: Fabric;
  lift?: number;
  /** How thick it lies on the head. */
  thick?: number;
  /** Its two ends hang from the knot. */
  tied?: boolean;
}
/** The head's outline in each view, grown by that much, `up` over the top. */
export const headGrown = (dir: RedesignView, by: number, up = by) => {
  const wider = 1 + by / 43,
    taller = 1 + up / 36;
  return HEADS[dir === "left" ? "muzzle" : "front"].replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) =>
      `${+(98 + (+x - 98) * wider).toFixed(1)} ${+(90 + (+y - 90) * taller).toFixed(1)}`,
  );
};
/** Where the folds gather, and where they start from. */
const GATHERED: Record<RedesignView, { knot: Pt; from: readonly Pt[] }> = {
  down: {
    knot: [100, 22],
    from: [
      [52, 84],
      [64, 78],
      [76, 74],
      [88, 71],
      [100, 70],
      [112, 71],
      [124, 74],
      [136, 78],
      [148, 84],
    ],
  },
  left: {
    knot: [141, 82],
    from: [
      [54, 78],
      [55, 66],
      [64, 55],
      [78, 47],
      [94, 43],
      [110, 43],
      [125, 48],
      [137, 57],
    ],
  },
  up: {
    knot: [100, 86],
    from: [
      [50, 76],
      [52, 62],
      [62, 50],
      [79, 43],
      [100, 41],
      [121, 43],
      [138, 50],
      [148, 62],
      [150, 76],
    ],
  },
};
const ENDS: Partial<Record<RedesignView, readonly (readonly Pt[])[]>> = {
  left: [
    [
      [142, 84],
      [149, 93],
      [152, 107],
    ],
    [
      [141, 84],
      [144, 97],
      [143, 112],
    ],
  ],
  up: [
    [
      [100, 87],
      [93, 98],
      [90, 112],
    ],
    [
      [100, 87],
      [107, 99],
      [110, 115],
    ],
  ],
};
const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
export const headCloth = (
  k: Kit,
  dir: RedesignView,
  {
    cloth,
    ink,
    stripe,
    band = cloth,
    lift = 0,
    thick = 1.6,
    tied = true,
  }: HeadCloth,
) => {
  const run = browRun(dir, lift),
    d = smooth(run, false),
    // From the brow's line up over the crown; from behind down to the nape.
    region = `${d}V10H20V${run[0][1]}Z`,
    { knot, from } = GATHERED[dir],
    [kx, ky] = [knot[0], knot[1] - lift];
  /** A fold from its start to the knot, bowed over the round of the head. */
  const mid = ([x, y]: Pt): Pt => [
    (x + kx) / 2 + (dir === "left" ? -2 : (x - 100) * 0.2),
    (y + ky) / 2 - (dir === "down" ? 0 : 7),
  ];
  const wedges = from
    .slice(0, -1)
    .map((a, i) => {
      const b = from[i + 1];
      return i % 2
        ? ""
        : `M${p(a)}Q${p(mid(a))} ${p([kx, ky])}Q${p(mid(b))} ${p(b)}Z`;
    })
    .join("");
  const creases = from
    .map((a) => `M${p(a)}Q${p(mid(a))} ${p([kx, ky])}`)
    .join("");
  const ends = tied ? (ENDS[dir] ?? []) : [];
  return (
    ends
      .map((end, i) =>
        flying(
          k,
          `clothend${i}`,
          end.map(([x, y]): Pt => [x, y - lift]),
          [4, 8.6],
          stripe ? band : cloth,
        ),
      )
      .join("") +
    k.cut(flat(region, ink) + line(d, ink, 9.6), headGrown(dir, thick + 1.7)) +
    k.cut(
      flat(region, clothFill(k, "headcloth", cloth, [58, 48, 146, 80])) +
        k.cut(
          (stripe ? flat(wedges, stripe) : "") +
            line(creases, cloth.deep, 1.2, 0.7),
          region,
        ) +
        flat(
          region,
          k.radial(
            "headclothlight",
            [80, 44, 74],
            [
              [0, "#ffffff", 0.42],
              [0.4, "#ffffff", 0],
              [0.66, cloth.deep, 0],
              [1, cloth.deep, 0.55],
            ],
          ),
        ) +
        // The folded band, its shade on the cloth above it.
        `<g transform="translate(0 -3)">${line(d, cloth.deep, 7.4, 0.5)}</g>` +
        line(d, band.base, 6.6) +
        `<g transform="translate(0 2)">${line(d, band.deep, 2.2, 0.55)}</g>` +
        `<g transform="translate(0 -2)">${line(d, band.light, 1.3, 0.8)}</g>`,
      headGrown(dir, thick),
    ) +
    (tied && dir !== "down" ? headKnot(k, [kx, ky + 1], band) : "")
  );
};
const headKnot = (k: Kit, [x, y]: Pt, cloth: Fabric) =>
  k.form(
    `M${x - 5.4} ${y - 4.6}Q${x} ${y - 7} ${x + 5.4} ${y - 4.6}Q${x + 7} ${y} ${x + 5.4} ${y + 4.6}Q${x} ${y + 7} ${x - 5.4} ${y + 4.6}Q${x - 7} ${y} ${x - 5.4} ${y - 4.6}Z`,
    clothFill(k, "headknot", cloth, [x - 6, y - 6, x + 6, y + 6]),
    line(
      `M${x - 2} ${y - 5}Q${x + 0.4} ${y} ${x - 2} ${y + 5}M${x + 2} ${y - 5}Q${x + 4} ${y} ${x + 2} ${y + 5}`,
      cloth.deep,
      1,
      0.7,
    ),
  );
