import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { sash } from "../../hua-yun/sash";
import { LONG } from "../../hua-yun/middle-jacket";
import { flapOverTail, WHOLE } from "../../over-tail/flap";
import type { Kit } from "../../types";
import { CREAM, GILT, GOLD, TURQUOISE } from "../metal";
import { tunic } from "../tunic";
import { FLAME, INK, ROBE } from "./cloth";

/**
 * A prince's long carnelian robe girt with gold, its hem two rows of feathers
 * the color of fire, tip downward.
 */
const feathers = (on: Drape, from: number, long: number, shift: number) => {
  const count = 9,
    half = 1 / count,
    p = (u: number, v: number) => {
      const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    };
  const row = (wide: number, reach: number) =>
    Array.from({ length: count + 1 }, (_, i) => {
      const u = -1 + (i * 2) / count + shift,
        w = half * wide;
      return `M${p(u - w, from - 2)}Q${p(u - w * 1.25, from + reach * 0.62)} ${p(u, from + reach)}Q${p(u + w * 1.25, from + reach * 0.62)} ${p(u + w, from - 2)}Z`;
    }).join("");
  const quills = Array.from({ length: count + 1 }, (_, i) => {
    const u = -1 + (i * 2) / count + shift;
    return `M${p(u, from)}L${p(u, from + long * 0.7)}`;
  }).join("");
  return (
    flat(row(1, long), FLAME.tip) +
    line(row(1, long), ROBE.deep, 1.4, 0.95) +
    flat(row(0.66, long * 0.76), FLAME.middle) +
    flat(row(0.36, long * 0.5), FLAME.root) +
    line(quills, FLAME.glow, 0.9, 0.9)
  );
};
const goldBand = (on: Drape) =>
  line(on.level(150.4), ROBE.deep, 4.8, 0.7) +
  line(on.level(150), GOLD.base, 3) +
  line(on.level(149.4), GOLD.lit, 0.9, 0.9);
/** The kilt's apron behind: the same feathers from a gold band, over its tail. */
export const FEATHERS_FALL = flapOverTail({
  top: 148.6,
  foot: 165,
  out: WHOLE,
  wide: [19.4, 21],
  cut: "round",
  cloth: ROBE,
  worn: (_, on, edge) =>
    feathers(on, 157.4, 12, 1 / 9) +
    feathers(on, 151, 12, 0) +
    line(edge, GOLD.deep, 4.6) +
    line(edge, GOLD.base, 3) +
    line(edge, GOLD.lit, 0.9, 0.9),
});
export const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: ROBE,
    ink: INK,
    cut: LONG,
    foot: 166,
    worn: (_, on) => {
      cloth = on;
      return (
        feathers(on, 157, 12.4, 1 / 9) + feathers(on, 151, 12, 0) + goldBand(on)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, { cloth: GILT, from: 137, to: 144, tip: TURQUOISE })
  );
};
export const COLLAR = {
  rows: [TURQUOISE, CREAM, "#2450b8"],
  drops: "#ff7a3a",
  ink: INK,
  weight: TURQUOISE,
};
