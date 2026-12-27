import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit, TailoredCostume } from "../../types";
import { garment, SHIRT } from "../garment";
import { hungFromPaw } from "../held";
import { garland, ribbons } from "../props/embroidery";
import { dahlia, SUN } from "../props/flowers";
import { standingRound } from "../props/round-crown";
import { skirt } from "../skirt";

const INK = "#2c1440";
const CREAM = fabric("cotton", "#fff3dc", {
    light: "#ffffff",
    deep: "#bb9298",
  }),
  GREEN = fabric("cotton", "#2f9a5c", { light: "#a2ec9c", deep: "#125038" }),
  PINK = fabric("cotton", "#e8387e", { light: "#ff9fc4", deep: "#86104c" });

/** A prickly pear, its eyes and its flat crown. */
const tuna = (color = "#e23470", lit = "#ff9dbd") =>
  path(
    "M0 0Q-5.6 -2 -5 -8Q-4.4 -12 -2.8 -12.4Q0 -11 2.8 -12.4Q4.4 -12 5 -8Q5.6 -2 0 0Z",
    color,
    ' stroke-width="1.6"',
  ) +
  dot(-2, -7.6, 1.2, 1.8, lit) +
  dot(1.8, -5, 0.6, 0.6, "#fff0c0") +
  dot(1.6, -9, 0.6, 0.6, "#fff0c0");
/** One pad of nopal, its spines only soft dots, fruit along its top. */
const pad = (k: Kit, name: string, top: string) =>
  top +
  k.form(
    "M0 2Q-6 0 -10 -11Q-12.6 -23 -5 -28Q0 -30.6 5 -28Q12.6 -23 10 -11Q6 0 0 2Z",
    k.linear(
      name,
      [-9, -26, 9, -4],
      [
        [0, "#c4f08c"],
        [0.4, "#5fbf5a"],
        [1, "#1f7a4d"],
      ],
    ),
    (
      [
        [-4, -22],
        [4, -21],
        [0, -15],
        [-5.4, -12],
        [5.4, -11],
        [0, -7],
      ] as const
    )
      .map(([x, y]) => dot(x, y, 1, 1, "#fffbe0"))
      .join(""),
  );
const RING: TiltedRing = {
  head: "pangrove",
  brow: 65,
  nape: 69,
  tall: 6,
  thick: 1.4,
};
const crown = (k: Kit, dir: RedesignView) => {
  const d = `M${ringEdges(
    RING,
    dir,
  )(0.5)
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("L")}`;
  // From behind, each pad and its fruit are on the other side of the picture.
  const way = dir === "up" ? -1 : 1;
  const fruit = (x: number, turn: number, color?: string, lit?: string) =>
    group(
      tuna(color, lit),
      `translate(${x * way} -25) rotate(${turn * way}) scale(.86)`,
    );
  return (
    standingRound(
      dir,
      RING,
      [
        { art: pad(k, "p1", fruit(-3, -14)), u: -0.72 * way, size: 0.8 },
        {
          art: pad(k, "p5", fruit(3, 14, "#ff9a2e", "#ffe08a")),
          u: 0.72 * way,
          size: 0.8,
        },
        {
          art: pad(
            k,
            "p2",
            fruit(-4, -20, "#ff9a2e", "#ffe08a") + fruit(4, 16),
          ),
          u: -0.38 * way,
          size: 0.98,
        },
        {
          art: pad(k, "p4", fruit(-3, -14) + fruit(5, 20)),
          u: 0.38 * way,
          size: 0.98,
        },
        {
          art: pad(
            k,
            "p3",
            group(dahlia(k, SUN), "translate(0 -30) scale(.96)"),
          ),
          u: 0,
          size: 1.12,
        },
      ],
      30,
    ) +
    line(d, INK, 8) +
    line(d, PINK.base, 5.6) +
    `<path d="${d}" fill="none" stroke="#ffe08a" stroke-width="2.2" stroke-dasharray=".1 5" stroke-linecap="round"/>`
  );
};

const dress = (k: Kit, dir: RedesignView) =>
  skirt(k, dir, {
    cloth: GREEN,
    waist: 150,
    hem: 165,
    flare: 6,
    sewnOn: (_, on) => ribbons(on, 160, ["#e8387e", "#ffd23c"], 2.4),
  }) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: CREAM,
    ink: INK,
    sewnOn: (_, on) =>
      ribbons(on, 113, ["#e8387e", "#2f9a5c"], 2.4) +
      garland(on, 125, { count: 9, size: 1.15 }) +
      line(on.level(132), "#e8387e", 1.3) +
      garland(on, 148, { count: 11, size: 0.86 }) +
      line(on.level(154.6), "#e8387e", 3) +
      line(on.level(154.6), "#ffd23c", 1),
  });
const { front, side, far } = ARM_POSES.pangrove;
const sleeves = pairOfSleeves(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.6, 3, 4.4],
    cuff: { fabric: PINK, share: 0.18, line: "#ffd23c" },
  },
  {
    front: endingAt(front, 0.62),
    near: endingAt(side, 0.62),
    far: endingAt(far, 0.62),
  },
);
/** A small basket of the fruit, hung from the paw that never casts. */
const basket = (k: Kit) =>
  line("M-12.6 13Q-9 -2 0 -5Q9 -2 12.6 13", INK, 4.4) +
  line("M-12.6 13Q-9 -2 0 -5Q9 -2 12.6 13", "#c98a4a", 2.4) +
  group(tuna(), "translate(-6.4 16) rotate(-16)") +
  group(tuna("#ff9a2e", "#ffe08a"), "translate(6.4 16) rotate(14)") +
  group(tuna("#a83ad0", "#e8a8ff"), "translate(0 16)") +
  k.form(
    "M-14 13H14Q13 24 8 26H-8Q-13 24 -14 13Z",
    k.linear(
      "basket",
      [-13, 13, 13, 24],
      [
        [0, "#ffd894"],
        [0.5, "#d2924c"],
        [1, "#86491f"],
      ],
    ),
    line("M-14 18.4H14M-13 23H13", "#86491f", 1.1, 0.8) +
      flat("M-14 13H14V15.6H-14Z", "#e8387e"),
  );
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#c6d3cc", mid: "#a9adc4", deep: "#8f84b7", ink: INK },
};
const carried = hungFromPaw(
  "tunas",
  PAW,
  (k) => group(basket(k), "translate(0 6)"),
  {
    down: { at: [55.8, 141], wrist: [65, 131] },
    left: { at: [61.9, 143.4], wrist: [72, 133] },
    up: { at: [144.2, 141], wrist: [135, 131] },
  },
);

/**
 * Pangrove "Nopal": the prickly pear itself, in fruit and in flower, dressed
 * for market day.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => ({
    ...holding(sleeves(view), carried(view)),
    body: { over: (k) => dress(k, view.dir) },
    // On the head, so the ears come out in front of the band.
    head: { over: (k) => crown(k, view.dir) },
    flame: { keep: "" },
  }),
};
