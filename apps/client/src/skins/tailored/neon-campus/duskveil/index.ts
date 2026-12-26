import {
  dot,
  flat,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import { wraithRobe } from "../../wraith";
import { inked } from "../props/inked";
import { arms, farArm } from "./arms";
import { GOLD, INK, PLUM, VELVET } from "./cloth";

/** A curtain's gold fringe along a run: short threads under a braid. */
const goldFringe = (d: string) =>
  `<path d="${d}" fill="none" stroke="${GOLD.deep}" stroke-width="7"/>` +
  `<path d="${d}" fill="none" stroke="${GOLD.mid}" stroke-width="6" stroke-dasharray="1.7 .9"/>`;
/** One velvet curtain, drawn back to its cord at (x, y); `way`: its side. */
const curtain = (
  k: Kit,
  name: string,
  from: number,
  x: number,
  way: 1 | -1,
) => {
  const y = 147,
    at = (dx: number, dy: number) => `${x + way * dx} ${y + dy}`;
  const runs: Pt[][] = [0, 1, 2].map((i) => [
    [from + way * (6 + i * 9), 112],
    [from + way * (10 + i * 8), 130],
    [x + way * (i * 3 - 1), y],
    [x + way * (i * 7 - 3), 180],
  ]);
  return (
    inked(
      path(
        `M${from} 104Q${from + way * 2} 132 ${at(-5, 0)}Q${at(-8, 16)} ${at(-9, 40)}H${x + way * 46}V104Z`,
        clothFill(k, name, VELVET, [x - 24, 116, x + 24, 160]),
      ),
      INK,
      2,
    ) +
    runs
      .map((run, i) => fold(k, `${name}${i}`, run, 6, VELVET, { depth: 0.8 }))
      .join("") +
    line(`M${at(-7, -1)}Q${at(6, 4)} ${at(24, -3)}`, INK, 6.4) +
    line(`M${at(-7, -1)}Q${at(6, 4)} ${at(24, -3)}`, GOLD.mid, 4) +
    line(`M${at(-6, -2)}Q${at(6, 2.6)} ${at(23, -4)}`, GOLD.lit, 1.1) +
    // The cord's tassel.
    line(`M${at(-4, 1)}V${y + 8}`, INK, 5) +
    line(`M${at(-4, 1)}V${y + 8}`, GOLD.mid, 2.8) +
    inked(
      path(
        `M${at(-7.4, 15)}L${at(-5.6, 6.4)}H${x - way * 2.4}L${at(-0.6, 15)}Z`,
        GOLD.mid,
      ),
      INK,
      1.6,
    )
  );
};
const HEM = "M50 169Q100 176 150 169";
/** Closed, as the house sees it before the play: straight folds. */
const closedCurtain = (k: Kit) =>
  flat(
    "M40 100H160V180H40Z",
    clothFill(k, "back", VELVET, [66, 118, 136, 168]),
  ) +
  [-30, -18, -6, 6, 18, 30]
    .map((x, i) =>
      fold(
        k,
        `b${i}`,
        [
          [100 + x * 0.7, 112],
          [100 + x, 142],
          [100 + x * 1.3, 180],
        ],
        8,
        VELVET,
        { depth: 0.8 },
      ),
    )
    .join("");
const robe = (k: Kit, dir: RedesignView) =>
  wraithRobe(
    k,
    dir,
    PLUM,
    (dir === "up"
      ? closedCurtain(k)
      : dir === "left"
        ? curtain(k, "near", 82, 108, 1)
        : curtain(k, "l", 98, 76, -1) + curtain(k, "r", 102, 124, 1)) +
      goldFringe(HEM),
  );
/** The pelmet over the stage, round its shoulders: five scallops of velvet. */
const pelmet = (k: Kit, dir: RedesignView) => {
  const [a, b] = dir === "left" ? [76, 124] : [71, 129],
    n = dir === "left" ? 4 : 5,
    wide = (b - a) / n;
  const top = 108,
    low = (x: number) => 117 + 6 * Math.sin((Math.PI * (x - a)) / (b - a));
  const scallops = Array.from({ length: n }, (_, i) => {
    const x0 = b - i * wide,
      x1 = x0 - wide;
    return `Q${(x0 - wide / 2).toFixed(1)} ${(low(x0 - wide / 2) + 15).toFixed(1)} ${x1.toFixed(1)} ${low(x1).toFixed(1)}`;
  }).join("");
  const edge = `M${b} ${low(b)}${scallops}`;
  return (
    k.form(
      `M${a} ${low(a)}L${a + 4} ${top}H${b - 4}L${b} ${low(b)}${scallops}Z`,
      clothFill(k, "pelmet", VELVET, [a, 108, b, 130]),
      goldFringe(edge) +
        Array.from({ length: n - 1 }, (_, i) => {
          const x = a + (i + 1) * wide;
          return line(`M${x} ${low(x)}V108`, VELVET.deep, 1.5);
        }).join(""),
    ) +
    Array.from({ length: n - 1 }, (_, i) => {
      const x = a + (i + 1) * wide;
      return dot(x, low(x), 2.6, 2.6, INK) + dot(x, low(x), 1.6, 1.6, GOLD.lit);
    }).join("")
  );
};

/**
 * Duskveil "Drama Club Lead": its robe is the stage itself, the velvet drawn
 * back in gold cord, and comedy's mask is in its hand.
 */
export const DUSKVEIL: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      body: {
        ...(dir === "left" && { under: farArm }),
        over: (k) => robe(k, dir) + pelmet(k, dir),
      },
    };
  },
};
