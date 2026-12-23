/**
 * One of the four stones stood up round the paved floor ("Shh" in the
 * battle's court has them too, roots-court-stones.ts), as the trail sees it:
 * a dressed block on end, its front, its side and its top, sunk in the
 * ground it leans in, with a root that came over it and went on along the
 * floor.
 */
import {
  bloom,
  fbm,
  grain,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { cushion, moss } from "../../../../comic/scenery/paint/roots-burrow";
import { block } from "../../../../comic/scenery/paint/roots-stone";
import {
  drawLimbs,
  goesIn,
  limb,
} from "../../../../comic/scenery/paint/roots-wood";
import { css, rng } from "../../../../comic/scenery/paint/brush";
import type { Stand } from "../stand";
import { packedEarth } from "./earth-look";
import { inHall, inUnits, toHall } from "./place";
import type { P } from "./rim";

/** Its corners from the middle of its foot: across, and down. */
const CORNER = {
  // Low ones lie under the earth it stands in.
  sideLow: [-25, -1],
  frontLow: [-12, 7],
  frontEnd: [25, 5],
  frontTop: [-10, -55],
  sideTop: [-22, -60],
  backTop: [7, -64],
  // Its far top corner broke off.
  brokeDown: [24, -38],
  brokeIn: [18, -45],
  brokeUp: [12, -54],
  brokeBack: [19, -58],
} as const satisfies Record<string, P>;
/** How far down it stands in the ground, at its middle. */
const SUNK = 6;

/** A root over it and on along the floor: its line, how thick it starts, and
 *  whether it leaves another (it grows out of it). */
interface Hold {
  line: readonly P[];
  from: number;
  off?: true;
}
/** No two stones are held the same way. */
const HOLDS: readonly (readonly Hold[])[] = [
  // Down over its front, one end to each side.
  [
    {
      line: [
        [-6, -22],
        [-15, -10],
        [-19, 3],
        [-31, 8],
        [-43, 7],
      ],
      from: 5.5,
      off: true,
    },
    {
      line: [
        [-3, -61],
        [3, -48],
        [-5, -30],
        [2, -12],
        [9, 2],
        [21, 9],
        [38, 10],
      ],
      from: 8,
    },
  ],
  // Wound across it, from its far corner to its near one.
  [
    {
      line: [
        [-8, -33],
        [1, -20],
        [4, -6],
        [10, 5],
        [24, 10],
      ],
      from: 4.5,
      off: true,
    },
    {
      line: [
        [9, -61],
        [8, -49],
        [-6, -35],
        [-19, -22],
        [-24, -6],
        [-30, 5],
        [-44, 8],
      ],
      from: 8.5,
    },
  ],
  // One thin one down its side, and most of the stone bare.
  [
    {
      line: [
        [-15, -60],
        [-14, -44],
        [-19, -26],
        [-16, -8],
        [-20, 4],
        [-32, 9],
        [-45, 9],
      ],
      from: 6,
    },
  ],
  // Along its foot, and one round its broken corner.
  [
    {
      line: [
        [15, -52],
        [14, -36],
        [21, -20],
        [20, -4],
        [28, 6],
        [42, 9],
      ],
      from: 5.5,
      off: true,
    },
    {
      line: [
        [-46, 9],
        [-28, 3],
        [-10, -3],
        [6, 1],
        [16, 9],
        [30, 12],
      ],
      from: 8,
      off: true,
    },
  ],
];

export function standingStone(c: Ctx, s: Stand) {
  const which = Math.floor(s.seed / 7) % HOLDS.length;
  // Each leans its own way: its top is off its foot by this much of its height.
  const lean = [-0.07, 0.05, 0.09, -0.03][which];
  const at = ([x, y]: P): P => [s.x + (x - y * lean) * s.k, s.y + y * s.k];
  // Where it meets the ground, and its shade away from the hall's light.
  bloom(
    c,
    s.x - 20 * s.k,
    s.y + 2 * s.k,
    50 * s.k,
    13 * s.k,
    ROOTS.earthDeep,
    0.75,
  );
  bloom(c, s.x, s.y + 5 * s.k, 34 * s.k, 8 * s.k, [22, 16, 22], 0.8);
  inHall(c, (own) => {
    const face = (
      names: readonly (keyof typeof CORNER)[],
      k: number,
      n: number,
    ) =>
      block(
        own,
        names.map((name) => toHall(...at(CORNER[name]))),
        s.seed + n,
        k,
        0,
      );
    face(["sideLow", "frontLow", "frontTop", "sideTop"], -0.55, 0);
    face(
      ["frontLow", "frontEnd", "brokeDown", "brokeIn", "brokeUp", "frontTop"],
      0.12,
      1,
    );
    face(["frontTop", "brokeUp", "brokeBack", "backTop", "sideTop"], 0.5, 2);
    face(["brokeDown", "brokeIn", "brokeUp", "brokeBack"], -0.2, 3);
  });
  mossy(c, s, at);
  earthRound(c, s);
  inHall(c, (own) => {
    const holds = HOLDS[which].map(({ line, from, off }, i) =>
      limb(
        line.map((p) => toHall(...at(p))),
        {
          from: inUnits(from * s.k),
          to: inUnits(2.2 * s.k),
          seed: s.seed + 31 + i,
          moss: 0.3,
          step: 3,
          ...(off ? { grows: 9 } : {}),
        },
      ),
    );
    drawLimbs(own, holds);
    for (const { spine } of holds) {
      const tip = spine[spine.length - 1];
      goesIn(own, tip.x, tip.y, inUnits(9 * s.k));
    }
  });
}

/** Moss where the damp stays: on its top, and down from its broken corner. */
function mossy(c: Ctx, s: Stand, at: (p: P) => P) {
  const r = rng(s.seed + 41);
  for (let i = 0; i < 34; i++) {
    const far = r() ** 1.4;
    const [x, y] = at([20 - far * 34, -60 + r() * 9 * (1 - far) + r() * 5]);
    const [hx, hy] = toHall(x, y);
    c.fillStyle = css(moss(r() * 1.2 - 0.5, hx, hy));
    cushion(c, x, y, (1.7 + r() * 1.7) * s.k);
  }
}

/** The earth it stands in, up over its lowest edge and flat again beside it. */
function earthRound(c: Ctx, s: Stand) {
  const wide = 37 * s.k;
  const top = (x: number) => {
    const t = (x - s.x) / wide;
    const heaped = Math.max(0, 1 - t * t) ** 0.6 * SUNK * s.k;
    return (
      s.y + 6 * s.k - heaped + (fbm(x / 6, s.seed, 2101, 3) - 0.5) * 5 * s.k
    );
  };
  const pts: P[] = [];
  for (let x = s.x - wide; x <= s.x + wide; x += 2) pts.push([x, top(x)]);
  trace(c, [
    ...pts,
    [s.x + wide * 0.6, s.y + 13 * s.k],
    [s.x - wide * 0.6, s.y + 13 * s.k],
  ]);
  grain(
    c,
    { x: s.x - wide, y: s.y - 6 * s.k, w: wide * 2, h: 22 * s.k },
    1,
    (x, y) => {
      const t = (x - s.x) / wide;
      const out = (y - s.y) / (13 * s.k);
      // It is the floor again before it ends.
      const here = Math.max(0, 1 - t ** 4 - Math.max(0, out) ** 2);
      return [...packedEarth(x, y, (y - top(x)) * 2), here * 255];
    },
  );
}
