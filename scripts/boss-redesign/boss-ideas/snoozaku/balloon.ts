// A: it ate one dream too many. Round as a balloon, it has floated off its bed
// and sleeps in the air, its knot tied down to a star so it won't drift away.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import { DREAM } from "../../../../apps/client/src/boss-redesign/snoozaku/palette";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush, stroke } from "../marks";
import { blend, noise, plain, smooth } from "../materials";
import { paintScene, type Part } from "../scene";
import {
  ball,
  curve,
  flow,
  limb,
  lumps,
  near,
  posed,
  spread,
  star,
  tube,
  type Field,
} from "../shapes";
import {
  coat,
  cream,
  ear,
  gold,
  GOLD_INK,
  goldStar,
  INK,
  nostrils,
  paw,
  shutEye,
  trunk,
} from "./baku";

const FRONT = viewAt(0, 0);
const BALLOON = { at: vec(0, 154, -8), size: vec(106, 90, 84) },
  BELLY = vec(0, 118, 0);
/** What it ate, still in there: a star and a cloud, pressing on the skin. */
const EATEN: Field[] = [
  posed(vec(-40, 121, 0), { roll: 0.22 }).field(star(20, 40)),
  flow([
    [ball(vec(41, 124, 0), vec(10, 8, 40)), 0.1],
    [ball(vec(53, 130, 0), vec(12, 11.5, 40)), 1.5],
    [ball(vec(65, 124, 0), vec(9, 7.5, 40)), 1.5],
  ]),
];
/** How the light falls on what presses out: lit above, shaded under. */
function pressed(x: number, y: number) {
  let light = 0;
  for (const shape of EATEN) {
    const rise = (px: number, py: number) => smooth(2, -2, shape(px, py, 0));
    light +=
      rise(x, y) * 0.07 +
      (rise(x + 1.6, y - 2.4) - rise(x - 1.6, y + 2.4)) * 0.42;
  }
  return light;
}
const body: Field = flow([
  [ball(BALLOON.at, BALLOON.size), 0.1],
  [ball(vec(0, 196, 40), vec(66, 52, 48)), 24],
  // Pinched to a neck at the knot.
  [limb(vec(0, 78, -4), vec(0, 60, -2), 17, 6), 20],
]);
const cap = tube(
    curve(
      [
        { x: 3, y: 236, z: 36, r: 46 },
        { x: 12, y: 260, z: 32, r: 31 },
        { x: 34, y: 276, z: 28, r: 18 },
        { x: 62, y: 274, z: 28, r: 11 },
        { x: 80, y: 254, z: 28, r: 6 },
      ],
      8,
    ),
  ),
  POM = vec(84, 240, 30),
  brim = tube(
    Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32) * Math.PI * 2;
      return {
        x: 3 + Math.cos(a) * 46,
        y: 239 - Math.cos(a) * 5 - Math.sin(a) * 5,
        z: 36 + Math.sin(a) * 41,
        r: 9.5,
      };
    }),
  );
const knit = plain({ ramp: DREAM.knit, sheen: 0.22, rim: 0.3, sky: "#bfb4ff" }),
  puff = lumps(
    spread(26).map((d, id) => ({
      at: vec(POM.x + d.x * 10, POM.y + d.y * 10, POM.z + d.z * 10),
      r: 5.6,
      id,
    })),
    3,
  );
/** Sewn on the front of the wool: where it is at (x, y). */
const onCap = (x: number, y: number) => {
  let z = 110;
  while (cap.field(x, y, z) > 0.5 && z > -40) z -= 0.5;
  return vec(x, y, z + 3.5);
};
const CAP_STARS: [Vec, number][] = [
  [onCap(-10, 262), 8],
  [onCap(20, 268), 6.4],
  [onCap(48, 279), 5],
];
/** The string, from the knot down to the star that holds it. */
const WEIGHT = vec(44, 22, 34),
  STRING = curve(
    [
      { x: 0, y: 56, z: 0, r: 1.7 },
      { x: 4, y: 40, z: 10, r: 1.7 },
      { x: 22, y: 34, z: 20, r: 1.7 },
      { x: 34, y: 42, z: 28, r: 1.7 },
      { x: 43, y: 40, z: 33, r: 1.7 },
    ],
    8,
  );
const PARTS: Part[] = [
  {
    name: "body",
    field: near(vec(0, 158, 0), 122, body),
    paint: (h) => {
      const r = Math.hypot(h.p.x / 72, (h.p.y - BELLY.y) / 47),
        fray = (noise(vec(h.p.x * 0.22, h.p.y * 0.22, 1), 3) - 0.5) * 0.07,
        pale = smooth(1.05, 0.93, r + fray) * smooth(0, 0.3, h.seen.z);
      return blend(coat(h), cream(h, 0.02 + pressed(h.p.x, h.p.y)), pale);
    },
    ink: INK,
  },
  {
    // The knot's lip.
    name: "knot",
    field: near(
      vec(0, 56, 0),
      18,
      flow([
        [ball(vec(0, 57, 0), vec(12, 4.6, 11)), 0.1],
        [ball(vec(0, 62, 0), vec(7, 5, 7)), 3],
      ]),
    ),
    paint: (h) => cream(h, -0.06),
    ink: INK,
  },
  {
    name: "string",
    field: tube(STRING).field,
    paint: (h) => gold(h, -0.05 + 0.12 * Math.sin((h.p.x + h.p.y) * 2.2)),
    ink: GOLD_INK,
    shadeless: true,
  },
  goldStar(
    "weight",
    near(
      WEIGHT,
      34,
      posed(WEIGHT, { roll: -0.12, yaw: -0.18, tip: -0.12 }).field(star(24, 9)),
    ),
  ),
  ...paw(
    "handR",
    vec(-88, 150, 22),
    vec(-112, 124, 40),
    vec(-0.42, -0.86, 0.3),
  ),
  ...paw("handL", vec(88, 150, 22), vec(112, 124, 40), vec(0.42, -0.86, 0.3)),
  ...paw(
    "footR",
    vec(-52, 84, 24),
    vec(-66, 66, 44),
    vec(-0.4, -0.72, 0.56),
    1.04,
  ),
  ...paw(
    "footL",
    vec(52, 84, 24),
    vec(66, 66, 44),
    vec(0.4, -0.72, 0.56),
    1.04,
  ),
  ear(vec(-72, 218, 14), 23, -1),
  ear(vec(72, 218, 14), 23, 1),
  ...trunk(
    [
      { x: 0, y: 194, z: 84, r: 19 },
      { x: -1, y: 174, z: 102, r: 17 },
      { x: -2, y: 150, z: 112, r: 14 },
      { x: 3, y: 129, z: 120, r: 12 },
      { x: 17, y: 121, z: 126, r: 11 },
      { x: 28, y: 130, z: 128, r: 10.5 },
    ],
    vec(30, 134, 128),
  ),
  {
    name: "cap",
    field: near(vec(34, 254, 30), 76, cap.field),
    paint: (h) => {
      const { way } = cap.place(h.p),
        rib = Math.sin(way * 60 + Math.sin(h.p.x * 0.5) * 0.4);
      return knit(h, 0.05 + rib * 0.035);
    },
    ink: INK,
    fold: 8,
    feel: 1,
  },
  {
    name: "brim",
    field: near(vec(3, 239, 36), 64, (x, y, z) => {
      const d = brim.field(x, y, z);
      if (d > 4) return d - 1;
      return d - 0.9 * Math.sin(brim.place(vec(x, y, z)).way * 150);
    }),
    paint: (h) => cream(h, 0.06),
    ink: INK,
    feel: 1,
  },
  {
    name: "pom",
    field: near(POM, 18, puff.field),
    paint: (h) => cream(h, 0.08),
    ink: INK,
    fold: 2.4,
  },
  ...CAP_STARS.map(([at, r], i) =>
    goldStar(
      `capstar${i}`,
      near(
        at,
        r + 4,
        posed(at, { roll: i * 0.35 - 0.1, tip: -0.2 }).field(star(r, 4)),
      ),
      0.1,
    ),
  ),
];
export function paintBalloon(ctx: Ctx) {
  // In the air: its shade is small and soft, and lies clear of it.
  floorShade(ctx, 4, 6, 96, 25, "#241a4a", 0.5);
  floorShade(ctx, 44, 13, 27, 8, "#241a4a", 0.6);
  paintScene(ctx, PARTS, FRONT, false);
  const at = (x: number, y: number, z: number) => FRONT.at(vec(x, y, z));
  // Blown up tight, it shines as a balloon does.
  stroke(
    ctx,
    [at(-93, 172, 40), at(-93, 184, 40), at(-86, 194, 40)],
    6,
    "rgba(255,246,255,0.5)",
    0.5,
  );
  nostrils(ctx, at(31, 135, 140), 0.5);
  for (const side of [-1, 1]) {
    blush(ctx, at(49 * side, 177, 80), 14, 9, DREAM.blush, 0.6);
    shutEye(ctx, at(35 * side, 198, 82), side);
    const a = at(20 * side, 219, 80),
      c = at(47 * side, 217, 76);
    stroke(
      ctx,
      [a, { x: (a.x + c.x) / 2, y: a.y - 6 }, c],
      3.4,
      DREAM.brow,
      0.4,
    );
    // A smile on each side of the trunk.
    stroke(
      ctx,
      [at(17 * side, 171, 96), at(27 * side, 164, 92), at(37 * side, 174, 86)],
      2.6,
      DREAM.mouth,
      0.4,
    );
  }
}
