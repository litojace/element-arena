// B: five more minutes. It came to the fight in bed: rolled in its night-sky
// quilt to the chin, a corner of it flopped over its head, stars falling out.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import { openEye } from "../../../../apps/client/src/boss-redesign/kit/eye";
import { DREAM } from "../../../../apps/client/src/boss-redesign/snoozaku/palette";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush, stroke } from "../marks";
import { plain, smooth } from "../materials";
import { paintScene, type Lit, type Part } from "../scene";
import {
  ball,
  curve,
  flow,
  near,
  posed,
  star,
  tube,
  type Field,
} from "../shapes";
import { coat, cream, gold, goldStar, INK, nostrils, paw, trunk } from "./baku";

const FRONT = viewAt(0, 0);
/** The quilt, sewn in puffed diamonds: where a point lies among them. */
const DIAMOND = 30;
const sewn = (x: number, y: number, z: number) => {
  const round = Math.atan2(x, z + 8) * 82,
    u = (round + y) / DIAMOND,
    v = (round - y) / DIAMOND;
  return { u, v, i: Math.floor(u), j: Math.floor(v) };
};
/** 0 on a seam, 1 in the middle of a diamond. */
const puffed = (x: number, y: number, z: number) => {
  const { u, v } = sewn(x, y, z);
  return Math.abs(Math.sin(u * Math.PI) * Math.sin(v * Math.PI));
};
const OPEN = { at: vec(0, 178, 74), size: vec(63, 56, 62) };
const roll: Field = flow([
  [ball(vec(0, 66, 0), vec(100, 84, 78)), 0.1],
  [ball(vec(0, 182, 0), vec(84, 76, 66)), 40],
  // It lies in heaps round its feet.
  [ball(vec(0, 16, 6), vec(112, 34, 88)), 26],
]);
const corner = tube(
  curve(
    [
      { x: 0, y: 232, z: 0, r: 40 },
      { x: 10, y: 256, z: 2, r: 25 },
      { x: 34, y: 272, z: 6, r: 15 },
      { x: 62, y: 268, z: 12, r: 9 },
      { x: 78, y: 250, z: 18, r: 5 },
    ],
    8,
  ),
);
const wrapped = flow([
    [roll, 0.1],
    [corner.field, 18],
  ]),
  hole = ball(OPEN.at, OPEN.size);
const quilt: Field = (x, y, z) => {
  let d = wrapped(x, y, z);
  if (d < 16) {
    const a = Math.atan2(x, z),
      low = smooth(46, 2, y);
    // Puffed between its seams, and in heavy folds where it meets the floor.
    d -= 3.4 * puffed(x, y, z) ** 0.6;
    d -= low * (4 + 8 * Math.cos(a * 11 + Math.sin(a * 3) * 1.2));
  }
  return Math.max(d, -hole(x, y, z), -y) * 0.72;
};
const night = plain({
  ramp: DREAM.knit,
  sheen: 0.32,
  rim: 0.4,
  sky: "#b9b2ff",
});
/** Is this point in a five-pointed star `r` wide about the middle? */
const inStar = (x: number, y: number, r: number) => {
  const turn = (Math.PI * 2) / 5,
    a = Math.abs(((Math.atan2(x, y) + turn * 5.5) % turn) - turn / 2),
    k = a / (turn / 2);
  return Math.hypot(x, y) < r * (1 - 0.56 * Math.min(1, k * 1.15));
};
function paintQuilt(h: Lit) {
  const { x, y, z } = h.p,
    { u, v, i, j } = sewn(x, y, z),
    seam = puffed(x, y, z);
  let c = night(
    h,
    0.07 + 0.1 * smooth(0.1, 0.8, seam) - 0.16 * smooth(0.16, 0.02, seam),
  );
  // Gold thread, sewn in every other diamond.
  const mx = ((u - i - 0.5 + (v - j - 0.5)) * DIAMOND) / 2,
    my = ((u - i - 0.5 - (v - j - 0.5)) * DIAMOND) / 2;
  if (y < 224 && (i + 2 * j) % 3 === 0 && inStar(mx, my, 8.6))
    c = gold(h, 0.08);
  else if (y < 236 && (i + 2 * j) % 3 !== 0 && Math.hypot(mx, my) < 1.7)
    c = gold(h, 0.1);
  return c;
}
/** Its bound edge: round the face, then down the front where it wraps over. */
const hem = (points: Vec[], r = 7) =>
  tube(
    curve(
      points.map((p) => ({ ...p, r })),
      6,
    ),
  );
const RING = Array.from({ length: 21 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2,
      x = Math.cos(a) * 62,
      y = Math.sin(a) * 55;
    return vec(x, 178 + y, 48 + 16 * Math.cos(x / 44) - 4 * (y / 55) ** 2);
  }),
  ring = hem(RING, 8),
  LAP = [
    vec(8, 124, 66),
    vec(20, 102, 76),
    vec(25, 72, 84),
    vec(17, 40, 90),
    vec(2, 10, 98),
  ],
  lap = hem(LAP, 6.4);
const rope =
  (path: ReturnType<typeof tube>, turns: number): Field =>
  (x, y, z) => {
    const d = path.field(x, y, z);
    if (d > 4) return d - 1;
    const { way, across } = path.place(vec(x, y, z));
    return (d - 1 * Math.sin(way * turns + across * 1.8)) * 0.85;
  };
const trim = (name: string, field: Field): Part => ({
  name,
  field,
  paint: (h) => cream(h, 0.06),
  ink: INK,
  feel: 0.8,
});
const face: Field = flow([
  [ball(vec(0, 178, 14), vec(64, 57, 44)), 0.1],
  [ball(vec(0, 164, 36), vec(36, 28, 26)), 14],
]);
const CLASP = vec(25, 74, 96),
  TASSEL = vec(82, 233, 22),
  FALLEN: [Vec, number, number, number][] = [
    [vec(-142, 9, 52), 15, 0.5, -0.95],
    [vec(146, 8, 40), 13, -0.3, -1.05],
    [vec(130, 8, 116), 9.5, 0.45, -0.8],
  ];
const PARTS: Part[] = [
  {
    name: "quilt",
    field: near(vec(0, 128, 0), 176, quilt),
    paint: paintQuilt,
    ink: INK,
    fold: 9,
    feel: 1,
  },
  trim("ring", near(vec(0, 178, 50), 74, rope(ring, 190))),
  trim("lap", near(vec(14, 68, 82), 76, rope(lap, 78))),
  {
    name: "face",
    field: near(vec(0, 176, 20), 66, face),
    paint: (h) => coat(h),
    ink: INK,
  },
  ...trunk(
    [
      { x: 0, y: 180, z: 56, r: 16.5 },
      { x: 0, y: 162, z: 78, r: 15.5 },
      { x: 1, y: 138, z: 92, r: 13.6 },
      { x: -2, y: 112, z: 100, r: 12.5 },
      { x: -14, y: 94, z: 108, r: 11.5 },
      { x: -28, y: 96, z: 113, r: 11 },
    ],
    vec(-31, 98, 114),
  ),
  // Both paws hold it shut under the chin.
  ...paw(
    "handR",
    vec(-46, 118, 62),
    vec(-34, 122, 82),
    vec(0.86, -0.32, 0.4),
    0.86,
  ),
  ...paw(
    "handL",
    vec(48, 116, 62),
    vec(36, 120, 82),
    vec(-0.86, -0.32, 0.4),
    0.86,
  ),
  ...paw(
    "footR",
    vec(-46, 14, 70),
    vec(-50, 13, 100),
    vec(-0.1, -0.12, 0.95),
    0.96,
  ),
  ...paw(
    "footL",
    vec(46, 14, 70),
    vec(50, 13, 100),
    vec(0.1, -0.12, 0.95),
    0.96,
  ),
  goldStar(
    "tassel",
    near(TASSEL, 20, posed(TASSEL, { roll: 0.3 }).field(star(14, 6))),
  ),
  // Its heart: the star that pins the quilt shut.
  goldStar(
    "clasp",
    near(CLASP, 22, posed(CLASP, { roll: -0.15, tip: 0.1 }).field(star(16, 8))),
  ),
  ...FALLEN.map(([at, r, roll, tip], i) =>
    goldStar(
      `fallen${i}`,
      near(at, r + 6, posed(at, { roll, tip }).field(star(r, r * 0.42))),
    ),
  ),
];
export function paintBurrito(ctx: Ctx) {
  floorShade(ctx, 0, 4, 142, 40, "#241a4a");
  paintScene(ctx, PARTS, FRONT);
  const at = (x: number, y: number, z: number) => FRONT.at(vec(x, y, z));
  nostrils(ctx, at(-34, 98, 126), -0.2);
  for (const side of [-1, 1] as const) {
    blush(ctx, at(39 * side, 163, 52), 10, 7.5, DREAM.blush, 0.6);
    openEye(
      ctx,
      {
        at: at(32 * side, 183, 56),
        w: 16.5,
        h: 16.5,
        out: side,
        plump: true,
        fine: 1,
        lashes: [
          [0, 0.36, -0.16, 2.2],
          [2, 0.3, -0.34, 1.8],
        ],
      },
      {
        lid: 0.5,
        tilt: -0.12,
        lower: 0.12,
        glance: 0.05,
        drop: 0.12,
        pupil: 0.95,
      },
      {
        skin: DREAM.fur,
        iris: DREAM.iris,
        gleam: DREAM.gleam,
        dark: DREAM.dark,
        sky: DREAM.sky,
      },
    );
    const a = at(18 * side, 210, 54),
      c = at(44 * side, 202, 48);
    stroke(
      ctx,
      [a, { x: (a.x + c.x) / 2, y: a.y - 3 }, c],
      3.6,
      DREAM.brow,
      0.4,
    );
    stroke(
      ctx,
      [at(15 * side, 152, 66), at(23 * side, 143, 64), at(33 * side, 149, 60)],
      2.4,
      DREAM.mouth,
      0.4,
    );
  }
}
