import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { stitches } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { flapOverTail } from "../../over-tail/flap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { openHelmet } from "../props/open-helmet";
import { quilting } from "../props/panel";
import { raceSuit, SUIT, zipFlap } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#64431b";
const BLUE = fabric("cotton", "#2f6fe0", { light: "#8fc2ff", deep: "#1b3a92" }),
  YELLOW = fabric("silk", "#ffd23f", { light: "#fff3a8", deep: "#c98a16" }),
  WEB = fabric("cotton", "#27407f", { light: "#8fb0ff", deep: "#14234e" });

const LONG = 0.66;
const { front, side, far } = ARM_POSES.voltkit;
const sleeves = pairOfSleeves(
  {
    fabric: BLUE,
    ink: INK,
    ease: [2.6, 3.2, 3.2],
    cuff: { fabric: YELLOW, share: 0.24, line: "#ffffff" },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** A flash of lightning round (0, 0), its point down. */
const BOLT = "M5 -13L-7.4 1.6H-.6L-4.4 13L8 -3H1Z";

/** A broad yellow chevron from armpit to armpit, quilted. */
const chevron = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir),
    // From behind the bolt has the middle, so the chevron points up there.
    dip = dir === "up" ? -7 : 9;
  const run = (v: number): Pt[] =>
    [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((u) => {
      const { x, y } = on.spot(u, v + dip * (1 - Math.min(1, Math.abs(u - c))));
      return [x, y];
    });
  const [a, b] = [run(127), run(138)];
  return (
    flat(
      `${smooth(a, false)}${smooth([...b].reverse(), false).replace("M", "L")}Z`,
      YELLOW.base,
    ) +
    line(smooth(a, false), YELLOW.light, 1.4) +
    line(smooth(b, false), BLUE.deep, 2, 0.8) +
    stitches(smooth(run(129.6), false), YELLOW.deep, 0.9) +
    stitches(smooth(run(135.6), false), YELLOW.deep, 0.9)
  );
};
const BELT = { v: 151, wide: 5.6, leather: WEB, ink: BLUE.deep };
/** The seat's guard: yellow and quilted like the chevron, piped in blue. */
const OVER_TAIL = flapOverTail({
  top: 155,
  foot: 166,
  wide: [18.4, 17],
  cut: "round",
  cloth: YELLOW,
  worn: (_, on, edge) =>
    line(quilting(on, [151, 170], 4, 11), YELLOW.deep, 1, 0.75) +
    line(edge, BLUE.deep, 6.4) +
    line(edge, BLUE.base, 4.4) +
    line(edge, BLUE.light, 1, 0.8),
  belt: { art: () => belt(SUIT.on.front, "up", BELT), at: [151.6, 158.6] },
});
const suit = (k: Kit, dir: RedesignView) =>
  raceSuit(k, dir, {
    cloth: BLUE,
    collar: YELLOW,
    ink: INK,
    sewnOn: (_, on) =>
      chevron(on, dir) +
      zipFlap(on, dir, BLUE) +
      belt(on, dir, {
        ...BELT,
        buckle:
          flat("M-5.4 -4.4H5.4V4.4H-5.4Z", INK) +
          flat("M-4 -3H4V3H-4Z", YELLOW.base) +
          line("M-2.6 -1.6H2", "#ffffff", 1.1),
      }),
  });
const helmet = (k: Kit, dir: RedesignView) =>
  openHelmet(k, dir, {
    ink: INK,
    rim: YELLOW.base,
    shell: { lit: "#9fd0ff", base: "#2f6fe0", deep: "#17368c" },
    painted: () => {
      const bolt = (at: string) =>
        `<g transform="${at}">${softGlow(k, "bolt", "#8fe0ff", [0, 0, 20])}${line(BOLT, INK, 3.6)}${flat(BOLT, YELLOW.base)}${line("M4 -11L-5 0", "#fff7c4", 1.3)}</g>`;
      if (dir === "left")
        return bolt("translate(129 83) rotate(8) scale(1.12)");
      return bolt(
        `translate(100 ${dir === "up" ? 70 : 52}) scale(${dir === "up" ? 1.9 : 0.74})`,
      );
    },
  });

/** Voltkit "Lightning Lap": the fastest driver of the circuit, a bolt on its helmet. */
export const VOLTKIT: TailoredCostume = {
  overTail: OVER_TAIL,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, BLUE),
      ...sleeves(view),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => helmet(k, dir) },
    };
  },
};
