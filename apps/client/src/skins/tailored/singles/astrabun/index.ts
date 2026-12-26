import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { bandOf, fullCap, type FullCap } from "../../grand-prix/props/full-cap";
import { plate } from "../../grand-prix/props/panel";
import { raceSuit } from "../../grand-prix/props/race-suit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import { MALLET, malletInPaw } from "../../own-mallet";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { trousersOf } from "../../trousers";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { pawFur } from "../props/paw-fur";

const INK = "#141438";
const PERI = fabric("cotton", "#8f9cf2", { light: "#d8deff", deep: "#5058b4" }),
  WHITE = fabric("cotton", "#f8f9ff", { light: "#ffffff", deep: "#a6aeda" }),
  METAL = fabric("silk", "#c6cce6", { light: "#ffffff", deep: "#7078a4" });

const { front, hold, holdSide } = ARM_POSES.astrabun;
const LONG = 0.66;
const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [4, 5.4, 4.4],
    cuff: { fabric: PERI, share: 0.2, line: METAL.light },
    crush: 1,
  },
  {
    front: endingAt(hold!, LONG),
    left: endingAt(front, LONG),
    near: endingAt(holdSide!, LONG),
  },
);
/** Its own mallet stays in its paw, whichever way it is seen. */
const arms = (view: TailorView): TailoredLayers => {
  const worn = sleeves(view);
  if (view.arms === "raised" || view.dir === "left") return worn;
  if (view.dir === "up")
    return {
      ...worn,
      armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
    };
  const paw = malletInPaw({
    fur: pawFur("#f6f7ff", "#c9caee", INK),
    ink: INK,
    wood: { base: "#a8682f", ink: "#3b2412" },
    at: [136.2, 158],
    lean: 22,
    wrist: [136, 144],
    handle: [
      [147.6, 130.6],
      [133.4, 165.2],
    ],
  });
  return {
    ...worn,
    armR: {
      ...paw,
      over: (k) => (worn.armR?.over?.(k) ?? "") + (paw.over?.(k) ?? ""),
    },
  };
};

/** The seams between its puffs, each roll lit from above. */
const puffs = (on: Drape) =>
  [127, 137.6, 148.2, 158]
    .map(
      (v) =>
        line(on.level(v + 2), WHITE.light, 2.8) +
        line(on.level(v - 2), WHITE.deep, 3, 0.45) +
        line(on.level(v), WHITE.deep, 1.7),
    )
    .join("");
/** A plain moon: a crescent on a round patch, two craters. */
const moonPatch =
  dot(0, 0, 9.6, 9.6, INK) +
  dot(0, 0, 8.2, 8.2, "#4a52b0") +
  path(
    "M1.6 -6A6.2 6.2 0 1 0 5.6 3.6A5.4 5.4 0 0 1 1.6 -6Z",
    "#fff0b8",
    ' stroke-width="1"',
  ) +
  dot(-3, 0.4, 0.9, 0.9, "#d9b96a") +
  dot(-0.8, 3.6, 0.7, 0.7, "#d9b96a");
/** The box that keeps it warm, on its back; two hoses into the suit. */
const pack = (k: Kit, on: Drape) => {
  const d = plate(on, [-0.52, 0.52], [121, 146]);
  return (
    line("M82 146Q80 154 86 156M118 146Q120 154 114 156", INK, 6) +
    line("M82 146Q80 154 86 156M118 146Q120 154 114 156", METAL.base, 3.4) +
    k.form(
      d,
      k.linear(
        "pack",
        [78, 120, 122, 148],
        [
          [0, PERI.light],
          [0.5, PERI.base],
          [1, PERI.deep],
        ],
      ),
      line(on.level(131, -0.52, 0.52), PERI.deep, 1.8) +
        line(on.level(124, -0.36, 0.1), "#ffffff", 2, 0.8),
    ) +
    [-0.2, 0, 0.2]
      .map((u) => {
        const { x, y } = on.spot(u, 138);
        return dot(x, y, 2.8, 2.8, INK) + dot(x, y, 1.8, 1.8, METAL.light);
      })
      .join("")
  );
};
const suit = (k: Kit, dir: RedesignView) =>
  raceSuit(k, dir, {
    cloth: WHITE,
    collar: METAL,
    ink: INK,
    folds: [],
    sewnOn: (kit, on) => {
      const c = frontOf(dir);
      return (
        puffs(on) +
        flat(on.band(146.4, 151.4), PERI.base) +
        line(on.level(146.4) + on.level(151.4), INK, 1.4) +
        line(on.level(148), PERI.light, 1.2, 0.8) +
        (dir === "up" ? pack(kit, on) : sewn(moonPatch, on.spot(c, 134)))
      );
    },
  });

/** The soft cap under a helmet, white with a periwinkle crown. */
const CAP: FullCap = {
  head: "astrabun",
  cloth: WHITE,
  brow: 66,
  nape: 76,
  top: 48,
  past: 0.6,
  out: 1.4,
  broad: 0.8,
  worn: (on) =>
    line(bandOf(on, 0), INK, 9.6) + line(bandOf(on, 0), PERI.base, 7.2),
};
/** A spring from the crown, its ball at the end nodding as it walks. */
const antenna = (k: Kit) => {
  const spring = "M0 0V-6Q-4 -8 0 -9.6T0 -13.2T0 -16.8T0 -20.4V-23";
  return (
    softGlow(k, "ball", "#8ff6ff", [1, -29, 17], 1) +
    line(spring, INK, 4.6) +
    line(spring, METAL.light, 2) +
    dot(0, 0, 4.4, 2.6, INK) +
    dot(0, -0.4, 3, 1.5, PERI.light) +
    dot(1, -29, 7, 7, INK) +
    dot(
      1,
      -29,
      5.6,
      5.6,
      k.radial(
        "ball",
        [-0.6, -31, 8],
        [
          [0, "#ffffff"],
          [0.45, "#9ff8ff"],
          [1, "#35b6d8"],
        ],
      ),
    )
  );
};
const cap = (k: Kit, dir: RedesignView) =>
  fullCap(k, dir, CAP) +
  group(antenna(k), `translate(${dir === "left" ? 95 : 100} 48)`);

/** Where the moon lands on its brow (plush/astrabun.ts), and the fur's own color there. */
const MOONLIT = {
  down: { at: [100, 70], fur: "#a3a4d2" },
  left: { at: [84, 67], fur: "#b2b3da" },
} as const;
/** Under the cap no moon lands: fur over its light, so that the antenna's is the only one. */
const shadedBrow = (dir: "down" | "left") => (k: Kit) => {
  const {
    at: [x, y],
    fur,
  } = MOONLIT[dir];
  return dot(
    x,
    y,
    19,
    19,
    k.radial(
      "brow",
      [x, y, 19],
      [
        [0, fur, 1],
        [0.55, fur, 0.9],
        [1, fur, 0],
      ],
    ),
  );
};

/** Astrabun "Space Cadet": first day of moon school, and it brought its own mallet. */
export const SPACE_CADET: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, WHITE),
      ...arms(view),
      body: { over: (k) => suit(k, dir) },
      ...(dir !== "up" && { head: { faceLight: shadedBrow(dir) } }),
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
