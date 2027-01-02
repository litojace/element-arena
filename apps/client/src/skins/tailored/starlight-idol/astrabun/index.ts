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
import { BLOUSE, garment, sideOf } from "../../alma-mexicana/garment";
import { stood } from "../../alma-mexicana/held";
import { skirt } from "../../alma-mexicana/skirt";
import { softBow } from "../../bow";
import { fabric } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { inMalletPaw, MALLET } from "../../stars-stripes/props/mallet-paw";
import { seat } from "../../stars-stripes/props/seat";
import { star } from "../../stars-stripes/props/star";
import type { Kit, TailoredCostume } from "../../types";
import { softGlow } from "../props/soft-glow";

const INK = "#17030b";
const WHITE = fabric("cotton", "#fff8fb", {
    light: "#ffffff",
    deep: "#cf9fb8",
  }),
  PINK = fabric("silk", "#ff6fae", { light: "#ffd6e8", deep: "#b0326f" }),
  SKIRT = fabric("silk", "#ff8fc0", { light: "#ffe0ee", deep: "#c04684" });
const LEMON = "#fff3a8";
const MITT = { lit: "#fffdff", mid: "#fbe3ec", deep: "#e3a3bd", ink: INK };

const { front, hold, holdSide } = ARM_POSES.astrabun;
const LONG = 0.7;
const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [3, 4.4, 3.4],
    cuff: { fabric: PINK, share: 0.24, line: "#ffffff" },
  },
  {
    front: endingAt(hold!, 0.63),
    left: endingAt(front, LONG),
    near: endingAt(holdSide!, LONG),
  },
);
/** The square flap of a sailor's collar behind, its two ends tied in front. */
const COLLAR: Record<RedesignView, string> = {
  down: "M72 106Q68 114 70 121Q86 124 100 134Q114 124 130 121Q132 114 128 106Q100 124 72 106Z",
  left: "M80 108L77 118Q82 124 88 131Q92 124 101 121L126 120Q128 113 122 106Q100 118 80 108Z",
  up: "M70 106Q66 114 67 122L69 133Q100 138 131 133L133 122Q134 114 130 106Z",
};
const STRIPE: Record<RedesignView, string> = {
  down: "M71.6 117Q87 120.4 100 130Q113 120.4 128.4 117",
  left: "M79 116Q84 121 88 127Q92 120.6 101 117.4L126 116.6",
  up: "M71 119L72.6 129Q100 133.6 127.4 129L129 119",
};
const collar = (dir: RedesignView) =>
  path(COLLAR[dir], PINK.base) + line(STRIPE[dir], "#ffffff", 1.7);
/** The star brooch where the collar's ends meet, on a small pink bow. */
const brooch = (k: Kit, at: Pt, seen: number) =>
  softBow(k, {
    cloth: PINK,
    edge: "#ffffff",
    at: [at[0], at[1] + 2],
    size: 0.86 * seen,
    loops: [1, 1],
  }) +
  group(
    path(star(7.6, 0.54), LEMON, ' stroke-linejoin="round"') +
      flat("M0 -5L-1.6 -1.6L-5 -1.4L-2 .4Z", "#ffffff") +
      line("M1.6 3.4L4 5", "#e8b04a", 1.2),
    `translate(${at.join(" ")}) scale(${seen} 1)`,
  );
const dress = (k: Kit, dir: RedesignView) =>
  seat(k, dir, SKIRT) +
  skirt(k, dir, {
    cloth: SKIRT,
    waist: 142,
    hem: 160,
    flare: 9,
    sewnOn: (_, on) =>
      line(on.level(156.4), "#ffffff", 2.4) +
      line(on.level(152.6), "#ffffff", 1.2),
  }) +
  garment(k, dir, { cut: BLOUSE, cloth: WHITE, ink: INK }) +
  path(
    BLOUSE.on[sideOf(dir)].band(139.8, 143.8),
    PINK.base,
    ' stroke-width="1.8"',
  ) +
  collar(dir) +
  (dir === "up"
    ? ""
    : brooch(
        k,
        dir === "left" ? [88, 130] : [100, 133],
        dir === "left" ? 0.72 : 1,
      ));
/** Where the mallet was: a clear pink ball on a white grip, a star inside. */
const lightStick = (dir: RedesignView, k: Kit) =>
  stood(MALLET[dir], (long) => {
    const grip = `M0 0V${-long + 14}`;
    return (
      line(grip, INK, 9.4) +
      line(grip, "#ffffff", 6.6) +
      line(`M1.8 -2V${-long + 16}`, "#dcb4c8", 2) +
      line("M0 -1V-7", PINK.base, 6.6) +
      group(
        softGlow(
          k,
          { r: 28, color: "#ffb8dc" },
          dot(0, 0, 16.6, 16.6, INK) +
            dot(0, 0, 14.6, 14.6, "#ff9cc8") +
            dot(-1.4, -1.6, 11.6, 11.4, "#ffc9e0") +
            path(star(9.4, 0.54), LEMON, ' stroke-linejoin="round"') +
            line("M-10.6 -3Q-9.4 -8.6 -4.4 -10.8", "#ffffff", 2.6) +
            path("M-8.4 11.4Q0 16 8.4 11.4L6.6 19H-6.6Z", PINK.base) +
            line("M-6 14.6Q0 17.4 6 14.6", "#ffd6e8", 1.3),
        ),
        `translate(0 ${-long + 2})`,
      )
    );
  });
/** A ribbon as large as it can be between two such ears. */
const ribbon = (k: Kit, dir: RedesignView) =>
  softBow(k, {
    cloth: PINK,
    edge: "#ffffff",
    // From the side its far loop is hidden behind the near one but for its tip.
    ...(dir === "left"
      ? { at: [71.6, 57], size: 1.24, loops: [0.36, 0.7], turn: 20 }
      : { at: [100, 55], size: 1.5 }),
  });

/**
 * Astrabun "Mochi Starlet": the newest face of the stage, in a sailor dress
 * and a great pink ribbon, the show's light stick in her mitt.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...worn,
      armR: inMalletPaw(view, worn.armR, MITT, lightStick),
      body: { over: (k) => dress(k, dir) },
      flame: { keep: "", over: (k) => ribbon(k, dir) },
    };
  },
};
