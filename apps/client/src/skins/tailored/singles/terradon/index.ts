import { flat, group, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { strawHat } from "../../alma-mexicana/props/straw-hat";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { stitches } from "../../folds";
import { standCollar, zipFlap } from "../../grand-prix/props/race-suit";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { geode } from "./geode";

const INK = "#2a1f3a";
const CANVAS = fabric("cotton", "#b3aca6", {
    light: "#efe9de",
    deep: "#6a5f6c",
  }),
  LEATHER = fabric("cotton", "#8a5636", { light: "#d9a273", deep: "#4a2a1e" }),
  SLATE = fabric("cotton", "#4c4660", { light: "#8f88ac", deep: "#2a2438" });

const LONG = 0.6;
const { front, side } = ARM_POSES.terradon;
const sleeves = pairOfSleeves(
  {
    fabric: CANVAS,
    ink: INK,
    ease: [3, 3.6, 3.6],
    cuff: { fabric: LEATHER, share: 0.2, line: LEATHER.light },
  },
  { front: endingAt(front, LONG), near: endingAt(side, LONG) },
);
const BRASS = { lit: "#fff0b0", base: "#e6ac3c" };
/** The strap over its chest, from one shoulder down to the other hip. */
const strap = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const run = dir === "left" ? [-0.98, 0.5] : [-0.72, 0.8];
  const at = Array.from({ length: 7 }, (_, i) => {
    const t = i / 6,
      { x, y } = on.spot(run[0]! + (run[1]! - run[0]!) * t, 112 + 42 * t);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  const d = `M${at.join("L")}`;
  const buckle = on.spot(run[0]! + (run[1]! - run[0]!) * 0.46, 112 + 42 * 0.46);
  return (
    line(d, INK, 10) +
    line(d, LEATHER.base, 7) +
    stitches(d, LEATHER.light, 1) +
    sewn(
      group(
        path("M-6 -6.4H6V6.4H-6Z", BRASS.base, ' stroke-width="1.7"') +
          flat("M-3 -3.4H3V3.4H-3Z", LEATHER.deep) +
          line("M-4.6 -5H3", BRASS.lit, 1.3) +
          line("M0 -4.6V4", BRASS.lit, 1.6),
        "rotate(38)",
      ),
      buckle,
    )
  );
};
const pocket = (on: Drape, u: number) =>
  sewn(
    path("M-8 -6H8V6Q0 8 -8 6Z", CANVAS.base, ' stroke-width="1.5"') +
      path(
        "M-8.6 -7H8.6V-2.4Q0 1 -8.6 -2.4Z",
        LEATHER.base,
        ' stroke-width="1.5"',
      ) +
      line("M-6.4 -5.4H5", LEATHER.light, 1, 0.8),
    on.spot(u, 146),
  );
const jacket = (k: Kit, dir: RedesignView) =>
  seat(k, dir, SLATE) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: CANVAS,
    ink: INK,
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        zipFlap(on, dir, CANVAS, [116, 160]) +
        (dir === "up" ? "" : pocket(on, dir === "left" ? -0.06 : -0.52)) +
        (dir === "down" ? pocket(on, c + 0.52) : "") +
        stitches(on.level(154), CANVAS.deep, 1) +
        strap(on, dir)
      );
    },
  }) +
  standCollar(k, dir, LEATHER, false);
/** A soft canvas hat with a way out for its sprout. */
const hat = (k: Kit, dir: RedesignView) =>
  strawHat(k, dir, {
    head: "terradon",
    straw: CANVAS,
    y: 63,
    brim: 9,
    crown: 14,
    cut: [0.72, 0.93],
    dome: 5,
    band: { cloth: LEATHER, wide: 5 },
    plaited: false,
  });

/** Terradon "Geode": plain rock outside; it went caving, and came home split open. */
export const GEODE: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SLATE),
      ...sleeves(view),
      body: { over: (k) => jacket(k, dir) },
      wings: { over: (k) => geode(k, dir) },
      flame: { over: (k) => hat(k, dir) },
    };
  },
};
