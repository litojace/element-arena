import { clothFront, edgeOn } from "../../props/edge-on";
import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { ASIDE, stickInPaw } from "../../alma-mexicana/held";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { belt } from "../props/belt";
import { frontOf } from "../props/open-vest";
import { seat } from "../props/seat";

const INK = "#443c21";
const KHAKI = fabric("cotton", "#dcc391", {
    light: "#fff2cc",
    deep: "#98794a",
  }),
  OLIVE = fabric("cotton", "#6f7d45", { light: "#bccb86", deep: "#3c4726" }),
  GREEN = fabric("cotton", "#2f8a4e", { light: "#9be2a0", deep: "#124a2c" }),
  FELT = fabric("cotton", "#a9743c", { light: "#e8bb7c", deep: "#5f3b1a" }),
  LEATHER = fabric("cotton", "#6b3f1e", { light: "#c08a52", deep: "#38200e" });
const BRASS = "#ffc94d";
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#d5e1cc", mid: "#ccc6a0", deep: "#c5b27f", ink: INK },
  claws: "#fbf1d6",
};
const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: KHAKI,
    ink: INK,
    ease: [2.6, 3, 3.6],
    cuff: { fabric: KHAKI, share: 0.2, line: GREEN.base },
  },
  { front, side, long: 0.6 },
);
/** A leaf of our own: no park's or service's badge. */
const LEAF = "M0 7Q-7 3 -5 -3Q-3 -8 0 -10Q3 -8 5 -3Q7 3 0 7Z";
const leaf =
  path(LEAF, "#58b85c", ' stroke-width="1.6"') +
  line("M0 8V-6M0 2L-3 -1M0 2L3 -1", "#1d6b38", 1.1);
const pocket =
  path("M-7 -5.6H7V6Q0 9 -7 6Z", KHAKI.base, ' stroke-width="1.5"') +
  path("M-7.6 -6.4H7.6V-2L0 1.6L-7.6 -2Z", KHAKI.light, ' stroke-width="1.5"') +
  dot(0, -1.6, 1.2, 1.2, LEATHER.base);
const shirt = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return garment(k, dir, {
    cut: SHIRT,
    cloth: KHAKI,
    ink: INK,
    backSeam: true,
    sewnOn: () =>
      (dir === "up"
        ? line(on.level(124), KHAKI.deep, 1.6)
        : seam(on.down(c, 122, 150), KHAKI, 1.4) +
          (dir === "left" ? [0.02] : [-0.58, 0.58])
            .map((u) => sewn(pocket, on.spot(u, 136), 0.94))
            .join("")) +
      belt(on, dir, {
        v: 151,
        wide: 5.4,
        leather: LEATHER,
        ink: INK,
        below: { fill: OLIVE.base, to: 166 },
        buckle: path("M-4.4 -3.8H4.4V3.8H-4.4Z", BRASS, ' stroke-width="1.6"'),
      }),
  });
};
/** Field glasses hung before the chest on their strap. */
const glasses = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    { x, y } = on.spot(c, 138),
    half = dir === "left" ? 0.7 : 1;
  const straps = `M${x - 15 * half} 116Q${x - 12 * half} 130 ${x - 7 * half} ${y - 5}M${x + 15 * half} 116Q${x + 12 * half} 130 ${x + 7 * half} ${y - 5}`;
  const barrel = (way: 1 | -1) =>
    group(
      path(
        "M-4 -8H4L6 4Q6.4 8 0 8Q-6.4 8 -6 4Z",
        "#4a4436",
        ' stroke-width="1.8"',
      ) +
        line("M-2.4 -5L-3.4 3", "#a89c7c", 1.4) +
        dot(0, 5, 4.4, 2.4, "#8fdcf0") +
        dot(-1.4, 4.4, 1.3, 0.7, "#ffffff"),
      `translate(${way * 6.4} 0)`,
    );
  return (
    line(straps, INK, 4) +
    line(straps, LEATHER.light, 2) +
    group(
      path("M-4 -4H4V2H-4Z", BRASS, ' stroke-width="1.6"') +
        barrel(-1) +
        barrel(1),
      `translate(${x} ${y}) scale(${half} 1)`,
    )
  );
};
/** A hiking staff of peeled wood, bound in leather where it is held. */
/** In profile it leans well forward, under the long nose. */
const STAFF = {
  ...ASIDE,
  left: { ...ASIDE.left, foot: [77.9, 152.5], top: [11, 100.2] },
} satisfies typeof ASIDE;
const staff = stickInPaw(
  "staff",
  PAW,
  (_, long) => {
    const wood = `M0 0Q1.4 ${-long * 0.4} -.8 ${-long * 0.7}Q-1.4 ${-long * 0.9} 0 ${-long}`;
    return (
      line(wood, INK, 9.4) +
      line(wood, "#b57a42", 6.4) +
      line(
        `M-1.4 -4Q0 ${-long * 0.4} -2.2 ${-long * 0.7}L-1.6 ${-long + 3}`,
        "#f0c186",
        1.8,
      ) +
      line(`M1 -30L2.4 -34M0 -56L-1.6 -60`, "#6f421d", 1.6) +
      line(`M0 ${-long + 13}V${-long + 7}`, INK, 10.6) +
      line(`M0 ${-long + 12.4}V${-long + 7.6}`, GREEN.base, 8) +
      dot(0, -long, 6.4, 6, INK) +
      dot(0, -long, 4.8, 4.4, "#c98d50") +
      dot(-1.4, -long - 1.4, 1.5, 1.1, "#ffe2b0") +
      line("M0 1V-3", INK, 10) +
      line("M0 .6V-2.6", "#8a8f98", 7)
    );
  },
  STAFF,
);
/** Flat in the brim, its crown pinched to a peak. */
const HAT: StrawHat = {
  head: "pangrove",
  straw: FELT,
  y: 62,
  brim: 20,
  crown: 28,
  cut: [0.4, 0.86],
  dome: 5,
  plaited: false,
  band: { cloth: LEATHER, wide: 6 },
  worn: (_, on, dir) => {
    const { x, y } = on.spot(dir === "left" ? -0.3 : 0, 36);
    return (
      line(
        `M${x - 9} ${y}Q${x - 6} ${y + 6} ${x - 9} ${y + 13}M${x + 9} ${y}Q${x + 6} ${y + 6} ${x + 9} ${y + 13}`,
        FELT.deep,
        2.4,
        0.7,
      ) +
      (dir === "up"
        ? ""
        : dir === "left"
          ? edgeOn(clothFront(on, 55), {
              shape: LEAF,
              wall: "#1d6b38",
              face: leaf,
              deep: 1.4,
              wide: 0.52,
            })
          : sewn(leaf, on.spot(0, 55), 0.94))
    );
  },
};

/**
 * Pangrove "Park Ranger": keeper of the big trees, in khaki and a flat-brimmed
 * hat, a walking staff in its paw.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, OLIVE),
      ...holding(sleeves(view), staff(view)),
      body: {
        over: (k) =>
          seat(k, dir, OLIVE) +
          shirt(k, dir) +
          glasses(SHIRT.on[sideOf(dir)], dir) +
          neckKerchief(k, dir, GREEN, GREEN.light),
      },
      flame: { keep: "", over: (k) => strawHat(k, dir, HAT) },
    };
  },
};
