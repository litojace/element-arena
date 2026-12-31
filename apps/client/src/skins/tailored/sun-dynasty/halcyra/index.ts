import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { WAIST } from "../../hua-yun/middle-jacket";
import type { Kit, TailoredCostume } from "../../types";
import { browStone, circlet } from "../circlet";
import { kilt } from "../kilt";
import { CARNELIAN, GOLD, LAPIS, TURQUOISE } from "../metal";
import { scales } from "../scales";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { INK, PLUMES } from "./cloth";
import { wings } from "./wings";

/** A coat of blue feathers edged with gold, over a short pleated kilt. */
const coat = (dir: RedesignView) => (k: Kit) =>
  tunic(k, dir, {
    cloth: PLUMES,
    ink: INK,
    cut: WAIST,
    foot: 147,
    soft: 0,
    worn: (_, on) =>
      scales(
        on,
        { from: 112, to: 148, rows: 5, count: 7 },
        { ...PLUMES, deep: GOLD.base },
        "#3f7fe0",
      ),
  }) +
  kilt(k, dir, {
    apron: {
      cloth: PLUMES,
      worn: (on) => line(on.level(150) + on.level(154.6), TURQUOISE, 1.6),
    },
  });
/** One long gold feather in three vanes, its root at (0, 0), pointing up. */
const goldFeather = (k: Kit, name: string) =>
  k.form(
    "M-3.4 2Q-10 -8 -7.6 -17L-4.6 -14.4Q-6 -23 -1.6 -29L0 -24.6Q3 -31 7 -34Q8.6 -22 5.6 -11Q4.6 -3 3 2Z",
    k.linear(
      name,
      [-8, -28, 7, 0],
      [
        [0, GOLD.lit],
        [0.45, GOLD.base],
        [1, GOLD.deep],
      ],
    ),
    line(
      "M0 0Q0.4 -16 5.6 -29M-2 -1Q-4 -9 -5.4 -13.4M-1 -4Q-2.4 -16 -1.4 -24",
      GOLD.deep,
      1.2,
      0.75,
    ),
  );
/** Swept back from the temples: where each grows, its lean and its size. */
const SWEPT: Record<
  RedesignView,
  readonly (readonly [at: Pt, lean: number, way: 1 | -1])[]
> = {
  down: [
    [[60, 71], -34, -1],
    [[140, 71], 34, 1],
  ],
  left: [[[108, 68], 52, 1]],
  up: [
    [[58, 78], -34, -1],
    [[142, 78], 34, 1],
  ],
};
const STONE: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 67], 1],
  left: [[71, 69], 0.8],
};
const diadem = (dir: RedesignView) => (k: Kit) => {
  const stone = STONE[dir];
  return (
    circlet(k, dir, { ink: INK, inlay: LAPIS }) +
    SWEPT[dir]
      .map(
        ([[x, y], lean, way], i) =>
          `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${way} 1)">${goldFeather(k, `swept${i}`)}</g>` +
          browStone([x, y], TURQUOISE, INK, 2.6),
      )
      .join("") +
    (stone ? browStone(stone[0], CARNELIAN, INK, 4.6, stone[1]) : "")
  );
};
/**
 * Halcyra "Falcon Herald": it brings the king's word, in a coat of blue and
 * gold feathers, two gold feathers swept back from its brow and a long trumpet.
 */
export const HALCYRA: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) => ({
    ...wings(dir),
    ...collared(dir, coat(dir), {
      rows: [CARNELIAN, "#fff3d6", TURQUOISE],
      drops: GOLD.lit,
      ink: INK,
    }),
    head: { over: diadem(dir) },
  }),
};
