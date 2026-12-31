/**
 * What lies in the spoon's bowl: soft heaps of cream as balls that melt into
 * one another, and a crumb of cake beside them. In the spoon's own cm.
 */
import type { Spot } from "./spoon-form";

export interface Ball {
  at: Spot;
  half: number;
  /** Or what teeth took away of the cream. */
  of: "cream" | "cake" | "bite";
}
const cream = (at: Spot, half: number): Ball => ({ at, half, of: "cream" }),
  cake = (at: Spot, half: number): Ball => ({ at, half, of: "cake" }),
  bite = (at: Spot, half: number): Ball => ({ at, half, of: "bite" });

const CRUMB = [
    cake([24.9, -0.4, 0.2], 2.6),
    cake([26.6, -2.6, 0.3], 2.4),
    cake([26.4, 2.2, 0], 2.3),
  ],
  HEAP = [
    cream([30.2, -3.2, 0.5], 3.3),
    cream([29.4, 2.9, 0.4], 3.2),
    cream([33.6, 2.6, 0.4], 3.4),
    cream([34.7, -1.6, 0.4], 3.5),
    cream([32, 0, 1], 4),
    cream([31.9, 0.2, 3], 2.9),
  ];
export const IN_THE_BOWL = {
  scooped: [...CRUMB, ...HEAP],
  whole: [...CRUMB, ...HEAP],
  /** Two teeth were in it. */
  bitten: [
    ...CRUMB,
    ...HEAP,
    bite([37.4, 0.4, 2], 2.9),
    bite([34.6, 4.7, 2], 2.9),
    // (Between the two, nothing is left.)
    bite([38.2, 3.6, 2], 2.6),
  ],
  /** Licked: a little is left. */
  dab: [
    cream([32.4, 1.1, -1.7], 2),
    cream([34.4, -0.3, -1.3], 1.6),
    cream([31.2, -1.2, -1.9], 1.4),
  ],
} as const satisfies Record<string, readonly Ball[]>;
export type InTheBowl = keyof typeof IN_THE_BOWL;
/** Where a thread of cream still hangs over the rim, just scooped, and so long:
 *  straight down, however the spoon is turned. */
export const THREAD = {
  from: [27.6, -6.1, 0.3] as Spot,
  long: 8.5,
  half: 1.25,
};
/** Holes in the crumb of the cake. */
export const PORES: readonly Spot[] = [
  [25.4, -2.6, 2.2],
  [24.2, 0.2, 2.6],
  [25.6, 2.4, 2],
];
