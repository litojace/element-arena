// What an umbrella is carried by: a gold pole, one straight line from its rod's
// tip to its crook, the ring that slides on it with a light in it, and the
// gold wires' ends.
import type { Rgb } from "../kit/color";
import { rgb } from "../kit/color";
import { vec } from "../kit/view";
import { over, plain } from "../sculpt/materials";
import type { Part } from "../sculpt/scene";
import { ball, curve, limb, near, tube } from "../sculpt/shapes";
import type { Pre } from "../twins/shape";
import { COLORS, GOLD_INK } from "./palette";
import { CROOK, HAND, RING, ROD } from "./shape";
import { gold, wood } from "./stuff";

/** The pole goes on up under the cloth: this high it is always covered. */
const HIDDEN = 128;
/** The crook's middle line: down from the pole, round and up again. */
export const crookLine = (hand: 1 | -1) => [
  { x: 0, y: 48, z: 0, r: 6.4 },
  ...Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI + (i / 7) * Math.PI * 1.08;
    return {
      x: hand * (CROOK.x + Math.cos(a) * CROOK.r),
      y: CROOK.y + Math.sin(a) * CROOK.r,
      z: 0,
      r: 7.6,
    };
  }),
];
export function poleParts(pre: Pre, gilt = false): Part[] {
  const carved = wood(pre);
  return [
    {
      name: "pole",
      field: limb(vec(0, HIDDEN, 0), vec(0, 24, 0), 4.6, 4.6),
      paint: (h) => gold(h, -0.05),
      ink: GOLD_INK,
    },
    {
      name: "crook",
      field: near(
        vec(CROOK.x * HAND[pre], CROOK.y, 0),
        40,
        tube(curve(crookLine(HAND[pre]), 4)).field,
      ),
      paint: (h) => (gilt ? gold(h, 0.05) : carved(h, 0.04)),
      ink: gilt ? GOLD_INK : COLORS[pre].ink,
    },
  ];
}
/** The ring on the pole, and the glass in it where its current is kept. */
export function ringParts(pre: Pre): Part[] {
  const at = vec(0, RING, 0),
    core: Rgb = rgb(COLORS[pre].bolt),
    glass = plain({ ramp: COLORS[pre].iris, wet: 1, sheen: 0.7 });
  return [
    {
      name: "ring",
      field: near(at, 24, (x, y, z) =>
        Math.min(
          limb(vec(0, RING + 13, 0), vec(0, RING + 9, 0), 7, 8)(x, y, z),
          limb(vec(0, RING - 9, 0), vec(0, RING - 13, 0), 8, 7)(x, y, z),
        ),
      ),
      paint: (h) => gold(h, 0.06),
      ink: GOLD_INK,
    },
    {
      name: "glass",
      field: near(at, 16, ball(at, vec(12, 11, 12))),
      paint: (h) => over(glass(h, 0.2), core, 0.9 * (1 - h.edge) ** 1.4),
      ink: COLORS[pre].ink,
    },
  ];
}
/** Its lightning rod, on the crown: a collar, a spike, and a bead on it. */
export const rodParts = (crown: number): Part[] => [
  {
    name: "rod",
    field: near(vec(0, crown + 14, 0), 34, (x, y, z) =>
      Math.min(
        limb(vec(0, crown - 6, 0), vec(0, crown + 2, 0), 9, 7)(x, y, z),
        limb(vec(0, crown, 0), vec(0, crown + 26, 0), 4.6, 2.6)(x, y, z),
        ball(vec(0, crown + ROD, 0), vec(6, 6, 6))(x, y, z),
      ),
    ),
    paint: (h) => gold(h, 0.06),
    ink: GOLD_INK,
  },
];
/** A wire's end past the hem, from the origin: straight, or bent by the storm. */
export const WIRES = ["straight", "bent", "sprung"] as const;
export type Wire = (typeof WIRES)[number];
const WAYS: Record<Wire, [x: number, y: number][]> = {
  straight: [
    [0, 2],
    [1, -5],
  ],
  bent: [
    [-2, 1],
    [6, -1],
    [10, -11],
  ],
  sprung: [
    [-3, 0],
    [5, 2],
    [12, 13],
  ],
};
/** Drawn reaching out to the right. */
export function wireParts(wire: Wire): Part[] {
  const way = WAYS[wire].map(([x, y]) => ({ x, y, z: 0, r: 2.1 })),
    end = way[way.length - 1];
  return [
    {
      name: "wire",
      field: tube(way).field,
      paint: (h) => gold(h),
      ink: GOLD_INK,
    },
    {
      name: "knob",
      field: ball(end, vec(4.4, 4.4, 4.4)),
      paint: (h) => gold(h, 0.1),
      ink: GOLD_INK,
    },
  ];
}
