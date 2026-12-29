import { flat, line, path, smooth } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { stitches } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { flapOverTail } from "../../over-tail/flap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { openHelmet, raisedVisor } from "../props/open-helmet";
import { strip } from "../props/panel";
import { raceSuit, zipFlap } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#232d60";
const WHITE = fabric("cotton", "#f4f4fa", {
    light: "#ffffff",
    deep: "#9aa0cc",
  }),
  PURPLE = fabric("cotton", "#7a4fd8", { light: "#c3a6ff", deep: "#42268c" });

const LONG = 0.66;
const { front, side, far } = ARM_POSES.auralynx;
const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2.6, 3, 3],
    cuff: { fabric: PURPLE, share: 0.3, line: PURPLE.light },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** Leather in two colors: a purple flank each side, narrow at the waist. */
const flanks = (on: Drape, dir: RedesignView) => {
  const edge = (u: number) => {
    const d = smooth(on.down(u, 122, 166), false);
    return line(d, PURPLE.deep, 1.8) + stitches(d, "#ffffff", 0.8);
  };
  const one = (u0: number, u1: number) =>
    flat(strip(on, [u0, u1], [116, 168]), PURPLE.base) +
    flat(strip(on, [u0, u0 + (u1 - u0) * 0.4], [116, 168]), PURPLE.light, 0.3) +
    (Math.abs(u0) < 1 ? edge(u0) : "") +
    (Math.abs(u1) < 1 ? edge(u1) : "");
  return dir === "left" ? one(0, 0.52) : one(-1, -0.6) + one(0.6, 1);
};
/** The speed hump between the shoulders, which carries the wind on past the helmet. */
const hump = (k: Kit, dir: RedesignView) => {
  if (dir === "down") return "";
  if (dir === "left")
    return k.form(
      "M106 107Q128 106 134.6 118Q139 131 130 148L118 140Z",
      clothFill(k, "hump", PURPLE, [112, 108, 138, 140]),
      line("M118 110Q129.6 112.6 132 126", PURPLE.light, 2, 0.8),
    );
  return k.form(
    "M100 113Q114 113 115.6 124Q115 140 100 153Q85 140 84.4 124Q86 113 100 113Z",
    clothFill(k, "hump", PURPLE, [84, 116, 118, 144]),
    line("M100 118V147", PURPLE.deep, 1.5, 0.8) +
      line("M91 121Q90 130 95 139", PURPLE.light, 2.4, 0.8),
  );
};
/** The hump's purple comes to a second point below it, down over the tail. */
const TAIL_POINT = flapOverTail({
  top: 146,
  foot: 161,
  wide: [15, 20],
  cut: "point",
  cloth: PURPLE,
  worn: (_, on, edge) =>
    line(edge, WHITE.base, 6.4) +
    stitches(edge, PURPLE.deep, 0.9) +
    line(on.level(154, -0.36, 0.36), PURPLE.light, 1.4, 0.8),
  tuckedUnder: (k) => hump(k, "up"),
});
const suit = (k: Kit, dir: RedesignView) => {
  const leathers = raceSuit(k, dir, {
    cloth: WHITE,
    collar: PURPLE,
    ink: INK,
    sewnOn: (_, on) => flanks(on, dir) + zipFlap(on, dir, WHITE),
  });
  return dir === "left" ? hump(k, dir) + leathers : leathers + hump(k, dir);
};
const helmet = (k: Kit, dir: RedesignView) =>
  openHelmet(k, dir, {
    ink: INK,
    rim: PURPLE.base,
    shell: { lit: "#ffffff", base: "#f0f1fb", deep: "#a9b0dc" },
    // One swoosh a side, swept back from the brow.
    painted: () => {
      const swoosh = {
        down: "M50 96Q46 60 80 36L89 37Q60 60 60 98ZM150 96Q154 60 120 36L111 37Q140 60 140 98Z",
        left: "M92 38Q124 48 128 104H150V70Q140 40 104 36Z",
        up: "M100 104Q88 70 72 40H128Q112 70 100 104Z",
      }[dir];
      return path(swoosh, PURPLE.base, ' stroke-width="1.8"');
    },
  }) +
  (dir === "up"
    ? ""
    : softGlow(
        k,
        "visor",
        "#e6b8ff",
        dir === "left" ? [88, 48, 40] : [100, 52, 54],
        0.7,
        0.46,
      )) +
  raisedVisor(k, dir, {
    ink: INK,
    screw: "#e6e8f6",
    pane: { lit: "#ffd0f6", base: "#a067f0", deep: "#3a2a9c" },
  });

/** Auralynx "Pole Position": a motorcycle racer in white leathers, low in every bend. */
export const AURALYNX: TailoredCostume = {
  overTail: TAIL_POINT,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, WHITE),
      ...sleeves(view),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => helmet(k, dir) },
    };
  },
};
