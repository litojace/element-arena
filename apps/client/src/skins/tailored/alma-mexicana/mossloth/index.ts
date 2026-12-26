import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { HOLDS_UP } from "../../costumes/mossloth/sleeves";
import { closedOn } from "../../closed-paw";
import { sewn } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { seatOf, trousersOf } from "../../trousers";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { garment, SHIRT } from "../garment";
import { marigold, SUN } from "../props/flowers";
import { STRAW, strawHat, type StrawHat } from "../props/straw-hat";
import { faja } from "../sash";

const INK = "#1f3a1c";
const MANTA = fabric("cotton", "#fff6e2", {
    light: "#ffffff",
    deep: "#b7a28e",
  }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" }),
  GREEN = fabric("cotton", "#2f9a5c", { light: "#a2ec9c", deep: "#125038" });

/** Coarse cotton, open at the neck, its yoke stitched in red. */
const shirt = (k: Kit, dir: RedesignView) =>
  seatOf(k, dir, MANTA) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: MANTA,
    ink: INK,
    backSeam: true,
    sewnOn: (kit, on) => {
      const u = dir === "left" ? -0.5 : 0,
        { x } = on.spot(u, 122);
      return (
        `<path d="${on.level(127)}" fill="none" stroke="${RED.base}" stroke-width="1.6" stroke-dasharray="3 2.4"/>` +
        (dir === "up"
          ? ""
          : path(
              `M${x - 8} 108L${x} 130L${x + 8} 108Z`,
              MANTA.deep,
              ' stroke-width="1.6"',
            ) +
            line(
              `M${x - 5} 122L${x + 4} 126M${x + 5} 122L${x - 4} 126`,
              RED.base,
              1.5,
            ) +
            seam(on.down(u, 131, 147), MANTA, 1.2)) +
        faja(kit, on, dir, RED, { v: 146, stripe: "#ffd98a" })
      );
    },
  });

// ------------------------------------------------------------ The seedlings
/** A young plant: a stem and two pairs of leaves. */
const sprout = (x: number, y: number, size = 1) =>
  group(
    line("M0 0V-9", INK, 3.4) +
      path(
        "M0 -5Q-7 -5 -8 -11Q-1 -12 0 -5ZM0 -5Q7 -5 8 -11Q1 -12 0 -5ZM0 -8Q-4.6 -11 -2.6 -16Q2 -14 0 -8ZM0 -8Q4.6 -12 4 -16Q0 -14 0 -8Z",
        "#5fcf5a",
        ' stroke-width="1.4"',
      ) +
      line("M0 0V-9M-1.6 -6.6L-5.4 -9.6M1.6 -6.6L5.4 -9.6", "#1f7a4d", 1),
    `translate(${x} ${y}) scale(${size})`,
  );
/** Squares of lake mud (chapines) in a wooden tray, a seedling in each. */
const tray = (k: Kit) =>
  [-10.6, 0, 10.6].map((x) => sprout(x, -3, 0.94)).join("") +
  k.form(
    "M-18 -3H18L16 6H-16Z",
    k.linear(
      "tray",
      [0, -3, 0, 6],
      [
        [0, "#e8ab62"],
        [1, "#9a5a28"],
      ],
    ),
    line("M-17 1.8H17", "#86491f", 1.1, 0.7),
  ) +
  path("M-17 -5.6H17V-2.6H-17Z", "#5a3a2a", ' stroke-width="1.5"') +
  line("M-5.4 -5.4V-2.8M5.4 -5.4V-2.8", "#a8784e", 1.3);
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#8be8a4", mid: "#35d56c", deep: "#1f9a4c", ink: INK },
  claws: "#fbf1d6",
};
/** Hung by a cord from the raised paw, which closes round it. */
const HUNG: Record<RedesignView, { at: Pt; wrist: Pt; back: 1 | -1 }> = {
  down: { at: [53, 142], wrist: [57, 133], back: 1 },
  left: { at: [57, 142], wrist: [61, 133], back: 1 },
  up: { at: [147, 142], wrist: [143, 133], back: -1 },
};
const CORD = "M-15 17Q-13 4 0 0Q13 4 15 17";
const carried = ({ armsDir }: TailorView): TailoredLayers => {
  const { at, wrist, back } = HUNG[armsDir];
  return {
    [armsDir === "up" ? "armR" : "armL"]: closedOn(
      { ...PAW, at, lean: -90 * back, back, wrist, size: 0.94 },
      // It stays low in a strike, clear of the face.
      (k) =>
        heldUp(
          slungProp(
            "tray",
            group(
              group(tray(k), "translate(0 20)") +
                line(CORD, INK, 3.4) +
                line(CORD, "#f0c070", 1.7),
              `translate(${at.join(" ")})`,
            ),
          ),
        ),
    ),
  };
};
const CUT = {
  fabric: MANTA,
  ink: INK,
  ease: [2.6, 3.2, 4.6],
  cuff: { fabric: MANTA, share: 0.2, line: RED.base },
} as const;
const { front, side } = ARM_POSES.mossloth;
const facing = pairOfSleeves(CUT, {
    front: endingAt(front, 0.6),
    left: HOLDS_UP.front,
    near: endingAt(side, 0.6),
    far: HOLDS_UP.side,
  }),
  /** From behind, the tray is on the viewer's right. */
  away = pairOfSleeves(CUT, {
    front: HOLDS_UP.front,
    left: endingAt(front, 0.6),
    near: endingAt(side, 0.6),
  });

// -------------------------------------------------------------- The basket
/** A tall reed basket on the back: lettuces, radishes and marigolds. */
const lettuce = (x: number, y: number, size = 1) =>
  group(
    path(
      "M-10 2Q-14 -5 -8 -8Q-7 -14 0 -12Q7 -14 8 -8Q14 -5 10 2Z",
      "#4fbf57",
      ' stroke-width="1.6"',
    ) +
      flat("M-6 1Q-8 -5 -3 -6Q0 -10 3 -6Q8 -5 6 1Z", "#a8ec7c") +
      line("M0 1V-5M-3.6 0L-5 -4M3.6 0L5 -4", "#2f8f45", 1),
    `translate(${x} ${y}) scale(${size})`,
  );
const radish = (x: number, y: number, turn: number) =>
  group(
    path(
      "M0 -4Q-7 -10 -5 -16Q0 -13 0 -4ZM0 -4Q7 -11 6 -16Q1 -14 0 -4Z",
      "#5fcf5a",
      ' stroke-width="1.4"',
    ) +
      dot(0, 0, 6, 5.6, INK) +
      dot(0, 0, 4.6, 4.2, "#f0386e") +
      dot(-1.4, -1.4, 1.2, 1, "#ffffff", 0.9),
    `translate(${x} ${y}) rotate(${turn})`,
  );
const basket = (k: Kit, dir: RedesignView) => {
  const greens =
    lettuce(-13, -17, 1.1) +
    lettuce(13, -17, 1.1) +
    radish(-3, -21, -10) +
    group(marigold(k), "translate(8 -25) scale(.9)") +
    group(marigold(k, SUN), "translate(-11 -26) scale(.8)") +
    lettuce(2, -14, 1);
  const weave = (y: number) => `M-24 ${y}Q0 ${y + 5} 24 ${y}`;
  const art =
    greens +
    k.form(
      "M-24 -15Q0 -9 24 -15Q23 6 17 18Q0 23 -17 18Q-23 6 -24 -15Z",
      k.linear(
        "reed",
        [-22, -14, 20, 16],
        [
          [0, "#ffe0a0"],
          [0.45, "#d9a052"],
          [1, "#86491f"],
        ],
      ),
      [-7, 0, 7, 13].map((y) => line(weave(y), "#86491f", 1.2, 0.75)).join("") +
        line(
          "M-15 -12L-11 20M-7.6 -11L-5.6 21M0 -10V22M7.6 -11L5.6 21M15 -12L11 20",
          "#86491f",
          1.2,
          0.6,
        ) +
        line(weave(-3.4), RED.base, 2.6),
    ) +
    line("M-24.6 -14.4Q0 -8.4 24.6 -14.4", INK, 6.4) +
    line("M-24.6 -14.4Q0 -8.4 24.6 -14.4", "#f0c070", 4.2);
  return slungProp(
    "greens",
    group(
      art,
      dir === "left"
        ? "translate(136 139) rotate(5) scale(.66 1)"
        : dir === "up"
          ? "translate(100 140)"
          : "translate(100 130) scale(1.5 1)",
    ),
  );
};
/** The straps it hangs by, over both shoulders. */
const straps = (dir: RedesignView) => {
  const d =
    dir === "left"
      ? "M98 110Q92 124 102 140Q114 148 128 146"
      : "M80 110Q74 126 71 144M120 110Q126 126 129 144";
  return dir === "up"
    ? ""
    : line(d, INK, 5) + line(d, "#c98a4a", 3) + line(d, "#ffe0a0", 0.8, 0.8);
};
/** Broad, its crown running up to a blunt point. */
const HAT: StrawHat = {
  head: "mossloth",
  straw: STRAW,
  y: 64,
  brim: 21,
  crown: 26,
  cut: [0.34, 0.76],
  dome: 5,
  band: { cloth: GREEN, wide: 5 },
  worn: (k, on) =>
    [-0.62, -0.2, 0.22, 0.64]
      .map((u, i) =>
        sewn(marigold(k, i % 2 ? SUN : undefined), on.spot(u, 60), 0.84),
      )
      .join(""),
};

/**
 * Mossloth "Chinampa": a grower of the lake gardens, seedlings in one paw and
 * the morning's greens on the back.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, MANTA),
      ...holding((dir === "up" ? away : facing)(view), carried(view)),
      body: { over: (k) => shirt(k, dir) + straps(dir) },
      wings: { keep: "", over: (k) => basket(k, dir) },
      flame: { keep: "", over: (k) => strawHat(k, dir, HAT) },
    };
  },
};
