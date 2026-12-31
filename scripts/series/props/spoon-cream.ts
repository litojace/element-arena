/**
 * What lies in the spoon's bowl: soft heaps of cream as balls that melt into
 * one another, and a crumb of cake beside them. In the spoon's own cm.
 */
import type { Spot } from "./spoon-form";

export interface Ball {
  at: Spot;
  half: number;
  of: "cream" | "cake";
}
const cream = (at: Spot, half: number): Ball => ({ at, half, of: "cream" }),
  cake = (at: Spot, half: number): Ball => ({ at, half, of: "cake" });

const CRUMB = [
    cake([24.9, -0.4, 0.2], 2.6),
    cake([26.6, -2.6, 0.3], 2.4),
    cake([26.4, 2.2, 0], 2.3),
  ],
  HEAP = [
    cream([30.4, -3, 0.5], 3.5),
    cream([29.6, 2.9, 0.4], 3.4),
    cream([34.2, 2.2, 0.4], 3.3),
    cream([34.9, -1.8, 0.4], 3.2),
    cream([31.9, 0.2, 2.6], 3.6),
  ],
  /** Two teeth took the heap's far half away. */
  LEFT = [
    cream([29, -3.1, 0.1], 3),
    cream([28.9, 2.7, -0.1], 3),
    cream([31.4, -0.6, 0], 2.9),
    cream([33, -3.2, -0.3], 2.1),
  ];
export const IN_THE_BOWL = {
  scooped: [...CRUMB, ...HEAP],
  whole: [...CRUMB, ...HEAP],
  bitten: [...CRUMB, ...LEFT],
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
