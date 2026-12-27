// B: it rules the tides, so it wears one. A breaking wave combed up into a
// quiff, foam for its lip, and a fishbone comb left in it.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  vec,
  viewAt,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { blush, stroke } from "../marks";
import { blend, noise, over, plain, rgb, smooth, tones } from "../materials";
import { paintScene, type Lit, type Part } from "../scene";
import {
  any,
  ball,
  curve,
  flow,
  limb,
  lumps,
  near,
  posed,
  tube,
  type Field,
  type Lump,
} from "../shapes";
import { drop, gill, INK, lotlEye, paw, skin } from "./lotl";
import { paintPearl } from "./pearl";
import { SITTING } from "./sitting";
import { pool } from "./water";

const FRONT = viewAt(0, 0);
const cheek = (side: number) => ball(vec(53 * side, 107, 30), vec(43, 33, 40));
const head: Field = flow([
  [ball(vec(0, 134, 8), vec(80, 64, 64)), 0.1],
  [cheek(1), 16],
  [cheek(-1), 16],
  [ball(vec(0, 104, 52), vec(36, 20, 26)), 14],
]);

/** The wave: up from one temple, over, and curling in round open air. */
const SPINE = curve(
    [
      { x: -30, y: 176, z: 2, r: 40 },
      { x: -56, y: 208, z: 6, r: 38 },
      { x: -46, y: 247, z: 12, r: 33 },
      { x: -4, y: 268, z: 18, r: 28 },
      { x: 44, y: 264, z: 24, r: 22 },
      { x: 78, y: 243, z: 28, r: 15.5 },
      { x: 88, y: 219, z: 30, r: 9.5 },
      { x: 78, y: 204, z: 31, r: 4.5 },
    ],
    9,
  ),
  crest = tube(SPINE),
  roots = flow([
    [ball(vec(2, 164, 0), vec(76, 30, 60)), 0.1],
    // The sea it rises from slopes up to it.
    [ball(vec(-18, 184, 0), vec(52, 30, 50)), 16],
  ]);
/** Its hairline: wet locks, all combed up into the one wave. */
const LOCKS: [x: number, y: number, r: number][] = [
  [-74, 156, 8.5],
  [-58, 163, 9.5],
  [-40, 169, 10],
  [-21, 173, 10],
  [21, 174, 10],
  [40, 170, 10],
  [57, 164, 9.5],
  [73, 157, 8.5],
];
const locks = LOCKS.map(([x, y, r]) => {
  const front = 4 + 60 * Math.sqrt(1 - (x / 88) ** 2);
  return tube(
    curve(
      [
        { x: x + 2, y: y - 4, z: front - 3, r: r * 0.62 },
        { x: x - 1, y: y + 6, z: front - 4, r },
        { x: x * 0.76 - 12, y: y * 0.4 + 118, z: front * 0.72, r: r * 1.2 },
        { x: x * 0.46 - 34, y: 206 - x * 0.05, z: front * 0.5, r: r * 1.15 },
        { x: x * 0.22 - 48, y: 226, z: front * 0.4, r: r * 0.6 },
      ],
      5,
    ),
  ).field;
});
const wave: Field = flow([
  [roots, 0.1],
  [crest.field, 16],
  ...locks.map((lock): [Field, number] => [lock, 4.5]),
]);
const SEA = tones([
    "#063a52",
    "#0a6485",
    "#1493b4",
    "#3cc3d6",
    "#8ce9ea",
    "#dcfffb",
  ]),
  LACE = rgb("#ffffff");
/** Water that runs along the wave: dark bands, light through its thin parts. */
function seaAt(h: Lit) {
  const { way, across } = crest.place(h.p),
    // Below the crest the water only sweeps up toward it, lock by lock.
    low = smooth(3, 11, crest.field(h.p.x, h.p.y, h.p.z)),
    t = Math.max(0, Math.min(1, way)) * (1 - low),
    swept = (h.p.x + 0.42 * h.p.y) * 0.3,
    ripple = noise(vec(way * 3.4, across * 1.2, 2), 8) - 0.5,
    flowing =
      (across * 11 + ripple * 5 + way * 5) * (1 - low) + swept * 0.4 * low,
    band = Math.sin(flowing),
    thin = smooth(0.25, 1, h.edge);
  let c = SEA(
    0.1 +
      h.light * 0.78 +
      thin * 0.2 +
      band * 0.075 +
      t * 0.12 -
      0.1 * (1 - h.open),
  );
  // Threads of foam drawn out along the flow.
  const thread =
    smooth(0.9, 0.985, Math.sin(flowing + 1.9)) *
    smooth(0.12, 0.5, t) *
    smooth(0.35, 0.55, noise(vec(way * 7, across * 2.6, 7), 4));
  c = blend(c, LACE, thread * 0.8);
  c = over(c, rgb("#d8fffb"), 0.4 * h.glint ** 20);
  return over(c, LACE, smooth(0.984, 0.991, h.glint) * 0.95);
}
/** Foam: along the lip that breaks, and a little at the temples. */
const foamAlong = (): Lump[] => {
  const list: Lump[] = [];
  let id = 0;
  const add = (x: number, y: number, z: number, r: number) =>
    list.push({ at: vec(x, y, z), r, id: id++ });
  // Along the outside of the curl, thicker as it comes over.
  for (let i = 24; i < SPINE.length; i++) {
    const p = SPINE[i],
      a = SPINE[i - 1],
      b = SPINE[Math.min(SPINE.length - 1, i + 1)],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / l,
      ny = (b.x - a.x) / l,
      t = i / (SPINE.length - 1),
      big = 3.4 + 4.4 * smooth(0.34, 0.75, t);
    for (const [k, dz] of [
      [0.98, 2],
      [0.86, 15],
      [0.9, -11],
    ])
      if (dz < 10 || (i % 2 && t > 0.62))
        add(
          p.x + nx * p.r * k + 2 * Math.sin(i * 5.1),
          p.y + ny * p.r * k + 1.6 * Math.cos(i * 3.7),
          p.z + dz * (p.r / 26),
          big * (0.78 + 0.3 * Math.sin(i * 2.3 + dz)),
        );
  }
  // The tip breaks into a clutch of beads.
  for (const [x, y, z, r] of [
    [76, 206, 36, 7.4],
    [66, 209, 38, 5.8],
    [84, 199, 36, 5.6],
    [73, 197, 40, 5],
    [58, 214, 38, 3.8],
  ])
    add(x, y, z, r);
  // A little froth left at both temples.
  for (const [x, y, z, r] of [
    [-79, 152, 26, 6],
    [-84, 162, 16, 5],
    [-72, 146, 38, 4.2],
    [78, 152, 26, 6],
    [84, 161, 14, 4.8],
    [71, 146, 38, 4],
  ])
    add(x, y, z, r);
  return list;
};
const foam = lumps(foamAlong(), 4),
  froth = plain({
    ramp: ["#6fb9c8", "#b4e6ea", "#e8fcfa", "#ffffff", "#ffffff"],
    rim: 0.3,
  });

/** A fishbone, just right for a comb. */
const COMB = { at: vec(-76, 226, 46), roll: 0.75 },
  comb = posed(COMB.at, { roll: COMB.roll, yaw: -0.2 }),
  bones: Field[] = [limb(vec(-27, 0, 0), vec(28, 0, 0), 2.7, 2.7)];
for (let i = 0; i < 6; i++) {
  const x = -15 + i * 6.6,
    long = 15 - Math.abs(i - 1.6) * 1.7;
  bones.push(
    limb(vec(x, 0, 0), vec(x + 3, -long, 0), 2.1, 1.3),
    limb(vec(x, 0, 0), vec(x + 3, long * 0.62, 0), 2.1, 1.3),
  );
}
const skull = flow([
    [ball(vec(-30, 0, 0), vec(11.5, 9.5, 5.5)), 0.1],
    [ball(vec(-38, -1, 0), vec(6, 5.5, 4)), 3],
  ]),
  fork = any(
    limb(vec(28, 0, 0), vec(38, 9, 0), 3.2, 1.8),
    limb(vec(28, 0, 0), vec(38, -9, 0), 3.2, 1.8),
  );
const bone = plain({
  ramp: ["#8a6f56", "#c9b092", "#efe0c2", "#fffaea", "#ffffff"],
  sheen: 0.3,
  grain: 0.05,
  fine: 0.5,
});

const gillsOn = (side: number): Part[] => [
  gill(`top${side}`, {
    root: vec(70 * side, 150, -6),
    mid: vec(104 * side, 172, -12),
    tip: vec(132 * side, 200, -14),
    plume: 19,
  }),
  gill(`mid${side}`, {
    root: vec(76 * side, 132, -6),
    mid: vec(118 * side, 142, -12),
    tip: vec(154 * side, 152, -14),
    plume: 18,
  }),
  gill(`low${side}`, {
    root: vec(72 * side, 114, -8),
    mid: vec(110 * side, 110, -14),
    tip: vec(142 * side, 104, -16),
    plume: 15,
  }),
];
const PARTS: Part[] = [
  {
    name: "head",
    field: head,
    paint: (h) => {
      const under = smooth(112, 96, h.p.y) * smooth(0.05, 0.5, h.seen.z);
      return skin(h, under * 0.9);
    },
    ink: INK,
    fold: 9,
  },
  {
    name: "wave",
    field: near(vec(2, 218, 14), 122, wave),
    paint: seaAt,
    ink: [6, 44, 66],
    fold: 9,
    feel: 1,
  },
  {
    name: "foam",
    field: near(vec(2, 218, 20), 122, foam.field),
    paint: (h) => froth(h, 0.12),
    ink: [16, 86, 112],
  },
  {
    name: "comb",
    field: near(COMB.at, 50, comb.field(any(...bones, skull, fork))),
    paint: (h) => {
      const p = comb.own(h.p.x, h.p.y, h.p.z),
        eye = smooth(3.4, 2.6, Math.hypot(p.x + 33, p.y - 1.6));
      return blend(bone(h, 0.08), rgb("#4a3324"), eye);
    },
    ink: [58, 40, 34],
    fold: 2.5,
  },
  ...SITTING,
  ...[1, -1].map((side) =>
    // On its hips, chest out.
    paw(
      `paw${side}`,
      vec(44 * side, 74, 22),
      vec(88 * side, 62, 26),
      vec(58 * side, 40, 46),
      vec(-0.8 * side, -0.42, 0.3),
      0.92,
    ),
  ),
  ...gillsOn(1),
  ...gillsOn(-1),
];

function paintSmile(ctx: Ctx) {
  const at = (x: number, y: number, z: number) => FRONT.at(vec(x, y, z)),
    a = at(-34, 101, 66),
    b = at(2, 89, 82),
    c = at(40, 108, 64);
  stroke(ctx, [a, b, c], 2.6, "#5a1838", 0.55);
  stroke(
    ctx,
    [
      { x: a.x - 4, y: a.y - 4 },
      { x: a.x - 5, y: a.y },
      { x: a.x, y: a.y + 3 },
    ],
    1.3,
    "#5a1838",
  );
  stroke(
    ctx,
    [
      { x: c.x + 2, y: c.y - 6 },
      { x: c.x + 6, y: c.y - 1 },
      { x: c.x + 1, y: c.y + 4 },
    ],
    1.5,
    "#5a1838",
  );
  for (const x of [-4, 5]) {
    const n = at(x, 115, 76);
    stroke(
      ctx,
      [
        { x: n.x - 1.6, y: n.y },
        { x: n.x, y: n.y + 1 },
        { x: n.x + 1.6, y: n.y },
      ],
      1.3,
      "#0a4a5c",
    );
  }
}
export function paintQuiff(ctx: Ctx) {
  pool(ctx, 134, 34, 0);
  paintScene(ctx, PARTS, FRONT);
  paintPearl(ctx, FRONT.at(vec(0, 160, 66)), 12);
  for (const side of [-1, 1] as const) {
    blush(ctx, FRONT.at(vec(61 * side, 111, 60)), 16, 10, "#ff5f86", 0.6);
    lotlEye(
      ctx,
      FRONT,
      vec(37 * side, 131, 64),
      side,
      {
        lid: 0.36,
        tilt: -0.02,
        lower: 0.16,
        glance: 0.12 * side,
        drop: -0.04,
        pupil: 0.9,
      },
      19,
      19,
    );
  }
  paintSmile(ctx);
  drop(ctx, 112, -262, 4.6, -0.9);
  drop(ctx, 126, -240, 3.2, -1.1);
  drop(ctx, 96, -284, 3, -0.7);
}
