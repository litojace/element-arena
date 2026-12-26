import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { stitches } from "../../folds";
import { strip } from "../../grand-prix/props/panel";
import { standCollar } from "../../grand-prix/props/race-suit";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { bonsai } from "./bonsai";

const INK = "#33301e";
const INDIGO = fabric("cotton", "#4c6288", {
    light: "#aabfe0",
    deep: "#293852",
  }),
  CANVAS = fabric("hemp", "#ddd0ab", { light: "#fbf5df", deep: "#9a8a5e" }),
  LEATHER = fabric("cotton", "#8a5a34", { light: "#cf9d6c", deep: "#4e2f18" });

const LONG = 0.58;
const { front, side } = ARM_POSES.mossloth;
const sleeves = pairOfSleeves(
  {
    fabric: INDIGO,
    ink: INK,
    ease: [2.6, 3.2, 3.8],
    cuff: { fabric: CANVAS, share: 0.18, line: CANVAS.deep },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
  },
);
const WAIST = 143;
/** A half apron from the belt, its foot a hand above the hem. */
const apron = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    round: readonly [number, number] = [Math.max(-1, c - 0.6), c + 0.6],
    d = strip(on, round, [WAIST, 162]);
  return (
    path(d, CANVAS.base, ` stroke="${INK}" stroke-width="1.8"`) +
    flat(
      strip(on, [round[0], round[0] + 0.2], [WAIST, 162]),
      CANVAS.light,
      0.7,
    ) +
    stitches(on.level(154, ...round), CANVAS.deep, 1)
  );
};
/** Small bonsai shears in a leather loop, points down; they hang from (0, 0). */
const shears =
  line("M-2 9L2.4 20M2 9L-2.4 20", INK, 5) +
  line("M-2 9L2.4 20M2 9L-2.4 20", "#dfe6ec", 2.6) +
  `<ellipse cx="-4.4" cy="2.4" rx="3.6" ry="5" fill="none" stroke="${INK}" stroke-width="4.6"/><ellipse cx="4.4" cy="2.4" rx="3.6" ry="5" fill="none" stroke="${INK}" stroke-width="4.6"/><ellipse cx="-4.4" cy="2.4" rx="3.6" ry="5" fill="none" stroke="#c65a4a" stroke-width="2.2"/><ellipse cx="4.4" cy="2.4" rx="3.6" ry="5" fill="none" stroke="#c65a4a" stroke-width="2.2"/>` +
  dot(0, 10, 2.4, 2.4, INK) +
  dot(0, 10, 1.3, 1.3, "#ffffff");
const SHEARS: Record<RedesignView, string> = {
  down: "translate(122 146) scale(.84)",
  left: "translate(119 146) scale(.84)",
  up: "translate(78 146) scale(.84)",
};
const clothes = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  // Its two fronts cross, one line over the other.
  const cross = (from: number, to: number) => {
    const a = on.spot(from, 108),
      b = on.spot(to, WAIST);
    return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 3} ${b.x} ${b.y}`;
  };
  const lapels =
    dir === "up" ? "" : cross(c - 0.5, c + 0.24) + cross(c + 0.5, c - 0.24);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: INDIGO,
      ink: INK,
      sewnOn: () =>
        line(lapels, INK, 7) +
        line(lapels, CANVAS.base, 4.6) +
        (dir === "up"
          ? line(smooth(on.down(0, 112, 158), false), INDIGO.deep, 1.8)
          : "") +
        apron(on, dir),
    }) +
    line(on.level(WAIST), INK, 7) +
    line(on.level(WAIST), LEATHER.base, 4.6) +
    line(on.level(WAIST - 1.2), LEATHER.light, 1, 0.8) +
    standCollar(k, dir, CANVAS, false) +
    group(shears, SHEARS[dir])
  );
};

/** Mossloth "Bonsai Keeper": forty years on one tree, and it is nearly done. */
export const BONSAI_KEEPER: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, INDIGO),
      ...sleeves(view),
      body: { over: (k) => seatOf(k, dir, INDIGO) + clothes(k, dir) },
      flame: {
        keep: "",
        over: (k) =>
          group(
            bonsai(k),
            dir === "up"
              ? "translate(100 55) scale(-.79 .79)"
              : `translate(${dir === "left" ? 99 : 100} 55) scale(.79)`,
          ),
      },
    };
  },
};
