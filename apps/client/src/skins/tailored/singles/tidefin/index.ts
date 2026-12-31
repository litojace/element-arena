import {
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { softGlow } from "../../grand-prix/props/soft-glow";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { crystal, type CrystalTones } from "../props/crystal";
import { furTrim } from "../props/fur-trim";
import { onSkull } from "../props/on-skull";

const INK = "#2a5a7a";
const PARKA = fabric("cotton", "#a9d3ee", {
    light: "#eefaff",
    deep: "#5f93bd",
  }),
  NAVY = fabric("cotton", "#4177a4", { light: "#a4d2f0", deep: "#275074" });
const ICE: CrystalTones = {
  glint: "#ffffff",
  lit: "#f2fdff",
  base: "#b4ecff",
  deep: "#69b7e2",
  ink: INK,
};
const FUR = { ink: INK, shade: "#c9dcea" };

const LONG = 0.66;
const { front, side, far } = ARM_POSES.tidefin;
const sleeves = pairOfSleeves(
  {
    fabric: PARKA,
    ink: INK,
    ease: [3.4, 4.2, 3.6],
    cuff: { fabric: fabric("cotton", "#ffffff"), share: 0.2, line: FUR.shade },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const COLLAR: Record<RedesignView, readonly Pt[]> = {
  down: [
    [74, 113],
    [84, 118.6],
    [100, 121],
    [116, 118.6],
    [126, 113],
  ],
  left: [
    [77, 114],
    [86, 119],
    [100, 120],
    [114, 117.6],
    [123, 112],
  ],
  up: [
    [74, 114],
    [86, 118],
    [100, 119.6],
    [114, 118],
    [126, 114],
  ],
};
/** The crystal through its loop, holding the parka closed. */
const toggle = (k: Kit) =>
  softGlow(k, "toggle", "#f4feff", [0, 0, 23], 1) +
  line("M-10 0H10", INK, 5) +
  line("M-10 0H10", NAVY.base, 2.8) +
  group(crystal(ICE, [0, 9], 19, 9), "rotate(8)");
const parka = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir),
    { x, y } = on.spot(c, 134);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: PARKA,
      ink: INK,
      folds: [],
      sewnOn: () =>
        [130, 141]
          .map(
            (v) =>
              line(on.level(v + 1.8), PARKA.light, 2.2, 0.8) +
              line(on.level(v), PARKA.deep, 1.6),
          )
          .join("") +
        (dir === "up"
          ? ""
          : line(smooth(on.down(c, 118, 154), false), NAVY.base, 4.4) +
            line(
              smooth(on.down(c - 0.02, 118, 154), false),
              NAVY.light,
              1,
              0.8,
            )),
    }) +
    furTrim(on.along(156), { ...FUR, size: 3.4 }) +
    furTrim(COLLAR[dir], { ...FUR, size: 4.2 }) +
    (dir === "up" ? "" : group(toggle(k), `translate(${x} ${y})`))
  );
};

/** A crown of ice: a low band, its crystals tallest over the brow. */
const RING = {
  head: "tidefin",
  brow: 67,
  nape: 73,
  tall: 6,
  thick: 0.6,
} as const;
/** Along the band, from the viewer's left: where, how tall, how wide, its lean. */
const PEAKS: Record<
  RedesignView,
  readonly (readonly [at: number, tall: number, wide: number, lean: number])[]
> = {
  down: [
    [1.6, 13, 8, -20],
    [6.4, 13, 8, 20],
    [2.7, 19, 9, -10],
    [5.3, 19, 9, 10],
    [4, 28, 11, 0],
  ],
  left: [
    [5.9, 11, 8, 14],
    [4.3, 14, 8.6, 8],
    [2.7, 18, 9, 2],
    [1, 27, 10, -5],
  ],
  up: [
    [1.6, 12, 8, -20],
    [6.4, 12, 8, 20],
    [2.8, 14, 9, -8],
    [5.2, 14, 9, 8],
    [4, 17, 10, 0],
  ],
};
const crown = (dir: RedesignView) => {
  const edges = onSkull(RING, dir),
    top = edges(0.4);
  const peaks = PEAKS[dir]
    .map(([at, tall, wide, lean]) => {
      const i = Math.min(top.length - 2, Math.floor(at)),
        t = at - i,
        [ax, ay] = top[i]!,
        [bx, by] = top[i + 1]!;
      return crystal(
        ICE,
        [ax + (bx - ax) * t, ay + (by - ay) * t],
        tall,
        wide,
        lean,
      );
    })
    .join("");
  return (
    peaks +
    path(
      `${smooth(edges(0), false)}${smooth([...edges(1)].reverse(), false).replace("M", "L")}Z`,
      "#8fd2f2",
      ` stroke="${INK}" stroke-width="1.8"`,
    ) +
    line(smooth(edges(0.35).slice(1, -1), false), "#ffffff", 1.5, 0.95)
  );
};

/** Tidefin "Glacier": it maps the blue ice, and buttons its coat with a piece of it. */
export const GLACIER: TailoredCostume = {
  overTail: { hem: [159, 164], longer: 3 },
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NAVY),
      ...sleeves(view),
      body: { over: (k) => seatOf(k, dir, NAVY) + parka(k, dir) },
      flame: { keep: "", over: () => crown(dir) },
    };
  },
};
