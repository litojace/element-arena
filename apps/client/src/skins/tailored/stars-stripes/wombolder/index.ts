import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { onPalm } from "../../alma-mexicana/held";
import { sewn } from "../../drape";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { belt } from "../props/belt";
import { frontOf } from "../props/open-vest";
import { seat } from "../props/seat";
import { star } from "../props/star";
import { GOLD, INK, NAVY, PAW, RED, WHITE } from "./cloth";
import { helmet } from "./helmet";

const { front, side } = ARM_POSES.wombolder;
/** Wide at the top, over the shoulder pads; two stripes round each arm. */
const sleeves = sleevesPawOut(
  {
    fabric: NAVY,
    ink: INK,
    ease: [6, 4.4, 3.4],
    cuff: { fabric: WHITE, share: 0.18, line: RED.base },
    worn: (spots) =>
      [4, 6]
        .map((i) => {
          const { x, y, half, dx, dy } = spots[i],
            w = half + 7;
          return line(
            `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`,
            i === 4 ? "#ffffff" : RED.base,
            2.8,
          );
        })
        .join(""),
  },
  { front, side, long: 0.56 },
);
/** The ball on its palm, standing on its point, its laces to the viewer. */
/** Big enough to need the whole paw. */
const football = (k: Kit) => {
  const shell = "M0 -25Q-12.4 -13 0 1Q12.4 -13 0 -25Z";
  return k.form(
    shell,
    k.linear(
      "leather",
      [-7, -20, 8, -4],
      [
        [0, "#e59a5c"],
        [0.5, "#a9562a"],
        [1, "#5f2912"],
      ],
    ),
    line("M-8 -18.6Q0 -15.6 8 -18.6M-8 -6Q0 -3 8 -6", "#ffffff", 2.4) +
      line(
        "M0 -16V-8M-2.4 -14.4H2.4M-2.4 -12H2.4M-2.4 -9.6H2.4",
        "#ffffff",
        1.3,
      ),
  );
};
const ball = onPalm("football", PAW, (k) => group(football(k), "scale(1.36)"), {
  down: { at: [45, 157], wrist: [66, 136] },
  left: { at: [49, 157], wrist: [70, 136] },
  up: { at: [155, 157], wrist: [134, 136] },
});
/** The yoke of the pads under it, a star on the chest, laced at the neck. */
const jersey = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir),
    { x } = on.spot(c, 116);
  return garment(k, dir, {
    cut: SHIRT,
    cloth: NAVY,
    ink: INK,
    sewnOn: () =>
      line(on.level(124), NAVY.deep, 1.8) +
      line(on.level(122.2), NAVY.light, 1.1, 0.7) +
      (dir === "up"
        ? ""
        : path(
            `M${x - 9} 104L${x} 124L${x + 9} 104Z`,
            WHITE.base,
            ` stroke="${GOLD}" stroke-width="2.4"`,
          ) +
          line(
            `M${x - 4} 114L${x + 4} 117M${x + 4} 114L${x - 4} 117`,
            INK,
            1.3,
          )) +
      sewn(
        flat(star(12), INK) +
          flat(star(10), "#ffffff") +
          flat(star(5.6), RED.base),
        on.spot(c, 138),
      ) +
      belt(on, dir, {
        v: 153,
        wide: 4.6,
        leather: RED,
        ink: INK,
        below: { fill: WHITE.base, to: 168 },
        buckle:
          path("M-4 -3.4H4V3.4H-4Z", GOLD, ' stroke-width="1.6"') +
          dot(0, 0, 0.9, 0.9, INK),
      }),
  });
};
/** Down the outside of each trouser leg. */
const legStripe = (dir: RedesignView) =>
  dir === "left"
    ? { legR: "M113 152V171" }
    : {
        legL: "M71.6 152Q70.6 162 71 171",
        legR: "M128.4 152Q129.4 162 129 171",
      };
const trousers = (dir: RedesignView) => {
  const legs = trousersOf(dir, WHITE),
    runs: Partial<Record<"legL" | "legR", string>> = legStripe(dir);
  const striped = (name: "legL" | "legR") => ({
    over: (k: Kit) =>
      legs[name]!.over!(k) +
      (runs[name]
        ? line(runs[name], NAVY.base, 5) + line(runs[name], RED.base, 1.8)
        : ""),
  });
  return { legL: striped("legL"), legR: striped("legR") };
};

/**
 * Wombolder "Linebacker": the wall of its own team, in shoulder pads and a
 * starred helmet, the ball safe on its palm.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousers(dir),
      ...holding(sleeves(view), ball(view)),
      body: {
        over: (k) => seat(k, dir, WHITE) + jersey(k, dir),
      },
      // On the head, so the ears stand out past it.
      head: { over: (k) => helmet(k, dir) },
      flame: { keep: "" },
    };
  },
};
