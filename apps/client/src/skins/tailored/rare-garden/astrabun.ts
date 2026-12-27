import type { RedesignView } from "../../../champion-redesign/registry";
import { SHIRT, sideOf } from "../alma-mexicana/garment";
import { wreath } from "../alma-mexicana/props/wreath";
import { sewn } from "../drape";
import { fabric } from "../fabric";
import { dungarees } from "../neon-campus/props/dungarees";
import { FRONT } from "../nova-vanguard/kit/cuts";
import { seat } from "../stars-stripes/props/seat";
import { trousersOf } from "../trousers";
import type { Kit, TailoredCostume } from "../types";
import { cloverFlower, cloverLeaf } from "./kit/clover";

const INK = "#2e5a2a";
const LINEN = fabric("cotton", "#4f9f4a", {
  light: "#b6e08a",
  deep: "#266236",
});
const overalls = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    seat(k, dir, LINEN) +
    dungarees(k, on, dir, {
      cloth: LINEN,
      thread: "#e6f4a8",
      button: "#fff3a0",
    }) +
    (dir === "up"
      ? ""
      : sewn(
          `<g transform="translate(0 1)">${cloverLeaf(INK, "#a6e07a", 4)}</g>`,
          on.spot(FRONT[dir], 141),
          0.6,
        ))
  );
};
const FLOWERS = [
  cloverFlower(INK),
  cloverLeaf(INK, "#5fb84f"),
  cloverFlower(INK),
  cloverLeaf(INK, "#8fd46a"),
];

/**
 * Astrabun "Clover": linen overalls the green of the meadow, a four-leaf find
 * sewn on the bib, and a crown of clover it made itself.
 */
export const ASTRABUN: TailoredCostume = {
  ownCrest: true,
  bareArms: true,
  dress: ({ dir }) => ({
    ...trousersOf(dir, LINEN, true),
    body: { over: (k) => overalls(k, dir) },
    flame: {
      keep: "",
      over: () =>
        wreath(dir, {
          ring: { head: "astrabun", brow: 66, nape: 68, tall: 4, thick: 1.6 },
          ink: INK,
          green: "#4f9f4a",
          flowers: FLOWERS,
          size: 0.84,
        }),
    },
  }),
};
