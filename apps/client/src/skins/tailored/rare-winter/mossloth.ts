import { line, smooth, type Pt } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { sewn, type Drape } from "../drape";
import { fabric } from "../fabric";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { openFront } from "../neon-campus/props/open-front";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import { frontOf } from "../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../types";
import { RED } from "./kit/cloth";
import { basketKnit, knitRoll } from "./kit/knit";
import { scarfEnd, scarfLoop, type Yarn } from "./kit/scarf";

const INK = "#3a404e";
const WOOL = fabric("cotton", "#f6e8cd", { light: "#fffdf4", deep: "#bf9f74" }),
  FUR = fabric("cotton", "#eef1f7", { light: "#ffffff", deep: "#aab4c6" }),
  WOOD = fabric("cotton", "#a8703e", { light: "#e8b680", deep: "#5c3818" });
const CARDIGAN = cutTo({ hem: 160, wide: [38.6, 37.6], sag: 5.6 });
const { front, side } = ARM_POSES.mossloth;
const LONG = 0.9;
const sleeves = pairOfSleeves(
  {
    fabric: WOOL,
    ink: INK,
    ease: [3.4, 5, 5.4],
    cuff: { fabric: WOOL, share: 0.2, line: WOOL.deep },
    crush: 1,
    worn: (spots) =>
      line(
        spots
          .slice(2, -2)
          .map(({ x, y, half, dx, dy }, i) => {
            const across = (by: number, on = 0) =>
              `${(x - dy * by * half + dx * on).toFixed(1)} ${(y + dx * by * half + dy * on).toFixed(1)}`;
            return i % 2
              ? `M${across(-0.7)}L${across(0.7)}`
              : `M${across(-0.4, -1.6)}L${across(-0.4, 1.6)}M${across(0.1, -1.6)}L${across(0.1, 1.6)}M${across(0.6, -1.6)}L${across(0.6, 1.6)}`;
          })
          .join(""),
        WOOL.deep,
        1.4,
        0.5,
      ),
  },
  { front: endingAt(front, LONG), near: endingAt(side, LONG) },
);
const button =
  `<circle r="3.9" fill="${WOOD.base}" stroke="${INK}" stroke-width="1.7"/>` +
  line("M-2 -1.6Q0 -2.9 2 -1.6", WOOD.light, 1.1) +
  line("M-1 .6H1", WOOD.deep, 1.8);
/** Half its opening, round the body, from the neck down. */
const GAP: readonly (readonly [v: number, half: number])[] = [
  [104, 0.3],
  [122, 0.2],
  [142, 0.14],
  [170, 0.24],
];
/** The ribbed band down both fronts. */
const bands = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  return ([-1, 1] as const)
    .map((way) =>
      knitRoll(
        smooth(
          GAP.slice(0, 3)
            .concat([[158, 0.24]])
            .map(([v, half]): Pt => {
              const { x, y } = on.spot(
                c +
                  way * (half + 0.05) * (dir === "left" && way < 0 ? 0.62 : 1),
                v,
              );
              return [x, y];
            }),
          false,
        ),
        WOOL,
        INK,
        5,
        [1.2, 2.8],
      ),
    )
    .join("");
};
/** Its hem: whole behind, parted in front. */
const hems = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return [on.level(158.4)];
  const c = frontOf(dir);
  return [
    on.level(158.4, -1, Math.max(-0.96, c - 0.28)),
    on.level(158.4, c + 0.28, 1),
  ];
};
const cardigan = (k: Kit, dir: RedesignView) => {
  const on = CARDIGAN.on[sideOf(dir)];
  return (
    garment(k, dir, {
      cut: CARDIGAN,
      cloth: WOOL,
      ink: INK,
      woven: (_, drape) => basketKnit(drape, WOOL, [116, 156]),
      sewnOn: (kit, drape) =>
        dir === "up"
          ? ""
          : openFront(kit, drape, dir, {
              cloth: WOOL,
              inside: FUR,
              gap: GAP,
            }),
    }) +
    hems(on, dir)
      .map((d) => knitRoll(d, WOOL, INK, 6.6))
      .join("") +
    (dir === "up"
      ? ""
      : bands(on, dir) +
        [135, 147]
          .map((v) => sewn(button, on.spot(frontOf(dir) + 0.2, v)))
          .join(""))
  );
};
const YARN: Yarn = { cloth: RED, ink: INK, ribs: 4, fringe: 4 };
/** Wound loosely once: one end to its knees in front, the other down its back. */
const scarf = (k: Kit, dir: "down" | "left") =>
  scarfEnd(
    k,
    "frontend",
    dir === "down"
      ? { at: [86, 121], long: 32, wide: 12, lean: -1 }
      : { at: [83, 121], long: 32, wide: 11 },
    YARN,
  ) + scarfLoop(dir, YARN, 9.6, { low: 2.4, past: 3 });
const downTheBack = (k: Kit) =>
  scarfEnd(
    k,
    "backend",
    { at: [88, 119], long: 36, wide: 13, lean: -1 },
    YARN,
  ) + scarfLoop("up", YARN, 9.6, { low: 2.4, past: 3 });

/**
 * Mossloth "Cozy Knit": a cardigan two sizes too big in a basket stitch, and a
 * long red scarf wound loosely, one end down the back.
 */
export const MOSSLOTH: TailoredCostume = {
  ownCrest: true,
  onShoulders: true,
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => cardigan(k, view.dir) },
    // Over the sleeves; and from behind over the garden on its back.
    [view.dir === "up" ? "wings" : "shoulder"]: {
      over: (k: Kit) =>
        view.dir === "up" ? downTheBack(k) : scarf(k, view.dir),
    },
  }),
};
