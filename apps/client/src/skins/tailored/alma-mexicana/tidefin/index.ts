import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bladeStrap } from "../../costumes/tidefin/blade-strap";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { BLOUSE, garment } from "../garment";
import { stickInPaw, type HeldStick } from "../held";
import { garland, ribbons } from "../props/embroidery";
import {
  at,
  dahlia,
  marigold,
  ROSE,
  SCARLET,
  SUN,
  VIOLET,
} from "../props/flowers";
import { wreath } from "../props/wreath";
import { faja } from "../sash";
import { skirt } from "../skirt";

const INK = "#5a0f3c";
const WHITE = fabric("cotton", "#fffaf0", {
    light: "#ffffff",
    deep: "#c49fae",
  }),
  GREEN = fabric("cotton", "#1f9d84", { light: "#8ff0cf", deep: "#0c4a55" }),
  YELLOW = fabric("cotton", "#ffc533", { light: "#fff2a6", deep: "#b0660e" }),
  PALE = fabric("cotton", "#ffd6e4", { light: "#ffffff", deep: "#c0708f" });

const { front, side, far } = ARM_POSES.tidefin;
const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [3, 4.2, 4.4],
    cuff: { fabric: WHITE, share: 0.18, line: ROSE.base },
  },
  {
    front: endingAt(front, 0.44),
    near: endingAt(side, 0.52),
    far: endingAt(far, 0.52),
  },
);
/**
 * The trajinera's arch, small enough to wear: a painted board standing over
 * the brow, set all round with flowers, on a garland that goes round the head.
 */
const board = (k: Kit) => {
  const edge = "M-33 2Q-34 -30 0 -31Q34 -30 33 2Q0 -8 -33 2Z";
  const spots = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (0.03 + (0.94 * i) / 8);
    return [-Math.cos(a) * 32, 0 - Math.sin(a) * 29] as Pt;
  });
  return (
    k.form(
      edge,
      k.linear(
        "board",
        [-20, -30, 20, 2],
        [
          [0, "#fff0a8"],
          [0.5, "#ffc533"],
          [1, "#e08a1c"],
        ],
      ),
      line("M-24 -1Q-24 -20 0 -21Q24 -20 24 -1", "#1f9d84", 3) +
        line("M-24 -1Q-24 -20 0 -21Q24 -20 24 -1", "#fffaf0", 0.9) +
        flat("M0 -17Q5 -11 0 -5.4Q-5 -11 0 -17Z", "#e5327f") +
        flat(
          "M-8 -14.6Q-3.6 -10.6 -7 -5Q-12 -9.6 -8 -14.6ZM8 -14.6Q3.6 -10.6 7 -5Q12 -9.6 8 -14.6Z",
          "#8b4fd0",
        ),
    ) +
    spots
      .map(([x, y], i) =>
        at(
          i % 2 ? marigold(k) : dahlia(k, [ROSE, VIOLET, SCARLET][(i / 2) % 3]),
          x,
          y,
          i === 4 ? 1.12 : 0.86,
          i * 40,
        ),
      )
      .join("")
  );
};
const RING = {
  head: "tidefin",
  brow: 69,
  nape: 74,
  tall: 6,
  thick: 1,
} as const;
const crownAt: Record<RedesignView, string> = {
  down: "translate(100 60)",
  left: "translate(88 59) rotate(-5) scale(.62 1)",
  up: "translate(100 60)",
};
const flowers = (k: Kit) => [
  dahlia(k, VIOLET),
  marigold(k),
  dahlia(k, ROSE),
  marigold(k, SUN),
];
/** The boatman's pole of pine, a garland wound down it for the fiesta. */
const POLE: Record<RedesignView, HeldStick> = {
  down: {
    foot: [64.6, 160],
    top: [4.6, 56],
    at: [55.6, 144.4],
    wrist: [64.4, 135.2],
  },
  left: {
    foot: [75.1, 158.6],
    top: [-7.8, 75.1],
    at: [63.1, 146.5],
    wrist: [70, 139],
  },
  up: {
    foot: [135.4, 160],
    top: [195.4, 56],
    at: [144.4, 144.4],
    wrist: [135.6, 135.2],
  },
};
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#ecd0ba", mid: "#e494a9", deep: "#de5aa7", ink: INK },
};
const pole = stickInPaw(
  "pole",
  PAW,
  (k, long) => {
    const d = `M0 0V${-long}`;
    const turns = Array.from({ length: 4 }, (_, i) => -long + 10 + i * 13);
    return (
      line(d, INK, 7) +
      line(d, "#c98645", 4.8) +
      line(`M-1.2 0V${-long + 1}`, "#ffdca0", 1.4) +
      line(
        turns.map((y) => `M-3 ${y}Q0 ${y + 5} 3 ${y + 8}`).join(""),
        GREEN.base,
        2.4,
      ) +
      turns
        .map((y, i) =>
          at(
            i % 2 ? marigold(k) : dahlia(k, i ? VIOLET : ROSE),
            i % 2 ? 1 : -1,
            y + 3,
            0.72,
            i * 50,
          ),
        )
        .join("")
    );
  },
  POLE,
);

/**
 * Tidefin "Xochimilco": poling a flower-laden trajinera down the canals, in an
 * embroidered blouse and a wrapped skirt.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [166, 169.4] },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, PALE),
      ...holding(sleeves(view), pole(view)),
      body: {
        over: (k) =>
          skirt(k, dir, {
            cloth: GREEN,
            hem: 164,
            flare: 7,
            sewnOn: (_, on) =>
              ribbons(on, 154.6, ["#ffc533", "#fffaf0", "#e5327f"], 2) +
              garland(on, 149.6, { count: 9, size: 0.7, leaf: "#bff5c8" }),
          }) +
          garment(k, dir, {
            cut: BLOUSE,
            cloth: WHITE,
            ink: INK,
            folds: [],
            sewnOn: (_, on) =>
              line(on.level(121.6), "#e5327f", 1.6) +
              garland(on, 126.4, { count: 9, size: 0.96 }) +
              line(on.level(131.4), "#1f9d84", 1.6),
          }) +
          bladeStrap(dir) +
          faja(k, BLOUSE.on[dir === "left" ? "side" : "front"], dir, YELLOW, {
            v: 139,
            wide: 6.6,
            stripe: "#e5327f",
            // Clear of the near paw.
            hip: -0.62,
          }),
      },
      head: {
        over: (k) =>
          wreath(dir, {
            ring: RING,
            ink: INK,
            green: GREEN.base,
            flowers: flowers(k),
          }),
      },
      flame: {
        over: (k) => (dir === "up" ? "" : group(board(k), crownAt[dir])),
        ...(dir === "up" && {
          under: (k: Kit) => group(board(k), crownAt[dir]),
        }),
      },
    };
  },
};
