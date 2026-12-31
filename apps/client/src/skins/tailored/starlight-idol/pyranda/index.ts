import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { foldedSleeves } from "../../folded-sleeves";
import { seam } from "../../folds";
import { capBill } from "../../stars-stripes/props/cap-bill";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { star } from "../../stars-stripes/props/star";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { neckChain } from "../props/neck-chain";
import { softGlow } from "../props/soft-glow";

const INK = "#170a1f";
const ORANGE = fabric("cotton", "#ffa92e", {
    light: "#ffe49a",
    deep: "#b45414",
  }),
  CREAM = fabric("cotton", "#fff4dc", { light: "#ffffff", deep: "#b99a8c" }),
  NAVY = fabric("cotton", "#2b2f3d", { light: "#8f98c0", deep: "#12141f" }),
  PINK = fabric("cotton", "#ff6fae", { light: "#ffd0e4", deep: "#a82c68" });
const GOLD = { lit: "#fff0a8", mid: "#f2c14e", deep: "#a8681a" };

/** Two stripes run down each sleeve, as on every track suit. */
const sleeves = foldedSleeves({
  cut: {
    fabric: ORANGE,
    ink: INK,
    ease: [3, 3.4, 3],
    worn: (spots) =>
      [-0.28, 0.28]
        .map((across) =>
          line(
            smooth(
              spots.map(({ x, y, half, dx, dy }) => [
                x - dy * half * across,
                y + dx * half * across,
              ]),
              false,
            ),
            CREAM.base,
            1.9,
          ),
        )
        .join(""),
    cuff: { fabric: NAVY, share: 0.16, line: NAVY.light },
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
/** A chestnut in gold: glossy, with its pale foot and its little tip. */
const chestnut =
  path(
    "M0 -9.4Q2 -6.6 7 -4.6Q10.4 -1 8.6 4Q6 8.6 0 8.6Q-6 8.6 -8.6 4Q-10.4 -1 -7 -4.6Q-2 -6.6 0 -9.4Z",
    "#a8552a",
  ) +
  flat("M-8.4 3.4Q0 -.6 8.4 3.4Q6 8.4 0 8.4Q-6 8.4 -8.4 3.4Z", "#eec894") +
  line("M-8.2 3.3Q0 -.6 8.2 3.3", "#6b2f14", 1.2) +
  line("M-5.6 -1.6Q-4.4 -4.4 -1.4 -5.4", "#ffd0a0", 1.8, 0.95);
const jacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  const ribs = on.level(156.4);
  return garment(k, dir, {
    cut: SHIRT,
    cloth: ORANGE,
    ink: INK,
    sewnOn: () =>
      yoke(on) +
      (dir === "up"
        ? sewn(
            flat(star(11.4), INK) + flat(star(9.2), CREAM.base),
            on.spot(0, 140),
          )
        : line(smooth(on.down(c, 112, 152), false), INK, 3.6) +
          `<path d="${smooth(on.down(c, 112, 152), false)}" fill="none" stroke="#e8edf4" stroke-width="2" stroke-dasharray="1.2 1.1"/>`) +
      line(ribs, NAVY.deep, 8.6) +
      line(ribs, NAVY.base, 6.8) +
      `<path d="${ribs}" fill="none" stroke="${NAVY.light}" stroke-width="6.8" stroke-dasharray=".7 2.8" opacity=".5"/>`,
  });
};
/** The top of the jacket is cream, piped in navy. */
const yoke = (on: Drape) =>
  flat(on.band(100, 124), CREAM.base) + line(on.level(124), NAVY.base, 2.2);
const CAP: CloseCap = {
  head: "pyranda",
  cloth: NAVY,
  brow: 64,
  nape: 70,
  top: 46,
  past: 1.8,
  worn: (_, { rib, round }, dir) =>
    (dir === "left" ? [-0.55, 0.1, 0.7] : [-0.6, 0, 0.6])
      .map((u) => seam(rib(u), NAVY, 1.3))
      .join("") +
    (dir === "up"
      ? ""
      : sewn(
          flat(star(7), INK) + flat(star(5.4), GOLD.mid),
          round.spot(dir === "left" ? -0.62 : 0, 57),
        )),
};
/** A snapback: a tall navy crown, its flat bill in pink. */
const cap = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 98 : 100;
  return (
    closeCap(k, dir, CAP) +
    capBill(k, dir, capPlaces(dir, CAP), { cloth: PINK, long: 20 }) +
    dot(x, 46, 3.4, 2.4, INK) +
    dot(x, 45.8, 2, 1.3, PINK.base)
  );
};

/**
 * Pyranda "Chestnut MC": quick with a rhyme, in an orange track suit and a
 * snapback, a chestnut on the thickest chain in town.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 6 },
  // Its chestnut is on the chain now.
  heldOff: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NAVY),
      ...sleeves(view),
      body: {
        over: (k) =>
          seat(k, dir, NAVY) +
          jacket(k, dir) +
          neckChain(SHIRT.on[sideOf(dir)], dir, {
            v: 130,
            wide: 3.6,
            tones: GOLD,
            ink: INK,
            pendant: softGlow(
              k,
              { r: 17, color: "#fff0a0" },
              group(chestnut, "scale(.98)"),
            ),
          }),
      },
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
