import {
  dot,
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { hungFromPaw } from "../../alma-mexicana/held";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { sewn } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { flapOverTail } from "../../over-tail/flap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { belt } from "../props/belt";
import { fringe } from "../props/fringe";
import { frontOf, openVest } from "../props/open-vest";
import { seat } from "../props/seat";
import { star } from "../props/star";
import { westernHat, type WesternHat } from "../props/western-hat";

const INK = "#3f260a";
const CREAM = fabric("cotton", "#fff1d2", {
    light: "#ffffff",
    deep: "#c09a72",
  }),
  SUEDE = fabric("hemp", "#8c4a1e", { light: "#dc9552", deep: "#4a220c" }),
  FRINGE = fabric("hemp", "#c98545", { light: "#ffd29a", deep: "#7a4218" }),
  JEANS = fabric("cotton", "#3f69ad", { light: "#a0c6f5", deep: "#1f3566" }),
  BLUE = fabric("cotton", "#2f74c8", { light: "#9cd0ff", deep: "#143a78" }),
  STRAP = fabric("cotton", "#5a2c12", { light: "#b5723e", deep: "#321607" }),
  FELT = fabric("cotton", "#f3dfb4", { light: "#fffaea", deep: "#b48a56" });
const GOLD = { lit: "#fff3b4", mid: "#ffc53a", deep: "#a8641a" },
  ROPE = { lit: "#fff0c2", mid: "#e2b566", deep: "#97642a" };
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#dadbd9", mid: "#e0c09c", deep: "#e5a96a", ink: INK },
};
const { front, side } = ARM_POSES.coilemur;
/** Turned up above the coils it wears on its arms. */
const sleeves = sleevesPawOut(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.4, 2.8, 3.2],
    cuff: { fabric: BLUE, share: 0.24, line: BLUE.light },
  },
  { front, side, long: 0.38 },
);
/** A lasso, coiled: three turns of rope, its honda and the loose end. */
const lasso = () => {
  const turn = (x: number, y: number, rx: number, ry: number) => {
    const ring = (color: string, wide: number, dash = "") =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${color}" stroke-width="${wide}"${dash}/>`;
    return (
      ring(INK, 5.2) +
      ring(ROPE.mid, 3) +
      ring(ROPE.deep, 3, ' stroke-dasharray="1 2.6"')
    );
  };
  const end = "M5 1Q13 8 11 20Q10 25 13 29";
  return (
    turn(2.6, 13, 9.6, 14.4) +
    turn(-2.4, 13.6, 10, 14.6) +
    turn(0, 13, 9, 13.4) +
    line(end, INK, 5) +
    line(end, ROPE.mid, 2.9) +
    line(
      "M11 13.6L13.6 15.4M10 19L12.4 20.6M10.8 24.8L13.4 25",
      ROPE.deep,
      1.1,
    ) +
    dot(13, 29.6, 3, 3, INK) +
    dot(13, 29.4, 1.8, 1.8, ROPE.lit)
  );
};
const carried = hungFromPaw("lasso", PAW, lasso, {
  down: { at: [60.5, 136.9], wrist: [72.5, 125.9] },
  left: { at: [62.8, 137], wrist: [76.8, 127] },
  up: { at: [139.5, 136.9], wrist: [127.5, 125.9] },
});
/** The trophy buckle: a wide oval, roped round, a star on it. */
const buckle =
  dot(0, 0, 10.6, 7.8, INK) +
  dot(0, 0, 9, 6.2, GOLD.deep) +
  `<ellipse rx="8.2" ry="5.4" fill="${GOLD.mid}" stroke="${GOLD.lit}" stroke-width="1.2" stroke-dasharray="1.6 1"/>` +
  flat(star(4.4), "#ffffff");
const BELT = { v: 149, wide: 6, leather: STRAP, ink: INK };
/** A second row of the vest's fringe, long, from a suede yoke on the belt. */
const OVER_TAIL = flapOverTail({
  top: 150,
  out: [82, 153.6],
  foot: 157.4,
  wide: [16.6, 18],
  cloth: SUEDE,
  worn: (_, on) => line(on.level(156), GOLD.mid, 1.5),
  belt: { art: () => belt(SHIRT.on.front, "up", BELT), at: [151.2, 158.6] },
  hungBy: (_, on) =>
    fringe(on.along(157.8, -1, 1), { cloth: FRINGE, long: 11.4, count: 9 }) +
    line(on.level(157.8), GOLD.deep, 2.6) +
    line(on.level(157.6), GOLD.mid, 1.3),
});
const clothes = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  // The pointed yoke of a western shirt, piped in blue, behind.
  const yoke = smooth(
    [-1, -0.5, 0, 0.5, 1].map((u): Pt => {
      const { x, y } = on.spot(u, Math.abs(u) === 0.5 ? 131 : 125);
      return [x, y];
    }),
    false,
  );
  const HEM = 137;
  const hems: (readonly [number, number])[] =
    dir === "up"
      ? [[-0.94, 0.94]]
      : [
          [-0.94, c - 0.4],
          [c + 0.4, 0.94],
        ];
  return (
    seat(k, dir, JEANS) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: CREAM,
      ink: INK,
      sewnOn: () =>
        (dir === "up"
          ? ""
          : seam(on.down(c, 124, 146), CREAM, 1.4) +
            [131, 138]
              .map((v) =>
                sewn(
                  dot(0, 0, 2.1, 2.1, BLUE.deep) +
                    dot(0, 0, 1.4, 1.4, "#ffffff"),
                  on.spot(c, v),
                ),
              )
              .join("")) +
        belt(on, dir, {
          ...BELT,
          below: { fill: JEANS.base, to: 166 },
        }),
    }) +
    openVest(k, dir, on, {
      cloth: SUEDE,
      hem: HEM,
      gap: [0.2, 0.36],
      edge: SUEDE.light,
      sewnOn: () =>
        dir === "up"
          ? line(yoke, SUEDE.deep, 4) +
            line(yoke, GOLD.mid, 1.6) +
            sewn(flat(star(6), GOLD.mid), on.spot(0, 119))
          : "",
    }) +
    hems
      .filter(([a, b]) => b - a > 0.12)
      .map(([a, b]) =>
        fringe(on.along(HEM - 2, a, b), {
          cloth: FRINGE,
          long: 13.6,
          count: Math.max(2, Math.round((b - a) * 8)),
        }),
      )
      .join("") +
    (dir === "up" ? "" : sewn(buckle, on.spot(c, 149))) +
    neckKerchief(k, dir, BLUE)
  );
};
const HAT: WesternHat = {
  head: "coilemur",
  felt: FELT,
  y: 63,
  brim: 16,
  crown: 25,
  band: { cloth: SUEDE, wide: 6 },
  // A barred feather in the band.
  worn: (_, on, dir) => {
    const quill = "M0 4Q-6.6 -8 -1 -24Q7 -12 3 3Z";
    return sewn(
      group(
        line(quill, INK, 4) +
          flat(quill, "#e8963c") +
          line("M-3 -6L4 -4M-3 -12L4 -10M-2 -18L2.6 -16", "#6b2f10", 2) +
          line("M1.4 3Q-.6 -8 -.8 -20", "#ffe9c0", 1.1),
        "rotate(14)",
      ),
      on.spot(
        dir === "up" ? -0.55 : dir === "left" ? 0.3 : 0.55,
        dir === "left" ? 55 : 58,
      ),
    );
  },
};

/**
 * Coilemur "Rodeo Rider": a champion of the arena in a fringed vest, its
 * trophy on the belt and the lasso coiled in its paw.
 */
export const COILEMUR: TailoredCostume = {
  overTail: OVER_TAIL,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, JEANS),
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => westernHat(k, dir, HAT) },
    };
  },
};
