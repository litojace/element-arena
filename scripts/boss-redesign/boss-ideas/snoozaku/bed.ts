// D: it carries its bed as a snail does its house, so that wherever the fight
// is, it is already in bed: tucked in to the chin, walking asleep.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import { DREAM } from "../../../../apps/client/src/boss-redesign/snoozaku/palette";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush, stroke } from "../marks";
import { noise, plain, rgb, smooth, tones, type Rgb } from "../materials";
import { paintScene, type Lit, type Part } from "../scene";
import {
  ball,
  box,
  curve,
  flow,
  frontOf,
  limb,
  near,
  posed,
  tube,
  type Field,
} from "../shapes";
import {
  asleep,
  coat,
  ear,
  goldStar,
  INK,
  nail,
  nostrils,
  star,
  trunk,
} from "./baku";

const FRONT = viewAt(0, 0);
const WOOD = tones(["#4a2010", "#8a4520", "#c4743a", "#eba765", "#ffdcaa"]),
  WOOD_INK: Rgb = [62, 24, 14],
  LINEN_INK: Rgb = [70, 58, 110];
/** Planed wood: long grain across it, a wax shine. */
const wood = (h: Lit, lift = 0): Rgb => {
  const g = noise(vec(h.p.x * 0.05, h.p.y * 0.42, h.p.z * 0.05), 3) - 0.5;
  const c = WOOD(h.light * 1.05 + lift + g * 0.24);
  return c.map((v) =>
    Math.min(255, v + 90 * smooth(0.96, 0.99, h.glint)),
  ) as Rgb;
};
const linen = plain({
  ramp: ["#8f8fb8", "#c4c6e0", "#eceefa", "#ffffff", "#ffffff"],
  rim: 0.2,
  sheen: 0.15,
});
const PATCHES = [
  ["#8a2f22", "#d8583a", "#ff8a5c", "#ffc49a"],
  ["#9a6410", "#e0a024", "#ffcc52", "#ffeeb0"],
  ["#1c6a6a", "#33a396", "#74d6bf", "#cdf6e4"],
  ["#a87a5c", "#e2bf98", "#fbe6c6", "#fffaf0"],
].map((r) => plain({ ramp: r, rim: 0.2, grain: 0.04, fine: 0.5 }));
const PATCH = 33;
/** Sewn squares, each its own cloth, dark in the seams between. */
const patchwork = (h: Lit): Rgb => {
  const { x, y, z } = h.p,
    // Unrolled: over the top, then down the front and the sides.
    down = 120 - y + (74 - Math.min(74, z)) * 0.5,
    u = x / PATCH + 0.5,
    v = down / PATCH + 0.2,
    i = Math.floor(u),
    j = Math.floor(v),
    edge = Math.min(u - i, 1 - (u - i), v - j, 1 - (v - j)),
    paint = PATCHES[(((i + 2 * j) % 4) + 4) % 4],
    c = paint(h, 0.05);
  const seam = smooth(0.075, 0.02, edge);
  return c.map((k, n) => k + (rgb("#6a3328")[n] - k) * seam * 0.6) as Rgb;
};
const head: Field = flow([
  [ball(vec(0, 164, 46), vec(72, 56, 50)), 0.1],
  [ball(vec(-34, 148, 62), vec(30, 26, 30)), 14],
  [ball(vec(34, 148, 62), vec(30, 26, 30)), 14],
]);
const on = (x: number, y: number) => frontOf(head, x, y);
const post = (x: number, z: number, top: number): Part[] => {
  const cap = vec(x, top + 11, z);
  return [
    {
      name: `post${x},${z}`,
      field: near(
        vec(x, (top + 40) / 2, z),
        (top - 40) / 2 + 20,
        posed(vec(x, (top + 44) / 2, z), {}).field(
          box(vec(11, (top - 44) / 2, 11), 5),
        ),
      ),
      paint: (h) => wood(h),
      ink: WOOD_INK,
    },
    {
      name: `cap${x},${z}`,
      field: near(cap, 20, ball(cap, vec(15, 14, 15))),
      paint: (h) => wood(h, 0.1),
      ink: WOOD_INK,
    },
  ];
};
/** The headboard: a tall arch with a carved rim. */
const arch =
  (wide: number, tall: number): Field =>
  (x, y, z) =>
    Math.max(
      (Math.hypot(x / wide, Math.max(0, y - 150) / (tall - 150)) - 1) *
        Math.min(wide, tall - 150),
      Math.abs(z + 58) - 9,
      60 - y,
    ) * 0.8;
const BOARD = arch(106, 284),
  PANEL = arch(86, 264);
const PILLOW: Field = (x, y, z) =>
  // Plump in the middle, pinched to an ear at each corner.
  (ball(vec(0, 180, -8), vec(106, 52, 26))(x, y, z) -
    9 *
      smooth(0.55, 0.95, Math.abs(x) / 100) *
      smooth(0.35, 0.95, Math.abs(y - 180) / 46)) *
  0.8;
/** The sheet folded back over the blanket, up to its chin. */
const SHEET = tube(
  curve(
    [
      { x: -108, y: 112, z: 34, r: 12 },
      { x: -76, y: 120, z: 68, r: 14 },
      { x: 0, y: 112, z: 90, r: 15 },
      { x: 76, y: 120, z: 68, r: 14 },
      { x: 108, y: 112, z: 34, r: 12 },
    ],
    8,
  ),
).field;
const leg = (s: number): Part[] => [
  {
    name: `leg${s}`,
    field: near(
      vec(56 * s, 32, 34),
      52,
      flow([
        [limb(vec(54 * s, 62, 30), vec(56 * s, 26, 34), 29, 30), 0.1],
        [ball(vec(56 * s, 13, 38), vec(33, 13, 30)), 6],
      ]),
    ),
    paint: (h) => coat(h),
    ink: INK,
  },
  ...[-1, 0, 1].map((i): Part => {
    const at = vec(56 * s + i * 18, 9, 65 - Math.abs(i) * 6);
    return {
      name: `nail${s},${i}`,
      field: near(at, 12, ball(at, vec(8, 7.4, 5))),
      paint: (h) => nail(h, 0.1),
      ink: INK,
    };
  }),
];
const HEART = vec(0, 259, -44);
const PARTS: Part[] = [
  {
    name: "board",
    field: (x, y, z) =>
      Math.max(BOARD(x, y, z), -Math.max(PANEL(x, y, z + 14), -(z + 56))),
    paint: (h) => wood(h, h.p.z < -52 ? -0.06 : 0.06),
    ink: WOOD_INK,
  },
  ...post(-112, -58, 190),
  ...post(112, -58, 190),
  ...post(-112, 62, 112),
  ...post(112, 62, 112),
  {
    name: "rail",
    field: near(
      vec(0, 76, 0),
      135,
      posed(vec(0, 74, 0), {}).field(box(vec(112, 15, 66), 5)),
    ),
    paint: (h) => wood(h, 0.02),
    ink: WOOD_INK,
  },
  {
    name: "mattress",
    field: near(
      vec(0, 96, 0),
      130,
      posed(vec(0, 96, 0), {}).field(box(vec(102, 13, 60), 11)),
    ),
    paint: (h) => linen(h),
    ink: LINEN_INK,
  },
  {
    name: "pillow",
    field: PILLOW,
    paint: (h) => linen(h, 0.08),
    ink: LINEN_INK,
  },
  {
    // Tucked in: over its belly, then hanging down the front.
    name: "blanket",
    field: flow([
      [ball(vec(0, 100, 26), vec(112, 34, 56)), 0.1],
      [
        posed(vec(0, 80, 74), {}).field((x, y, z) => {
          const fold = 3.2 * Math.sin(x * 0.13) * smooth(20, -26, y);
          return box(vec(99, 30, 9), 8)(x, y, z - fold) * 0.85;
        }),
        12,
      ],
    ]),
    paint: patchwork,
    ink: [84, 34, 36],
  },
  { name: "sheet", field: SHEET, paint: (h) => linen(h, 0.06), ink: LINEN_INK },
  ...[1, -1].map((s) => ({
    name: `mitt${s}`,
    field: near(
      vec(62 * s, 122, 88),
      32,
      ball(vec(62 * s, 122, 88), vec(20, 17, 17)),
    ),
    paint: (h: Lit) => coat(h, 0.03),
    ink: INK,
  })),
  { name: "head", field: head, paint: (h) => coat(h, 0.02), ink: INK },
  ear(vec(-74, 196, 34), 30, -1),
  ear(vec(74, 196, 34), 30, 1),
  ...trunk(
    [
      { x: 0, y: 160, z: 88, r: 20 },
      { x: 0, y: 140, z: 108, r: 18 },
      { x: -1, y: 112, z: 122, r: 15.5 },
      { x: 2, y: 88, z: 116, r: 13.5 },
      { x: 16, y: 74, z: 114, r: 12.5 },
      { x: 32, y: 80, z: 116, r: 12 },
    ],
    vec(35, 84, 117),
  ),
  ...leg(1),
  ...leg(-1),
  goldStar("heart", near(HEART, 24, posed(HEART, {}).field(star(18, 8))), 0.05),
];
export function paintBed(ctx: Ctx) {
  floorShade(ctx, 0, 6, 156, 46, "#241a4a", 0.62);
  paintScene(ctx, PARTS, FRONT);
  const at = (p: Vec) => FRONT.at(p);
  nostrils(ctx, at(vec(36, 85, 130)), 0.3);
  for (const s of [-1, 1]) {
    blush(ctx, at(on(48 * s, 148)), 15, 10, DREAM.blush, 0.75);
    asleep(ctx, (x, y) => at(on(38 * s + x, 172 + y)), s);
    stroke(
      ctx,
      [at(on(20 * s, 146)), at(on(28 * s, 133)), at(on(39 * s, 145))],
      3.6,
      DREAM.mouth,
    );
  }
}
