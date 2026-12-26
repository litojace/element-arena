import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import {
  dahlia,
  marigold,
  ROSE,
  SUN,
  VIOLET,
  WHITE as DAISY,
} from "../../alma-mexicana/props/flowers";
import { vihuela, type Vihuela } from "../../alma-mexicana/props/vihuela";
import { wreath } from "../../alma-mexicana/props/wreath";
import { fabric } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { fringe } from "../props/fringe";
import { frontOf, openVest } from "../props/open-vest";
import { seat } from "../props/seat";

const INK = "#2d1430";
const PINK = fabric("cotton", "#ff9ccb", { light: "#ffe0ef", deep: "#b84c8c" }),
  SUEDE = fabric("hemp", "#b8733c", { light: "#f0b878", deep: "#6a3a18" }),
  FRINGE = fabric("hemp", "#d99a5a", { light: "#ffdca4", deep: "#8a5226" }),
  DENIM = fabric("cotton", "#5877c4", { light: "#b4ccff", deep: "#2c3d7c" });
/** The dyes, from one arm of the swirl to the next. */
const DYES = ["#ffd84a", "#ff8f3c", "#ff4f8f", "#a45cf0", "#3fa8f5", "#48cf86"];

/** Tie-dye: arms of color that turn outward from where the cloth was wound. */
const swirl = (x: number, y: number, far: number) => {
  const turn = (a: number, back = false) => {
    const run = Array.from({ length: 9 }, (_, i): Pt => {
      const t = i / 8,
        r = far * t ** 1.2,
        at = a + t * 2.3;
      return [x + Math.cos(at) * r, y + Math.sin(at) * r];
    });
    return (back ? run.reverse() : run)
      .map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`)
      .join("L");
  };
  const step = (2 * Math.PI) / 12;
  return Array.from({ length: 12 }, (_, i) =>
    flat(
      `M${turn(i * step)}L${turn((i + 1.04) * step, true)}Z`,
      DYES[i % DYES.length],
    ),
  ).join("");
};
const { front, side } = ARM_POSES.mossloth;
const LONG = 0.6;
/** Rings of the same dyes round each sleeve. */
const sleeves = pairOfSleeves(
  {
    fabric: PINK,
    ink: INK,
    ease: [2.6, 3.2, 4.4],
    cuff: { fabric: PINK, share: 0.12, line: "#ffffff" },
    worn: (spots) =>
      [1, 3, 5, 7, 9]
        .map((i, n) => {
          const { x, y, half, dx, dy } = spots[i],
            w = half + 5;
          return line(
            `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`,
            DYES[n],
            3.4,
            0.85,
          );
        })
        .join(""),
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
  },
);
const HEM = 141;
const clothes = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir),
    { x, y } = on.spot(c, 132);
  const hems: (readonly [number, number])[] =
    dir === "up"
      ? [[-0.94, 0.94]]
      : [
          [-0.94, c - 0.52],
          [c + 0.52, 0.94],
        ];
  return (
    seat(k, dir, DENIM) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: PINK,
      ink: INK,
      woven: () => swirl(x, y, 70),
    }) +
    openVest(k, dir, on, {
      cloth: SUEDE,
      hem: HEM,
      gap: [0.3, 0.48],
      edge: SUEDE.light,
    }) +
    hems
      .filter(([a, b]) => b - a > 0.12)
      .map(([a, b]) =>
        fringe(on.along(HEM - 2, a, b), {
          cloth: FRINGE,
          long: 13,
          count: Math.max(2, Math.round((b - a) * 8)),
        }),
      )
      .join("")
  );
};
/** Flared from the knee, a band of flowers' color at the hem. */
const bellBottoms = (dir: RedesignView): TailoredLayers => {
  const legs = trousersOf(dir, DENIM),
    [left, right] = dir === "left" ? [88, 112] : [83, 117];
  const flared = (name: "legL" | "legR", x: number) => ({
    over: (k: Kit) =>
      legs[name]!.over!(k) +
      line(`M${x - 13.4} 167.4Q${x} 171 ${x + 13.4} 167.4`, "#ffd84a", 3) +
      line(`M${x - 13.4} 164.4Q${x} 168 ${x + 13.4} 164.4`, "#ff4f8f", 1.6),
  });
  return { legL: flared("legL", left), legR: flared("legR", right) };
};
/** Before the belly, its neck up to the wearer's left. */
const GUITAR: Record<RedesignView, Omit<Vihuela, "ink">> = {
  down: { at: [93, 146], points: -22, size: 1.16 },
  left: { at: [84, 147], points: 197, size: 1.06, seen: 0.76 },
  up: { at: [104, 148], points: 200, size: 1.16 },
};
const guitar = (k: Kit, dir: RedesignView) =>
  slungProp("guitar", vihuela(k, { ...GUITAR[dir], ink: INK }));
const STRAP: Record<RedesignView, string> = {
  down: "M84 108Q74 122 76 142",
  left: "M98 108Q104 126 96 144",
  up: "M84 108Q108 122 128 144",
};
const strap = (dir: RedesignView) =>
  line(STRAP[dir], INK, 6) +
  line(STRAP[dir], "#8f55e6", 3.8) +
  `<path d="${STRAP[dir]}" fill="none" stroke="#ffd84a" stroke-width="1.6" stroke-dasharray="1.6 2.4"/>`;
const crown = (k: Kit, dir: RedesignView) =>
  wreath(dir, {
    ring: { head: "mossloth", brow: 67, nape: 74, tall: 5, thick: 1.4 },
    ink: INK,
    green: "#4fae5a",
    flowers: [
      dahlia(k, DAISY),
      marigold(k, SUN),
      dahlia(k, ROSE),
      marigold(k, VIOLET),
    ],
    size: 0.8,
  });

/**
 * Mossloth "Woodstock Folk": a singer of the summer of peace in tie-dye and
 * fringe, flowers round its head and an old guitar on its strap.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...bellBottoms(dir),
      ...sleeves(view),
      body: {
        // From behind only the guitar's neck shows, past the elbow.
        ...(dir === "up" && { under: (k: Kit) => guitar(k, dir) }),
        over: (k) =>
          clothes(k, dir) + strap(dir) + (dir === "up" ? "" : guitar(k, dir)),
      },
      head: { over: (k) => crown(k, dir) },
      flame: { keep: "" },
    };
  },
};
