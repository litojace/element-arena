// Its crown: the top of a pillar it rammed, snapped off and jammed between
// its horns. It cracks and loses pieces chapter by chapter, and the amber
// that grows in it shows more and more.
import { vec, type Vec } from "../kit/view";
import { cell } from "../kit/noise";
import {
  amber,
  at as scaledTo,
  blend,
  noise,
  plain,
  rgb,
  smooth,
  stone,
  type Rgb,
} from "../sculpt/materials";
import type { Part } from "../sculpt/scene";
import { ball, box, near, posed, type Field } from "../sculpt/shapes";
import { cluster, type Spike } from "./crystals";
import { CROWN } from "./measures";
import type { Stuff } from "./palette";

export type Chapter = 1 | 2 | 3;
/** Points along the broken edge: how far across, how high. */
type Edge = [across: number, high: number][];
interface Wear {
  edge: Edge;
  /** How wide its cracks have opened (cell units), and how far down they run. */
  crack: number;
  down: number;
  /** A bite out of it: where, and how big. */
  bites: [at: Vec, r: number][];
  sprouts: { at: Vec; spikes: Spike[]; glow: number }[];
}
const SPROUT: Spike[] = [
  [-0.5, 0.35, 26, 7, 4],
  [0.1, 0.45, 34, 8, 0],
  [0.7, 0.3, 20, 6, -6],
];
const WORN: Record<Chapter, Wear> = {
  1: {
    edge: [
      [-60, 16],
      [-47, 30],
      [-36, 24],
      [-27, 9],
      [-16, 38],
      [-5, 47],
      [3, 22],
      [9, 18],
      [22, 62],
      [30, 50],
      [36, 16],
      [45, 30],
      [60, 20],
    ],
    crack: 0,
    down: 0,
    bites: [],
    sprouts: [{ at: vec(34, 12, 30), spikes: SPROUT, glow: 0 }],
  },
  2: {
    edge: [
      [-60, 4],
      [-47, 12],
      [-36, 20],
      [-27, 9],
      [-16, 38],
      [-5, 47],
      [3, 18],
      [10, 6],
      [20, 26],
      [28, 34],
      [36, 10],
      [45, 22],
      [60, 14],
    ],
    crack: 0.12,
    down: -14,
    bites: [[vec(-46, 12, 36), 13]],
    sprouts: [
      { at: vec(34, 8, 30), spikes: SPROUT, glow: 0.06 },
      {
        at: vec(12, 2, 4),
        spikes: [
          [-0.25, 0.1, 34, 8, 3],
          [0.3, 0.2, 24, 6.5, -5],
        ],
        glow: 0.08,
      },
    ],
  },
  3: {
    edge: [
      [-60, -6],
      [-47, 2],
      [-36, 14],
      [-28, 20],
      [-20, 6],
      [-13, 1],
      [0, 6],
      [13, 4],
      [22, 0],
      [30, 17],
      [38, 6],
      [47, 12],
      [60, 4],
    ],
    crack: 0.15,
    down: -40,
    bites: [
      [vec(-46, 8, 36), 15],
      [vec(20, -26, 46), 11],
    ],
    sprouts: [
      {
        at: vec(4, -14, 6),
        spikes: [
          [0.04, 0.12, 62, 13, 0],
          [-0.42, 0.18, 44, 10, 10],
          [0.46, 0.16, 48, 10, -11],
          [0.12, 0.55, 34, 8.5, -2],
        ],
        glow: 0.14,
      },
      { at: vec(38, 0, 30), spikes: SPROUT, glow: 0.1 },
    ],
  },
};

const own = posed(CROWN.at, { roll: CROWN.roll, yaw: CROWN.yaw }),
  shaft = box(vec(47, 60, 36), 3),
  plinth = box(vec(54, 9.5, 43), 3.2),
  PLINTH = -27,
  /** Where two of its courses meet, and the joint in each. */
  SEAM = 2,
  joint = (p: Vec) => (p.y > SEAM ? -16 : 10);
/** A point of the crown as the body has it. */
const onHead = (p: Vec): Vec => {
  const c = Math.cos(CROWN.roll),
    s = Math.sin(CROWN.roll);
  return vec(
    CROWN.at.x + p.x * c - p.y * s,
    CROWN.at.y + p.x * s + p.y * c,
    CROWN.at.z + p.z,
  );
};
/** The same break from front to back, over what the front one stands. */
const DEEP: Edge = [
  [-48, -22],
  [-33, 5],
  [-14, -32],
  [2, 0],
  [14, -26],
  [23, 0],
  [48, 0],
];
const along = (edge: Edge, u: number) => {
  let y = u < edge[0][0] ? edge[0][1] : edge[edge.length - 1][1];
  for (let i = 1; i < edge.length; i++) {
    const [a, ya] = edge[i - 1],
      [b, yb] = edge[i];
    if (u >= a && u <= b) y = ya + ((yb - ya) * (u - a)) / (b - a);
  }
  return y;
};
/** Up to here it is wedged between the horns, and never breaks. */
const WEDGED = -8;
/** How high the stone still stands, at a place across it. */
const snapped = (edge: Edge, x: number, z: number) =>
  Math.max(
    WEDGED,
    along(edge, x + z * 0.16) +
      along(DEEP, z + x * 0.2) +
      3 * noise(vec(x * 0.16, 1, z * 0.16), 7),
  );
const inSeam = (p: Vec, wide: number) =>
  Math.abs(p.y - SEAM) < wide ||
  (Math.abs(p.x - joint(p)) < wide * 0.88 && p.z > 0);

/** How deep in a crack a point is: 0 whole stone, 1 its glowing heart. */
function crackAt(p: Vec, { crack, down }: Wear) {
  if (!crack || p.y < down) return 0;
  const { gap } = cell(scaledTo(p, 0.036), 5),
    // They run out toward the foot, and here and there on the way.
    wide =
      crack *
      smooth(down, down + 24, p.y) *
      (0.45 + 0.9 * noise(scaledTo(p, 0.06), 21));
  return smooth(wide, wide * 0.25, gap);
}
const broken = (wear: Wear): Field =>
  near(CROWN.at, 92, (px, py, pz) => {
    const p = own.own(px, py, pz),
      seam = inSeam(p, 1.4) ? 1.2 : 0,
      top = (p.y - snapped(wear.edge, p.x, p.z)) * 0.42;
    let d = Math.min(
      Math.max(shaft(p.x, p.y, p.z) + seam, top),
      plinth(p.x, p.y - PLINTH, p.z),
    );
    for (const [at, r] of wear.bites)
      d = Math.max(
        d,
        r +
          2.5 * noise(scaledTo(p, 0.3), 4) -
          Math.hypot(p.x - at.x, p.y - at.y, p.z - at.z),
      );
    if (wear.crack && Math.abs(d) < 3) d += 1.8 * crackAt(p, wear);
    return d * 0.86;
  });

function pillar(wear: Wear, m: Stuff): Part {
  const course = stone(m.course),
    base = stone(m.base),
    moss = plain({ ramp: m.moss, grain: 0.22, fine: 0.5 }),
    [edge, heat, heart] = m.crack.map(rgb);
  const burning = (c: Rgb, hot: number): Rgb =>
    hot < 0.5
      ? blend(c, edge, hot * 2)
      : hot < 0.8
        ? blend(edge, heat, (hot - 0.5) / 0.3)
        : blend(heat, heart, (hot - 0.8) / 0.2);
  return {
    name: "pillar",
    field: broken(wear),
    paint(h) {
      const p = own.own(h.p.x, h.p.y, h.p.z),
        c = p.y < -17 ? base(h, p) : course(h, p, inSeam(p, 1.8) ? 1 : 0),
        // Moss grows where the plinth holds water, and on one shoulder.
        grows =
          smooth(
            0.6,
            0.66,
            noise(scaledTo(p, 0.13), 11) * 0.7 +
              0.3 * noise(scaledTo(p, 0.5), 12) +
              0.2 * smooth(-10, -20, p.y) * smooth(-10, -40, p.x),
          ) *
          smooth(6, -14, p.y) *
          // Little of it over the brow, where the frown is read.
          (1 - 0.85 * smooth(30, 36, p.z) * smooth(-44, -30, p.x)) *
          smooth(-0.2, 0.3, h.seen.y + 0.25);
      return burning(blend(c, moss(h), grows), crackAt(p, wear));
    },
    ink: m.pen,
    fold: 5,
    feel: 0.5,
  };
}
/** The part of it that every chapter has: what it always hides. */
export const wedge = (m: Stuff): Part => ({
  name: "wedge",
  field: near(CROWN.at, 92, (px, py, pz) => {
    const p = own.own(px, py, pz);
    return Math.min(
      Math.max(shaft(p.x, p.y, p.z), p.y - WEDGED),
      plinth(p.x, p.y - PLINTH, p.z),
    );
  }),
  paint: () => rgb(m.base[2]),
  ink: m.pen,
});
/** The gold stud every pillar of the coliseum wears, now the crown's jewel. */
function stud(m: Stuff): Part[] {
  const gold = plain({ ramp: m.gold, sheen: 0.7, wet: 0.8 }),
    gem = amber(m.amber),
    round = (name: string, at: Vec, size: Vec, paint: Part["paint"]): Part => ({
      name,
      field: near(onHead(at), 24, own.field(ball(at, size))),
      paint,
      ink: m.pen,
    });
  return [
    round("stud", vec(3, 3, 37), vec(11, 11, 5), (h) => gold(h)),
    round("jewel", vec(3, 3, 40), vec(6.8, 6.8, 6), (h) => gem(h, 0.06)),
  ];
}
/** The crown in a chapter, from the head's middle. */
export function crown(chapter: Chapter, m: Stuff): Part[] {
  const worn = WORN[chapter],
    // Burnt stone is split from the start.
    wear = m.split && !worn.crack ? { ...worn, ...m.split } : worn;
  return [
    pillar(wear, m),
    ...stud(m),
    ...wear.sprouts.map(({ at, spikes, glow }, i) =>
      cluster(`sprout${i}`, onHead(at), spikes, m, glow),
    ),
  ];
}
/** A chip of the pillar, turned its own way: in its wool, or flung from it. */
export function chip(
  name: string,
  at: Vec,
  r: number,
  turn: number,
  m: Stuff,
): Part {
  const course = stone(m.course),
    p = posed(at, { roll: turn, yaw: turn * 2, tip: turn }),
    block = box(vec(r, r * 0.8, r * 0.9), r * 0.18);
  return {
    name,
    field: near(
      at,
      r * 1.8,
      p.field((x, y, z) =>
        Math.max(
          block(x, y, z),
          // Broken across one corner.
          x * 0.6 + y * 0.62 + z * 0.5 - r * 0.72,
          y * 0.5 - x * 0.8 + z * 0.33 - r * 0.86,
        ),
      ),
    ),
    paint: (h) => course(h, p.own(h.p.x, h.p.y, h.p.z)),
    ink: m.pen,
  };
}
