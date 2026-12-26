import { flat, group, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { clothFill, fabric } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { openHelmet } from "../props/open-helmet";
import { plate, strip } from "../props/panel";
import { softGlow } from "../props/soft-glow";

const INK = "#4f2d17";
const OLIVE = fabric("cotton", "#6f8040", {
    light: "#c9d88a",
    deep: "#3a4620",
  }),
  ORANGE = fabric("cotton", "#ff9a2e", { light: "#ffdc96", deep: "#c4561a" }),
  EARTH = fabric("cotton", "#5a4030", { light: "#a9866a", deep: "#2e1c14" });

const LONG = 0.6;
const { front, side } = ARM_POSES.terradon;
const sleeves = pairOfSleeves(
  {
    fabric: OLIVE,
    ink: INK,
    ease: [3, 3.4, 3.4],
    cuff: { fabric: ORANGE, share: 0.2, line: ORANGE.light },
  },
  { front: endingAt(front, LONG), near: endingAt(side, LONG) },
);
/** The roost guard: one molded shell before and behind, three slots for air. */
const guard = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir),
    half = dir === "left" ? 0.56 : 0.72;
  const shell = (name: string, u: number, wide: number) => {
    const d = plate(on, [u - wide, u + wide], [117, 148]);
    /** The air slots, with a warm lamp behind the shell. */
    const slot = (v: number, share: number) =>
      line(on.level(v, u - wide * share, u + wide * share), ORANGE.deep, 4.6) +
      line(
        on.level(v + 0.5, u - wide * share, u + wide * share),
        "#fff0a0",
        2.4,
      );
    return k.form(
      d,
      clothFill(k, name, ORANGE, [76, 118, 126, 146]),
      line(d, ORANGE.deep, 5, 0.5) +
        softGlow(k, name, "#fff0a0", [on.spot(u, 136).x, 136, 19], 0.9) +
        slot(130, 0.62) +
        slot(136.6, 0.5) +
        slot(143, 0.36) +
        line(
          on.level(121, u - wide * 0.6, u + wide * 0.1),
          "#ffffff",
          2.4,
          0.75,
        ),
    );
  };
  const straps = (dir === "left" ? [0.1] : [-0.9, 0.9])
    .map((u) => flat(strip(on, [u - 0.12, u + 0.12], [126, 138]), EARTH.base))
    .join("");
  return (
    straps +
    (dir === "left" ? shell("back", 0.86, 0.34) : "") +
    shell("shell", c, half)
  );
};
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, EARTH) +
  garment(k, dir, { cut: SHIRT, cloth: OLIVE, ink: INK }) +
  guard(k, dir);
/** Its own sprig of green, through the crown: a leaf leans, so it turns over behind. */
const sprig = (dir: RedesignView) =>
  group(
    path("M0 2Q-10 -2 -9 -13Q1 -11 0 2Z", "#8fce58", ' stroke-width="1.9"') +
      path("M0 2Q-1 -10 10 -14Q13 -2 0 2Z", "#8fce58", ' stroke-width="1.9"') +
      line("M0 1Q-4 -5 -6 -9M0 1Q4 -6 8 -10", "#e2f8a8", 1.1),
    dir === "up" ? "translate(98 40) scale(-1 1)" : "translate(102 40)",
  );
/** The long peak of an off-road helmet, against sun and mud. */
const peak = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const fill = clothFill(
    k,
    "peak",
    ORANGE,
    dir === "left" ? [34, 42, 100, 62] : [62, 46, 138, 64],
  );
  return dir === "left"
    ? k.form(
        "M104 47Q84 40.6 66 46.6L36 48.4Q30.6 50.4 33.4 55.4Q48 60.4 66 63.4Q88 65 106 56Z",
        fill,
        line("M100 50Q82 45 66 50L40 51.6", ORANGE.light, 2, 0.9) +
          line("M72 57.6L88 55.4M54 56.6L64 57", ORANGE.deep, 2.4),
      )
    : k.form(
        "M58.6 63Q58 53 70 49Q100 38.6 130 49Q142 53 141.4 63Q139 69.4 130 65.4Q100 56.6 70 65.4Q61 69.4 58.6 63Z",
        fill,
        line("M66 56.4Q100 43 134 56.4", ORANGE.light, 2.2, 0.9) +
          line("M80 57.4L90 54.8M120 57.4L110 54.8", ORANGE.deep, 2.6) +
          line("M62 65Q100 52 138 65", ORANGE.deep, 2.4, 0.7),
      );
};
const helmet = (k: Kit, dir: RedesignView) =>
  sprig(dir) +
  openHelmet(k, dir, {
    ink: INK,
    rim: EARTH.base,
    shell: { lit: "#d3dd98", base: "#74853f", deep: "#3d4a20" },
    painted: () => {
      const bands = {
        down: "",
        left: "M112 38Q140 60 134 104H152V60Q138 40 112 38Z",
        up: "M86 36Q80 70 84 108H92Q90 70 94 36ZM114 36Q120 70 116 108H108Q110 70 106 36Z",
      }[dir];
      return bands && path(bands, ORANGE.base, ' stroke-width="1.8"');
    },
  }) +
  peak(k, dir);

/** Terradon "Off-Road Tank": no road, no trouble; mud guard on its chest, peak over its brow. */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, EARTH),
      ...sleeves(view),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => helmet(k, dir) },
    };
  },
};
