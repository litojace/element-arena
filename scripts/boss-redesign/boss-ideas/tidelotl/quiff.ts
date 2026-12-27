// B: it rules the tides, so it wears one. A breaking wave combed up into a
// quiff, foam for its lip, and a fishbone comb left in it.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  vec,
  viewAt,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import {
  blush,
  stroke,
} from "../../../../apps/client/src/boss-redesign/sculpt/marks";
import {
  blend,
  noise,
  over,
  plain,
  rgb,
  smooth,
  tones,
} from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import {
  paintScene,
  type Lit,
  type Part,
} from "../../../../apps/client/src/boss-redesign/sculpt/scene";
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
} from "../../../../apps/client/src/boss-redesign/sculpt/shapes";
import { drop, gill, INK, lotlEye, paw, pearl, skin } from "./lotl";
import { SITTING } from "./sitting";
import { pool } from "./water";

const FRONT = viewAt(0, 0);
const cheek = (side: number) => ball(vec(44 * side, 122, 34), vec(42, 33, 38));
const head: Field = flow([
  [ball(vec(0, 144, 8), vec(84, 58, 64)), 0.1],
  [cheek(1), 14],
  [cheek(-1), 14],
  [ball(vec(0, 118, 52), vec(36, 20, 26)), 14],
]);

/** The wave: up from one temple, over, and curling in on itself. */
const SPINE = curve(
    [
      { x: -52, y: 176, z: 6, r: 30 },
      { x: -58, y: 208, z: 12, r: 35 },
      { x: -34, y: 243, z: 20, r: 35 },
      { x: 12, y: 254, z: 26, r: 32 },
      { x: 54, y: 240, z: 32, r: 25 },
      { x: 70, y: 214, z: 36, r: 17 },
      { x: 56, y: 197, z: 38, r: 10.5 },
      { x: 40, y: 203, z: 38, r: 5 },
    ],
    9,
  ),
  crest = tube(SPINE),
  roots = ball(vec(4, 184, 2), vec(76, 30, 58));
const wave: Field = flow([
  [roots, 0.1],
  [crest.field, 16],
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
    t = Math.max(0, Math.min(1, way)),
    ripple = noise(vec(way * 9, across * 1.4, 2), 8) - 0.5,
    band = Math.sin(across * 6.4 + ripple * 5 + way * 5),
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
    smooth(0.9, 0.985, Math.sin(across * 6.4 + ripple * 5 + way * 5 + 1.9)) *
    smooth(0.12, 0.5, t) *
    smooth(0.35, 0.55, noise(vec(way * 14, across * 2, 7), 4));
  c = blend(c, LACE, thread * 0.8);
  c = over(c, rgb("#d8fffb"), 0.4 * h.glint ** 20);
  return over(c, LACE, smooth(0.984, 0.991, h.glint) * 0.95);
}
/** Foam: along the lip that breaks, and round the forehead as a hairline. */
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
      if (dz < 10 || i % 2)
        add(
          p.x + nx * p.r * k + 2 * Math.sin(i * 5.1),
          p.y + ny * p.r * k + 1.6 * Math.cos(i * 3.7),
          p.z + dz * (p.r / 26),
          big * (0.78 + 0.3 * Math.sin(i * 2.3 + dz)),
        );
  }
  // The tip breaks into a clutch of beads.
  for (const [x, y, z, r] of [
    [38, 204, 42, 7.4],
    [31, 198, 46, 5.4],
    [44, 195, 48, 6],
    [30, 208, 44, 4.6],
    [36, 190, 50, 4],
  ])
    add(x, y, z, r);
  // The hairline.
  for (let i = 0; i <= 22; i++) {
    const a = -1.42 + (i / 22) * 2.84,
      x = Math.sin(a) * 77,
      z = 4 + Math.cos(a) * 57;
    add(
      x,
      176 + 7 * Math.cos(a * 1.2) + 2.5 * Math.sin(i * 2.4),
      z,
      6.4 + 2 * Math.sin(i * 1.9),
    );
  }
  return list;
};
const foam = lumps(foamAlong(), 4),
  froth = plain({
    ramp: ["#6fb9c8", "#b4e6ea", "#e8fcfa", "#ffffff", "#ffffff"],
    rim: 0.3,
  });

/** A fishbone, just right for a comb. */
const COMB = { at: vec(-74, 232, 48), roll: 0.62 },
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
    root: vec(70 * side, 164, -6),
    mid: vec(104 * side, 186, -12),
    tip: vec(132 * side, 214, -14),
    plume: 19,
  }),
  gill(`mid${side}`, {
    root: vec(76 * side, 146, -6),
    mid: vec(118 * side, 156, -12),
    tip: vec(154 * side, 166, -14),
    plume: 18,
  }),
  gill(`low${side}`, {
    root: vec(72 * side, 128, -8),
    mid: vec(110 * side, 124, -14),
    tip: vec(142 * side, 118, -16),
    plume: 15,
  }),
];
const PARTS: Part[] = [
  {
    name: "head",
    field: head,
    paint: (h) => {
      const under = smooth(126, 110, h.p.y) * smooth(0.05, 0.5, h.seen.z);
      return skin(h, under * 0.9);
    },
    ink: INK,
    fold: 9,
  },
  {
    name: "wave",
    field: near(vec(2, 220, 14), 112, wave),
    paint: seaAt,
    ink: [6, 44, 66],
    fold: 5,
    feel: 1,
  },
  {
    name: "foam",
    field: near(vec(2, 218, 20), 112, foam.field),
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
  ...pearl(vec(0, 168, 66), 12.5),
];

function paintSmile(ctx: Ctx) {
  const at = (x: number, y: number, z: number) => FRONT.at(vec(x, y, z)),
    a = at(-34, 116, 66),
    b = at(2, 104, 82),
    c = at(40, 122, 64);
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
    const n = at(x, 130, 76);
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
  for (const side of [-1, 1] as const) {
    blush(ctx, FRONT.at(vec(60 * side, 126, 62)), 16, 10, "#ff5f86", 0.6);
    lotlEye(
      ctx,
      FRONT,
      vec(37 * side, 146, 62),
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
  drop(ctx, 104, -262, 4.6, -0.9);
  drop(ctx, 118, -240, 3.2, -1.1);
  drop(ctx, 88, -280, 3, -0.7);
}
