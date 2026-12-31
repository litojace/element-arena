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
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { star } from "../../stars-stripes/props/star";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { ribbing } from "../props/ribbing";
import { GOLD, INK, RED, TEAL, WHITE } from "./cloth";
import { swimCap } from "./swim-cap";
import { softLight } from "../props/soft-light";

const LONG = 0.68;
const { front, side, far } = ARM_POSES.tidefin;
/** Two white stripes run down each sleeve. */
const sleeves = pairOfSleeves(
  {
    fabric: TEAL,
    ink: INK,
    ease: [2.8, 3.8, 3.2],
    cuff: { fabric: RED, share: 0.16, line: RED.light },
    worn: (spots) =>
      line(
        [-2.4, 2.4]
          .map((by) =>
            smooth(
              spots
                .slice(3)
                .map(({ x, y, dx, dy }) => [x - dy * by, y + dx * by]),
              false,
            ),
          )
          .join(""),
        WHITE,
        1.9,
      ),
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** The winner's medal on a striped ribbon, the one thing that shines. */
const medal = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const x = dir === "left" ? 83 : 100,
    w = dir === "left" ? 0.7 : 1;
  const half = (way: 1 | -1) => {
    const d = `M${x + way * 17 * w} 108Q${x + way * 11 * w} 126 ${x} 138`;
    return line(d, INK, 8) + line(d, RED.base, 5.2) + line(d, WHITE, 1.8);
  };
  return (
    half(-1) +
    half(1) +
    group(
      softLight(k, [0, 0, 19], GOLD.lit) +
        dot(0, 0, 10, 10, INK) +
        dot(
          0,
          0,
          8.4,
          8.4,
          k.linear(
            "medal",
            [-6, -7, 6, 7],
            [
              [0, GOLD.lit],
              [0.5, GOLD.mid],
              [1, GOLD.deep],
            ],
          ),
        ) +
        `<circle r="6.4" fill="none" stroke="${GOLD.deep}" stroke-width="1"/>` +
        flat(star(5.4), "#ffffff") +
        line("M-6.8 -2.6Q-5.6 -5.8 -2.6 -7", "#ffffff", 1.4),
      `translate(${x} 145) scale(${dir === "left" ? 0.86 : 1} 1)`,
    ) +
    path(
      `M${x - 3.4} 133.6H${x + 3.4}V137.4H${x - 3.4}Z`,
      GOLD.mid,
      ' stroke-width="1.6"',
    )
  );
};
const zip = (on: Drape, u: number) => {
  const run = smooth(on.down(u, 112, 164), false);
  return line(run, TEAL.deep, 3.6) + line(run, WHITE, 1.4);
};
/** The stand-up collar, white inside, open a little way down. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M72 108Q100 118 128 108L130 118Q100 129 70 118Z",
      clothFill(k, "collar", TEAL, [72, 110, 128, 124]),
      line("M70 116Q100 126.6 130 116", WHITE, 1.6),
    );
  const x = dir === "left" ? 83 : 100;
  const half = (way: 1 | -1) => {
    const s = way * (dir === "left" && way < 0 ? 0.55 : 1);
    return k.form(
      `M${x + s * 1} 124L${x + s * 10} 108H${x + s * 26}L${x + s * 30} 117Q${x + s * 18} 125 ${x + s * 1} 124Z`,
      clothFill(k, way < 0 ? "cl" : "cr", TEAL, [x - 24, 108, x + 26, 124]),
      line(
        `M${x + s * 3} 122.4Q${x + s * 18} 123.4 ${x + s * 29} 115.6`,
        WHITE,
        1.6,
      ),
    );
  };
  return half(-1) + half(1);
};
/** A white panel down each side. */
const panels = (on: Drape, dir: RedesignView) =>
  (dir === "left" ? [0.72] : [-0.76, 0.76])
    .map(
      (u) =>
        line(smooth(on.down(u, 116, 162), false), WHITE, 5.6) +
        line(smooth(on.down(u, 116, 162), false), RED.base, 1.8),
    )
    .join("");
const jacket = (k: Kit, dir: RedesignView) =>
  seat(k, dir, RED, 156) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: TEAL,
    ink: INK,
    woven: (_, on) => panels(on, dir),
    sewnOn: (_, on) =>
      (dir === "up"
        ? // The team's wave across the shoulders.
          line(
            "M80 134Q86 126 92 132T104 132T116 132T122 130",
            TEAL.deep,
            6.4,
            0.8,
          ) + line("M80 133Q86 125 92 131T104 131T116 131T122 129", WHITE, 3.4)
        : zip(on, frontOf(dir))) + ribbing(on, TEAL),
  }) +
  collar(k, dir) +
  medal(k, dir);

/**
 * Tidefin "Swim Team Star": fresh from the pool in the team's warm-up jacket,
 * cap and goggles still on and the medal round its neck.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 4 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, RED, true),
      ...sleeves(view),
      body: { over: (k) => jacket(k, dir) },
      flame: { keep: "", over: (k) => swimCap(k, dir) },
    };
  },
};
