// A: it rammed a pillar of the coliseum so hard that the top broke off and
// stuck between its horns. It says it is a crown.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import { RAID } from "../../../../apps/client/src/boss-redesign/cragmuff/palette";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import {
  blend,
  noise,
  at as scaledTo,
  smooth,
  stone,
  wool,
} from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import { plain } from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import {
  paintScene,
  type Part,
} from "../../../../apps/client/src/boss-redesign/sculpt/scene";
import {
  ball,
  box,
  lumps,
  near,
  posed,
  spread,
  type Field,
  type Lump,
} from "../../../../apps/client/src/boss-redesign/sculpt/shapes";
import {
  cluster,
  ear,
  face,
  gem,
  heart,
  horn,
  INK,
  leg,
  paintRamFace,
} from "./ram";

const FRONT = viewAt(0, 0);
const BODY = { at: vec(0, 84, -12), size: vec(92, 58, 70) },
  HEAD = vec(0, 128, 66),
  CROWN = { at: vec(4, 202, 34), roll: -0.17 };

/** Curls all over the body, and a thick topknot under the crown. */
const curls: Lump[] = [
  ...spread(135).map((d, i) => {
    const wide = 1 + 0.05 * Math.sin(i * 7.3);
    return {
      at: vec(
        BODY.at.x + d.x * BODY.size.x * wide,
        BODY.at.y + d.y * BODY.size.y * wide,
        BODY.at.z + d.z * BODY.size.z * wide,
      ),
      r: 15.5 + 3.5 * Math.sin(i * 3.1),
      id: i,
    };
  }),
];
const knot: Lump[] = [
  [-30, 166, 78, 10],
  [-17, 163, 92, 11.5],
  [0, 160, 98, 12.5],
  [16, 163, 93, 11.5],
  [30, 167, 80, 10],
  [-10, 173, 86, 12],
  [11, 173, 86, 12],
  [0, 150, 104, 8],
].map(([x, y, z, r], i) => ({ at: vec(x, y, z), r, id: i * 3 + 1 }));
const fleece = lumps(curls),
  topknot = lumps(knot);
const inner = ball(BODY.at, vec(95, 61, 73));

const block = posed(CROWN.at, { roll: CROWN.roll, yaw: 0.16 }),
  course = stone([
    "#5a452f",
    "#8d7352",
    "#bfa27a",
    "#dcc49a",
    "#f0dfbc",
    "#fff6de",
  ]),
  base = stone([
    "#3d3630",
    "#625a51",
    "#8c8377",
    "#b0a798",
    "#d0c8b8",
    "#ece5d6",
  ]);
/** Where the pillar snapped: teeth of stone, tallest in the middle. */
const snapped = (x: number, z: number) => {
  const teeth: [number, number][] = [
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
  ];
  const u = x + z * 0.16;
  let y = teeth[0][1];
  for (let i = 1; i < teeth.length; i++) {
    const [a, ya] = teeth[i - 1],
      [b, yb] = teeth[i];
    if (u >= a && u <= b) y = ya + ((yb - ya) * (u - a)) / (b - a);
  }
  return y - Math.max(0, -z) * 0.22 + 3 * noise(vec(x * 0.16, 1, z * 0.16), 7);
};
const shaft = box(vec(47, 60, 36), 3),
  plinth = box(vec(54, 9.5, 43), 3.2);
const SEAM = 2;
const pillar: Field = near(CROWN.at, 92, (px, py, pz) => {
  const p = block.own(px, py, pz),
    seam =
      Math.abs(p.y - SEAM) < 1.4 ||
      (Math.abs(p.x - (p.y > SEAM ? -16 : 10)) < 1.2 && p.z > 0)
        ? 1.2
        : 0,
    d = Math.max(shaft(p.x, p.y, p.z) + seam, (p.y - snapped(p.x, p.z)) * 0.42);
  return Math.min(d, plinth(p.x, p.y + 27, p.z)) * 0.92;
});
const MOSS = ["#26361a", "#3f5a24", "#5f7f34", "#86a34c", "#b5c878"];
const moss = plain({ ramp: MOSS, grain: 0.22, fine: 0.5 });
const paintPillar: Part["paint"] = (h) => {
  const p = block.own(h.p.x, h.p.y, h.p.z),
    low = p.y < -17,
    seam =
      Math.abs(p.y - SEAM) < 1.8 ||
      (Math.abs(p.x - (p.y > SEAM ? -16 : 10)) < 1.6 && p.z > 0),
    c = low ? base(h, p) : course(h, p, seam ? 1 : 0),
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
      smooth(-0.2, 0.3, h.seen.y + 0.25);
  return blend(c, moss(h), grows);
};
/** The gold stud every pillar of the coliseum wears, now the crown's jewel. */
const stud = posed(CROWN.at, { roll: CROWN.roll, yaw: 0.16 }),
  gold = plain({
    ramp: ["#6b3206", "#b06a0e", "#eaa523", "#ffd75c", "#fff6c4"],
    sheen: 0.7,
    wet: 0.8,
  });
const jewel: Part[] = [
  {
    name: "stud",
    field: stud.field(
      near(vec(3, -8, 38), 24, ball(vec(3, -8, 38), vec(13, 13, 5))),
    ),
    paint: (h) => gold(h),
    ink: INK,
  },
  {
    name: "jewel",
    field: stud.field(
      near(vec(3, -8, 42), 18, ball(vec(3, -8, 41), vec(8, 8, 6))),
    ),
    paint: (h) => gem(h, 0.06),
    ink: INK,
  },
];
const inCrown = (x: number, y: number, z: number): Vec => {
  const c = Math.cos(CROWN.roll),
    s = Math.sin(CROWN.roll);
  return vec(
    CROWN.at.x + x * c - y * s,
    CROWN.at.y + x * s + y * c,
    CROWN.at.z + z,
  );
};
/** Crumbs of the pillar, caught in its wool. */
const crumb = (
  x: number,
  y: number,
  z: number,
  r: number,
  turn: number,
): Part => {
  const p = posed(vec(x, y, z), { roll: turn, yaw: turn * 2, tip: turn });
  return {
    name: `crumb${x}`,
    field: p.field(box(vec(r, r * 0.8, r * 0.9), r * 0.3)),
    paint: (h) => course(h, h.p),
    ink: INK,
  };
};
const wooly = wool(RAID.fleece, fleece.of, BODY.at),
  creamy = wool(RAID.cream, topknot.of);
const PARTS: Part[] = [
  {
    name: "fleece",
    field: (x, y, z) => {
      const d = inner(x, y, z);
      return d > 32 ? d - 24 : Math.min(d, fleece.field(x, y, z));
    },
    paint: (h) => wooly(h),
    ink: INK,
    fold: 7,
    feel: 1,
  },
  {
    name: "topknot",
    field: near(vec(0, 160, 88), 46, topknot.field),
    paint: (h) => creamy(h),
    ink: INK,
    fold: 5,
  },
  face(HEAD),
  ear(vec(40, 112, 60), vec(75, 92, 62), 1),
  ear(vec(40, 112, 60), vec(75, 92, 62), -1),
  horn(1, vec(74, 140, 50)),
  horn(-1, vec(74, 140, 50)),
  {
    name: "pillar",
    field: pillar,
    paint: paintPillar,
    ink: INK,
    fold: 5,
    feel: 0.5,
  },
  ...jewel,
  cluster("sprout", inCrown(34, 12, 30), [
    [-0.5, 0.35, 26, 7, 4],
    [0.1, 0.45, 34, 8, 0],
    [0.7, 0.3, 20, 6, -6],
  ]),
  heart(vec(0, 50, 72)),
  ...leg(34, 30),
  ...leg(-34, 30),
  ...leg(40, -46, 40, 0.92),
  ...leg(-40, -46, 40, 0.92),
  crumb(-66, 128, 26, 7, 0.5),
  crumb(60, 88, 54, 6, 1.1),
  crumb(98, 5, 44, 6.5, 0.4),
  crumb(-106, 4, 30, 5, 0.9),
];

export function paintCrowned(ctx: Ctx) {
  floorShade(ctx, 0, 8, 138, 40, "#2a1a10");
  paintScene(ctx, PARTS, FRONT);
  paintRamFace(ctx, FRONT, HEAD, {
    lid: 0.4,
    tilt: 0.12,
    brows: [
      [-4, 1],
      [2, 10],
    ],
    drop: -0.14,
    smirk: 0.55,
  });
}
