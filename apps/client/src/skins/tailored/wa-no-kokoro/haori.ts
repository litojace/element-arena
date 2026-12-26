import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { collarBand } from "../collar-band";
import { crossedFront } from "../crossed-front";
import { drape, type Drape } from "../drape";
import { twistedCord } from "../edging";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold, headShade, hem, seam } from "../folds";
import type { Hakama } from "../hakama";
import type { Kit, TailorView } from "../types";

/**
 * A haori: a coat to the thigh that is never closed, only held together by a
 * cord. It is worn over a kimono, whose crossed front shows between its two.
 */
export type Side = "front" | "side";
export const sideOf = (dir: RedesignView): Side =>
  dir === "left" ? "side" : "front";
/** As most of the plush bodies wear it. */
const HAORI: Record<Side, string> = {
  front:
    "M85 105Q77 111 73.6 121Q69.6 133 68 146L66 158Q83 163.4 100 163.4Q117 163.4 134 158L132 146Q130.4 133 126.4 121Q123 111 115 105Z",
  side: "M87 105Q80 111 76 121.6Q72.6 133 71 146L69 158Q85 163.4 102 163.4Q119 163.4 135 158L132 146Q130.6 131 124 120.6Q120 111 113 105Z",
};
const KIMONO: Record<Side, string> = {
  front:
    "M85 106Q78 112 75 121Q71 132 70.4 148H129.6Q129 132 125 121Q122 112 115 106Z",
  side: "M87 106Q81 112 77.4 121.6Q74 132 73.4 148H129.6Q128.6 131 122.6 120.6Q119 112 113 106Z",
};
/** The body they are both laid round. */
export const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 81, 119, 4],
    [121, 74.4, 125.6, 5],
    [146, 69.6, 130.4, 5.4],
    [169, 64.4, 135.6, 5],
  ]),
  side: drape([
    [108, 84, 116, 4],
    [121, 77, 123.4, 5],
    [146, 72.6, 130.4, 5.4],
    [169, 66, 136.4, 5],
  ]),
};
/** How far round each front of the haori reaches, at the neck and the hem. */
const OPEN = {
  down: [
    [-0.4, -0.44],
    [0.4, 0.44],
  ],
  left: [
    [-0.9, -0.93],
    [-0.16, -0.24],
  ],
} as const;
/** How a haori is cut: its outline, the body under it, and how far down it hangs. */
export interface HaoriFit {
  cut: Record<Side, string>;
  on: Record<Side, Drape>;
  hem: number;
}
const USUAL: HaoriFit = { cut: HAORI, on: ROUND, hem: 158 };
const edge = (on: Drape, hem: number, [top, foot]: readonly [number, number]) =>
  [0, 0.35, 0.7, 1].map((t): Pt => {
    const { x, y } = on.spot(top + (foot - top) * t, 107 + (hem + 2 - 107) * t);
    return [x, y];
  });
/** All but what lies between its two edges. */
const besides = (left: readonly Pt[], right: readonly Pt[]) =>
  `${smooth(left, false)}V190H20V90Z${smooth(right, false)}V190H180V90Z`;
/** The cord that holds it: two strands, tied in a knot with short tassels. */
const heldBy = (
  left: Pt,
  right: Pt,
  ink: string,
  [lit, deep]: readonly [string, string],
) => {
  const mid: Pt = [(left[0] + right[0]) / 2, Math.max(left[1], right[1]) + 3.4],
    [x, y] = mid;
  return (
    twistedCord([left, mid, right], 2.6, [lit, deep, ink], 9) +
    line(
      `M${x - 1.4} ${y}L${x - 3} ${y + 8}M${x + 1.4} ${y}L${x + 3} ${y + 8}`,
      ink,
      4,
    ) +
    line(
      `M${x - 1.4} ${y}L${x - 3} ${y + 8}M${x + 1.4} ${y}L${x + 3} ${y + 8}`,
      lit,
      2.2,
    ) +
    path(
      `M${x - 2.8} ${y - 2.4}H${x + 2.8}V${y + 2.4}H${x - 2.8}Z`,
      lit,
      ' stroke-width="1.4"',
    )
  );
};
export interface Haori {
  cloth: Fabric;
  ink: string;
  shade: readonly [number, number];
  /** The cord's strands: the light one and the deep one. */
  cord: readonly [string, string];
  /** Dyed or woven on it, under its folds. */
  worn?: (on: Drape, dir: RedesignView) => string;
  /** Sewn on last, over its seams: what the back shows. */
  emblem?: (on: Drape, dir: RedesignView) => string;
  /** Another cloth for the band down its fronts. */
  band?: Fabric;
  /** For a body of another shape. */
  fit?: HaoriFit;
}
export const haori = (
  k: Kit,
  dir: RedesignView,
  { cloth, ink, shade, cord, worn, emblem, band = cloth, fit = USUAL }: Haori,
) => {
  const side = sideOf(dir),
    on = fit.on[side],
    foot = fit.hem + 4;
  const coat = k.form(
    fit.cut[side],
    clothFill(k, "haori", cloth, [70, 118, 130, 146]),
    (worn?.(on, dir) ?? "") +
      fold(k, "h0", on.down(0.74, 122, foot), 6, cloth, { depth: 0.6 }) +
      (dir === "left"
        ? fold(k, "h1", on.down(0.3, 130, foot), 5, cloth, { depth: 0.5 })
        : fold(k, "h1", on.down(-0.74, 122, foot), -5, cloth, { depth: 0.5 })) +
      (dir === "up" ? seam(on.down(0, 108, foot), cloth, 1.1) : "") +
      (emblem?.(on, dir) ?? "") +
      hem(on.level(fit.hem - 0.6), cloth, cloth.base, cloth.light, 1.6) +
      fading(k, "haorifar", on.down(1, 108, foot), 12, cloth.deep, 0.6, true) +
      headShade(k, cloth, shade),
  );
  if (dir === "up") return coat;
  const [left, right] = OPEN[dir].map((way) => edge(on, fit.hem, way));
  const front = (name: string, run: readonly Pt[], bare = false) =>
    collarBand(k, name, run, {
      cloth: band,
      on: cloth,
      edge: ink,
      bare,
      wide: 5.6,
      worked: (lineAt) => line(lineAt(-0.12), band.light, 0.9, 0.7),
    });
  const tie = (u: readonly [number, number]): Pt => {
    const { x, y } = on.spot(u[0], 130);
    return [x, y];
  };
  return (
    k.cut(coat, besides(left, right)) +
    // In profile the far one is the chest's own edge.
    front("haoriL", left, dir === "left") +
    front("haoriR", right) +
    heldBy(tie(OPEN[dir][0]), tie(OPEN[dir][1]), ink, cord)
  );
};

/** The kimono under it, down to the waist: nothing of it shows from behind. */
export interface UnderKimono {
  cloth: Fabric;
  neck: string;
  /** A line along its collar band. */
  piping: string;
  ink: string;
  shade: readonly [number, number];
}
export const underKimono = (
  k: Kit,
  { dir, facing }: Pick<TailorView, "dir" | "facing">,
  { cloth, neck, piping, ink, shade }: UnderKimono,
) =>
  facing === "up"
    ? ""
    : k.form(
        KIMONO[sideOf(dir)],
        clothFill(k, "kimono", cloth, [74, 120, 126, 140]),
        crossedFront(k, facing, {
          neck,
          shade: ink,
          band: {
            cloth,
            on: cloth,
            worked: (lineAt) => line(lineAt(0.36), piping, 1.1),
          },
        }) + headShade(k, cloth, shade),
        { outline: "" },
      );

/** The hakama worn under it, cut to spread past its hem; its cloth is the dress's own. */
export const HAKAMA_UNDER: Pick<Hakama, "cut" | "on" | "from" | "to"> = {
  cut: {
    front:
      "M71 141Q100 149 129 141Q132 154 135.6 167Q118 173.6 100 173.6Q82 173.6 64.4 167Q68 154 71 141Z",
    side: "M73.6 141Q100 149 129.6 141Q133 154 136.4 167Q118 173.4 101 173.4Q83 173.4 66 167Q70 154 73.6 141Z",
  },
  on: ROUND,
  from: 143,
  to: 168,
};
/** What the haori's hem lays on it. */
export const hemShade = (dir: RedesignView, { deep }: Fabric) =>
  flat(ROUND[sideOf(dir)].band(USUAL.hem - 4, USUAL.hem + 6), deep, 0.4);
