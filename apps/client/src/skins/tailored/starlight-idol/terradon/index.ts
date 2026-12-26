import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";

const INK = "#0e352c";
const YELLOW = fabric("cotton", "#f2b84a", {
    light: "#ffeaa0",
    deep: "#a86620",
  }),
  RIB = fabric("cotton", "#dd9a30", { light: "#ffd27a", deep: "#8a4e18" }),
  CHARCOAL = fabric("cotton", "#3a3f52", { light: "#98a3c4", deep: "#1a1d2c" }),
  NEON = fabric("cotton", "#4fff9a", { light: "#d8ffe6", deep: "#1b9c62" });
const PINK = "#ff4fd8",
  STEEL = "#dfe6f2";
const LONG = 0.7;
const { front, side, far } = ARM_POSES.terradon;
/** Two sizes too large, gathered into ribbing at the wrist. */
const sleeves = pairOfSleeves(
  {
    fabric: YELLOW,
    ink: INK,
    ease: [3.4, 4.6, 3],
    cuff: { fabric: RIB, share: 0.15, line: RIB.deep },
    crush: 0.95,
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** A mixtape on its chain: two reels behind a window, and a neon label. */
const cassette =
  path(
    "M-11 -7.4Q-11 -8.6 -9.8 -8.6H9.8Q11 -8.6 11 -7.4V7.4Q11 8.6 9.8 8.6H-9.8Q-11 8.6 -11 7.4Z",
    PINK,
    ' stroke-width="2"',
  ) +
  flat("M-8.8 -6.6H8.8V3.4H-8.8Z", "#fff6e2") +
  flat("M-8.8 -6.6H8.8V-4.2H-8.8Z", NEON.base) +
  flat("M-6.8 -2.8H6.8V2.2H-6.8Z", CHARCOAL.deep) +
  [-3.6, 3.6]
    .map((x) => dot(x, -0.3, 2, 2, "#ffffff") + dot(x, -0.3, 0.8, 0.8, INK))
    .join("") +
  flat("M-5.6 8.6L-4.4 5H4.4L5.6 8.6Z", "#b52a98");
const chain = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    half = dir === "left" ? 0.72 : 1,
    { x, y } = on.spot(c, 133);
  const d = `M${x - 17 * half} 110Q${x - 13 * half} 122 ${x} ${y - 7}Q${x + 13 * half} 122 ${x + 17 * half} 110`;
  return (
    line(d, INK, 4.8) +
    line(d, "#9aa6bd", 2.8) +
    `<path d="${d}" fill="none" stroke="${STEEL}" stroke-width="2.8" stroke-dasharray="2.2 1.4"/>` +
    sewn(cassette, on.spot(c, 133), 1.04)
  );
};
/** The hood, down: a thick roll round the neck, hanging in a point behind. */
const hood = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M68 108Q100 116 132 108Q135 120 124 129Q110 139 100 140Q90 139 76 129Q65 120 68 108Z",
      clothFill(k, "hood", YELLOW, [70, 112, 130, 136]),
      line("M75 116Q86 131 100 132Q114 131 125 116", YELLOW.deep, 2, 0.8) +
        line("M100 132V140", YELLOW.deep, 1.3, 0.8),
    );
  const [a, b] = dir === "left" ? [74, 112] : [70, 130],
    middle = dir === "left" ? 84 : 100;
  return k.form(
    `M${a} 106Q${a - 2} 117 ${middle - 9} 123Q${middle} 127 ${middle + 9} 123Q${b + 2} 117 ${b} 106Q${middle} 116 ${a} 106Z`,
    clothFill(k, "hood", YELLOW, [a, 110, b, 122]),
    line(`M${a + 3} 112Q${middle} 124 ${b - 3} 112`, YELLOW.deep, 1.7, 0.8),
    // In profile it goes on under the near sleeve.
    dir === "left"
      ? {
          outline: `M${a} 106Q${a - 2} 117 ${middle - 9} 123Q${middle} 127 ${middle + 9} 123`,
        }
      : {},
  );
};
const hoodie = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  const spot = (u: number, v: number) => {
    const { x, y } = on.spot(c + u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  /** One pocket right across the belly, a paw in from either side. */
  const pocket = () =>
    path(
      `M${spot(-0.3, 141)}L${spot(0.3, 141)}L${spot(0.5, 152)}L${spot(-0.5, 152)}Z`,
      YELLOW.base,
      ` stroke="${YELLOW.deep}" stroke-width="1.7"`,
    );
  const ribs = on.level(156.6);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: YELLOW,
      ink: INK,
      sewnOn: () =>
        (dir === "up" ? "" : pocket()) +
        line(ribs, RIB.deep, 9.6) +
        line(ribs, RIB.base, 7.8) +
        `<path d="${ribs}" fill="none" stroke="${RIB.deep}" stroke-width="7.8" stroke-dasharray=".9 2.8" opacity=".7"/>`,
    }) +
    hood(k, dir) +
    chain(on, dir)
  );
};
/** A bucket hat: soft crown and sloping brim cut in one, stitched round. */
const HAT: CloseCap = {
  head: "terradon",
  cloth: CHARCOAL,
  brow: 67,
  nape: 78,
  top: 40,
  past: 4.4,
  full: 0.62,
  worn: (_, { round }) =>
    line(round.level(57), NEON.deep, 7.6) +
    line(round.level(57), NEON.base, 6) +
    line(round.level(55.4), NEON.light, 1.2, 0.9) +
    [64, 68, 72]
      .map(
        (v) =>
          `<path d="${round.level(v)}" fill="none" stroke="${CHARCOAL.light}" stroke-width=".9" stroke-dasharray="2.4 2" opacity=".7"/>`,
      )
      .join(""),
};
/** A stripe of neon down the outside of each leg. */
const joggers = (dir: RedesignView) => {
  const legs = trousersOf(dir, CHARCOAL);
  const stripes =
    dir === "left"
      ? { legL: "", legR: "M112 152V171" }
      : { legL: "M73 152Q72 162 72.6 171", legR: "M127 152Q128 162 127.4 171" };
  const striped = (leg: "legL" | "legR") => ({
    over: (k: Kit) =>
      legs[leg]!.over!(k) +
      (stripes[leg] && line(stripes[leg], NEON.base, 2.6)),
  });
  return { legL: striped("legL"), legR: striped("legR") };
};

/**
 * Terradon "Street Beat": keeper of the corner's beat, in a hoodie two sizes
 * too large and a bucket hat, a mixtape on the chain.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...joggers(dir),
      ...sleeves(view),
      body: { over: (k) => seat(k, dir, CHARCOAL) + hoodie(k, dir) },
      flame: { keep: "", over: (k) => closeCap(k, dir, HAT) },
    };
  },
};
