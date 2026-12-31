import { dot, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { INK, JOGGERS, TEE, WOOL } from "./cloth";
import { beanie, headphones } from "./headwear";

const { front, side } = ARM_POSES.mossloth;
const LONG = 0.66;
/** Long and loose, pushed up into soft rings above the ribbing. */
const sleeves = pairOfSleeves(
  {
    fabric: WOOL,
    ink: INK,
    ease: [3.4, 4.4, 4],
    crush: 0.9,
    cuff: { fabric: WOOL, share: 0.18, line: WOOL.deep },
  },
  { front: endingAt(front, LONG), near: endingAt(side, LONG) },
);
const HEM = 157;
const ribbed = (d: string, wide: number) =>
  line(d, WOOL.deep, wide + 1.6, 0.7) +
  line(d, WOOL.base, wide) +
  `<path d="${d}" fill="none" stroke="${WOOL.deep}" stroke-width="${wide}" stroke-dasharray=".9 2.6" opacity=".55"/>`;
/** A cable down each side: strands that cross over and over. */
const cable = (on: Drape, u: number) => {
  const at = (du: number, v: number) => {
    const { x, y } = on.spot(u + du, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let one = `M${at(-0.05, 112)}`,
    other = `M${at(0.05, 112)}`;
  for (let i = 0; i < 6; i++) {
    const v = 112 + i * 7,
      way = i % 2 ? -1 : 1;
    one += `Q${at(-0.09 * way, v + 3.5)} ${at(0.05 * way, v + 7)}`;
    other += `Q${at(0.09 * way, v + 3.5)} ${at(-0.05 * way, v + 7)}`;
  }
  return line(one + other, WOOL.deep, 1.5, 0.75);
};
/** A crescent asleep on the tee. */
const moon =
  path(
    "M2.4 -7A7.4 7.4 0 1 0 6.6 4.4A6 6 0 0 1 2.4 -7Z",
    "#fff3a8",
    ' stroke-width="1.6"',
  ) + line("M-3.4 .4Q-2 1.8 -.6 .6", INK, 1.1);
const pocket =
  path("M-7 -5H7V6Q0 8 -7 6Z", WOOL.base, ' stroke-width="1.6"') +
  line("M-6.4 -3H6.4", WOOL.deep, 2, 0.8);
const cardigan = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: TEE,
      ink: INK,
      sewnOn: () =>
        dir === "up"
          ? ""
          : sewn(moon, on.spot(c - (dir === "left" ? 0.06 : 0), 134)),
    }) +
    openVest(k, dir, on, {
      cloth: WOOL,
      hem: HEM,
      gap: dir === "left" ? [0.5, 0.5] : [0.3, 0.3],
      edge: WOOL.light,
      sewnOn: () =>
        (dir === "up"
          ? [-0.5, 0, 0.5]
          : dir === "left"
            ? [0.1, 0.6]
            : [-0.66, 0.66]
        )
          .map((u) => cable(on, u))
          .join("") +
        (dir === "down"
          ? [-0.64, 0.64].map((u) => sewn(pocket, on.spot(u, 146))).join("")
          : "") +
        ribbed(on.level(HEM - 1.4), 5),
    }) +
    (dir !== "down"
      ? ""
      : [126, 136, 146]
          .map((v) => {
            const { x, y } = on.spot(c + 0.4, v);
            return dot(x, y, 2.1, 2.1, INK) + dot(x, y, 1.3, 1.3, "#c98a5a");
          })
          .join(""))
  );
};

/**
 * Mossloth "Lo-fi Lullaby": beats to nap to, in a slouchy cardigan and beanie,
 * the softest headphones there are over its ears.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, JOGGERS),
      ...sleeves(view),
      body: { over: (k) => seat(k, dir, JOGGERS) + cardigan(k, dir) },
      head: { over: (k) => beanie(k, dir) },
      // Over the ears, as headphones are.
      flame: { keep: "", over: (k) => headphones(k, dir) },
    };
  },
};
