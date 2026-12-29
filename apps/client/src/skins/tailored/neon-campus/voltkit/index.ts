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
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { ribbing } from "../props/ribbing";
import { BLACK, CYAN, INK, JOGGERS, PINK, WHITE } from "./cloth";
import { headset } from "./headset";

const LONG = 0.68;
const { front, side, far } = ARM_POSES.voltkit;
/** A neon stripe down the outside of each sleeve, a ribbed cuff. */
const sleeves = pairOfSleeves(
  {
    fabric: BLACK,
    ink: INK,
    ease: [2.8, 3.8, 3.2],
    cuff: { fabric: PINK, share: 0.17, line: PINK.light },
    worn: (spots) => {
      const d = smooth(
        spots.slice(3).map(({ x, y }) => [x, y]),
        false,
      );
      return line(d, PINK.deep, 5.4) + line(d, PINK.base, 3.6);
    },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** The jacket's front is a gamepad: the cross on one side, two buttons on the other. */
const PAD = "M-2.7 -7.4H2.7V-2.7H7.4V2.7H2.7V7.4H-2.7V2.7H-7.4V-2.7H-2.7Z";
const cross =
  path(PAD, WHITE, ` stroke="${INK}" stroke-width="1.8"`) +
  flat("M-1.4 2.7H2.7V6.4H-1.4ZM2.7 -.6H6.4V2.7H2.7Z", "#b9b4d8") +
  dot(0, 0, 1.3, 1.3, BLACK.base);
const button = (x: number, y: number, color: string) =>
  dot(x, y, 4.5, 4.5, INK) +
  dot(x, y, 3.3, 3.3, color) +
  dot(x - 1, y - 1.1, 1, 0.9, "#ffffff");
const buttons = button(-3.8, 3, CYAN) + button(3.8, -3, PINK.base);
/** On its back, a heart from an old arcade screen. */
const heart = (() => {
  const rows = [
    ".##.##.",
    "#######",
    "#######",
    ".#####.",
    "..###..",
    "...#...",
  ];
  const cells = (size: number) =>
    rows
      .flatMap((row, j) =>
        [...row].map((c, i) =>
          c === "#"
            ? `M${(i - 3.5) * 4 - size} ${(j - 3) * 4 - size}h${4 + 2 * size}v${4 + 2 * size}h${-4 - 2 * size}Z`
            : "",
        ),
      )
      .join("");
  return (
    flat(cells(1.7), INK) +
    flat(cells(0.05), PINK.base) +
    flat("M-10 -8h4v4h-4ZM-14 -4h4v4h-4Z", "#ffd9ee") +
    flat("M6 0h4v4h-4ZM2 4h4v4h-4ZM-2 8h4v4h-4ZM10 -4h4v4h-4Z", PINK.deep, 0.6)
  );
})();
const zip = (on: Drape, u: number) => {
  const run = smooth(on.down(u, 112, 164), false),
    { x, y } = on.spot(u, 126);
  return (
    line(run, BLACK.deep, 4.4) +
    line(run, CYAN, 1.8) +
    dot(x, y, 2.4, 2.6, INK) +
    path(
      `M${x - 1.6} ${y}H${x + 1.6}L${x + 2} ${y + 6}H${x - 2}Z`,
      WHITE,
      ` stroke="${INK}" stroke-width="1.3"`,
    )
  );
};
/** It stands up round the neck, lined in pink. */
const collar = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 84 : 100;
  const band =
    dir === "up"
      ? "M71 108Q100 118 129 108L130 118Q100 129 70 118Z"
      : dir === "left"
        ? "M73 109Q98 120 125 108L126 117Q100 131 72 119Z"
        : "M71 108Q100 119 129 108L130 118Q100 131 70 118Z";
  return (
    k.form(
      band,
      clothFill(k, "collar", BLACK, [72, 110, 128, 124]),
      line(
        dir === "left"
          ? "M72 117Q100 128.4 126 115"
          : dir === "up"
            ? "M70 116Q100 126.6 130 116"
            : "M70 116Q100 128.4 130 116",
        PINK.base,
        2.2,
      ),
    ) + (dir === "up" ? "" : line(`M${x} 114V124`, INK, 2.2))
  );
};
const jacket = (k: Kit, dir: RedesignView) =>
  seat(k, dir, JOGGERS) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: BLACK,
    ink: INK,
    sewnOn: (_, on) => {
      const u = frontOf(dir);
      return (
        (dir === "up"
          ? sewn(heart, on.spot(0, 134), 1.02)
          : zip(on, u) +
            (dir === "left"
              ? sewn(group(buttons, "scale(1.1)"), on.spot(0.06, 135))
              : sewn(cross, on.spot(-0.46, 134), 1.1) +
                sewn(buttons, on.spot(0.46, 134), 1.1))) + ribbing(on, PINK)
      );
    },
  }) +
  collar(k, dir);

/**
 * Voltkit "Game Club Ace": the club's zip jacket, its front laid out like a
 * gamepad, and a headset with a cat's ears.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [157, 162.4], longer: 6 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, JOGGERS),
      ...sleeves(view),
      body: { over: (k) => jacket(k, dir) },
      flame: { keep: "", over: (k) => headset(k, dir) },
    };
  },
};
