/** The empty kitchen's pictures: A, from the side, and B, from its right end. */
import type { Asked } from "./kitchen-page";

/** How far A stands back, and how high: over the bench's top. */
const A = { y: 11, up: 1.9 } as const;
export const VIEWS: readonly Asked[] = [
  {
    name: "whole",
    frames: 3,
    ovenOpen: true,
    lens: {
      ...{ eye: { x: 0.9, ...A }, looks: "wall", focal: 3180 },
      middle: { x: 1620, y: 930 },
    },
  },
  {
    name: "a-cake",
    ovenOpen: true,
    lens: {
      ...{ eye: { x: 0.9, ...A }, looks: "wall", focal: 4300 },
      middle: { x: 640, y: 900 },
    },
  },
  {
    name: "b-end",
    ovenOpen: false,
    evening: { fire: 0 },
    lens: {
      ...{ eye: { x: 10.4, y: 1.2, up: 1.55 }, looks: "oven", focal: 2050 },
      middle: { x: 540, y: 900 },
    },
  },
];
