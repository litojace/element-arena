// B: never shorn in its life. It rolls to charge, and half the coliseum has
// stuck in its wool: a banner, blocks of a pillar, and one of the audience.
import {
  dot,
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import { RAID } from "../../../../apps/client/src/boss-redesign/cragmuff/palette";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush } from "../../../../apps/client/src/boss-redesign/sculpt/marks";
import {
  blend,
  fur,
  plain,
  rgb,
  smooth,
  stone,
  wool,
} from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import {
  paintScene,
  type Part,
} from "../../../../apps/client/src/boss-redesign/sculpt/scene";
import {
  ball,
  box,
  flow,
  limb,
  lumps,
  near,
  posed,
  spread,
  type Lump,
} from "../../../../apps/client/src/boss-redesign/sculpt/shapes";
import { cluster, ear, face, heart, horn, INK, leg, paintRamFace } from "./ram";

const FRONT = viewAt(0, 0);
const BALL = { at: vec(0, 128, -10), size: vec(112, 104, 88) },
  HEAD = vec(0, 105, 82),
  /** Its face, of the size the other idea's is. */
  FACE = 1.1;
const from = (d: Vec, k: number) =>
  vec(
    BALL.at.x + d.x * BALL.size.x * k,
    BALL.at.y + d.y * BALL.size.y * k,
    BALL.at.z + d.z * BALL.size.z * k,
  );
const curls: Lump[] = spread(230)
  .map((d, i) => ({
    at: from(d, 1 + 0.045 * Math.sin(i * 7.3)),
    r: 16.4 + 5 * Math.sin(i * 3.1),
    id: i,
  }))
  // The wool parts round its face, and over the crystal under its chin.
  .filter(
    ({ at }) =>
      at.z < 0 || Math.hypot((at.x - HEAD.x) / 52, (at.y - HEAD.y) / 45) > 1,
  );
const fringe: Lump[] = [
  [-51, 138, 80, 14.3],
  [-34, 151, 88, 15.4],
  [-12, 154, 94, 16],
  [12, 154, 94, 16],
  [34, 151, 88, 15.4],
  [51, 138, 80, 14.3],
].map(([x, y, z, r], i) => ({ at: vec(x, y, z), r, id: i * 3 + 1 }));
const fleece = lumps(curls),
  brow = lumps(fringe),
  inner = ball(BALL.at, vec(116, 108, 80));
const wooly = wool(RAID.fleece, fleece.of, BALL.at),
  creamy = wool(RAID.cream, brow.of);

/** The coliseum's own banner, on a splintered pole. */
const POLE = { at: vec(-62, 196, 6), roll: 0.42 },
  pole = posed(POLE.at, { roll: POLE.roll, yaw: 0.2 }),
  wood = plain({
    ramp: ["#3b2010", "#6b3f1f", "#9c6433", "#c98f52", "#eec48a"],
    grain: 0.16,
    fine: 0.3,
  }),
  metal = plain({
    ramp: ["#6b3206", "#b06a0e", "#eaa523", "#ffd75c", "#fff6c4"],
    sheen: 0.7,
    wet: 0.8,
  }),
  cloth = plain({
    ramp: ["#14235a", "#24408e", "#3a63c4", "#6590e6", "#a9c6ff"],
    grain: 0.05,
    fine: 0.6,
  });
/** The cloth hangs from the crossbar and blows to one side. */
const wave = (x: number, y: number) =>
  Math.sin(y * 0.11 + x * 0.07) * 4 * smooth(66, 20, y);
const flag = (x: number, y: number, z: number) => {
  const hem = 12 - Math.abs(Math.abs(x) - 0) * -0.55,
    d = Math.max(
      Math.abs(x) - 21,
      y - 66,
      hem - y,
      Math.abs(z - 5 - wave(x, y)) - 1.6,
    );
  return d * 0.7;
};
const banner: Part[] = [
  {
    name: "pole",
    field: pole.field(
      near(vec(0, 36, 0), 62, (x, y, z) =>
        Math.min(
          limb(vec(0, -20, 0), vec(0, 78, 0), 3.2, 3.2)(x, y, z),
          limb(vec(-25, 67, 0), vec(25, 67, 0), 2.6, 2.6)(x, y, z),
        ),
      ),
    ),
    paint: (h) => wood(h),
    ink: INK,
  },
  {
    name: "finial",
    field: pole.field(
      near(
        vec(0, 83, 0),
        14,
        flow([
          [ball(vec(0, 82, 0), vec(6, 6, 6)), 0.1],
          [ball(vec(0, 90, 0), vec(2.4, 5, 2.4)), 2],
        ]),
      ),
    ),
    paint: (h) => metal(h),
    ink: INK,
  },
  {
    name: "flag",
    field: pole.field(near(vec(0, 42, 5), 46, flag)),
    paint: (h) => {
      const p = pole.own(h.p.x, h.p.y, h.p.z),
        blue = cloth(h, 0.05),
        // A gold hem, and the coliseum's horned mark.
        hem = smooth(16.4, 17.6, Math.abs(p.x)),
        // Two horns curled either side of a brow.
        r = Math.hypot(Math.abs(p.x) - 6.6, p.y - 44),
        gap = Math.abs(p.x) > 7 && p.y < 44 ? 1 : 0,
        mark =
          smooth(6.6, 5.8, r) * smooth(2.8, 3.6, r) * (1 - gap) +
          smooth(1, 0.7, Math.hypot(p.x / 2.6, (p.y - 34) / 7.5));
      return blend(blue, metal(h, 0.05), Math.min(1, hem + mark));
    },
    ink: INK,
    feel: 1,
  },
];

const sand = stone([
  "#5a452f",
  "#8d7352",
  "#bfa27a",
  "#dcc49a",
  "#f0dfbc",
  "#fff6de",
]);
const slab = (
  name: string,
  at: Vec,
  half: Vec,
  turn: { roll: number; yaw: number; tip: number },
): Part => {
  const p = posed(at, turn);
  return {
    name,
    field: near(
      at,
      Math.hypot(half.x, half.y, half.z) + 2,
      p.field((x, y, z) => {
        // One corner knocked off.
        const chip = (x + y * 0.8 + z * 0.4 - half.x * 1.35) * 0.72;
        return Math.max(box(half, 3)(x, y, z), chip);
      }),
    ),
    paint: (h) => sand(h, p.own(h.p.x, h.p.y, h.p.z)),
    ink: INK,
    feel: 0.4,
  };
};

/** One of the audience, stuck to its arms and having the time of its life. */
const FAN = vec(60, 222, 28),
  puff = fur(
    ["#8a7f94", "#b9afc0", "#ddd6e2", "#f6f1f7", "#ffffff"],
    () => vec(0, -1, 0),
    0.04,
  ),
  scarf = plain({
    ramp: ["#5a1420", "#9c2a34", "#d9534f", "#f58a78", "#ffc9b8"],
    grain: 0.08,
    fine: 0.5,
  });
const fanAt = (x: number, y: number, z: number) =>
  vec(FAN.x + x, FAN.y + y, FAN.z + z);
const FANS: Part[] = [
  {
    name: "fan",
    field: near(
      fanAt(0, 12, 0),
      46,
      flow([
        [ball(fanAt(0, 8, 0), vec(17, 15, 14)), 0.1],
        [limb(fanAt(-7, 18, -2), fanAt(-13, 39, -5), 5.4, 4), 3],
        [limb(fanAt(8, 18, -2), fanAt(12, 41, -5), 5.4, 4), 3],
      ]),
    ),
    paint: (h) => {
      const x = h.p.x - FAN.x,
        y = h.p.y - FAN.y,
        inEar =
          smooth(19, 24, y) *
          smooth(3.4, 2.2, Math.abs(Math.abs(x + 0.5) - 6 - (y - 18) * 0.24)) *
          smooth(0.2, 0.6, h.seen.z);
      return blend(puff(h, 0.08), rgb("#f3a9b6"), inEar * 0.8);
    },
    ink: INK,
  },
  {
    name: "fan-arm",
    field: near(fanAt(0, 6, 8), 40, (x, y, z) =>
      Math.min(
        limb(fanAt(13, -2, 6), fanAt(27, 16, 8), 5, 5.6)(x, y, z),
        limb(fanAt(-13, -2, 8), fanAt(-25, 13, 12), 5, 5.6)(x, y, z),
      ),
    ),
    paint: (h) => puff(h, 0.08),
    ink: INK,
  },
  {
    name: "scarf",
    field: near(
      fanAt(0, -6, 0),
      26,
      flow([
        [ball(fanAt(0, -6, 1), vec(17, 6, 15)), 0.1],
        [limb(fanAt(5, -7, 13), fanAt(8, -20, 18), 4.4, 5.2), 2],
      ]),
    ),
    paint: (h) =>
      blend(
        scarf(h, 0.05),
        rgb("#ffe3c4"),
        smooth(
          0.3,
          0.6,
          Math.sin((h.p.x - FAN.x) * 0.55 + (h.p.y - FAN.y) * 0.2),
        ) * 0.75,
      ),
    ink: INK,
  },
];

const PARTS: Part[] = [
  {
    name: "fleece",
    field: (x, y, z) => {
      const d = inner(x, y, z);
      return d > 34 ? d - 26 : Math.min(d, fleece.field(x, y, z));
    },
    paint: (h) => wooly(h),
    ink: INK,
    fold: 7,
    feel: 1,
  },
  {
    name: "fringe",
    field: near(vec(0, 126, 84), 66, brow.field),
    paint: (h) => creamy(h),
    ink: INK,
    fold: 5,
  },
  face(HEAD, FACE),
  ear(vec(43, 95, 86), vec(74, 74, 92), 1),
  ear(vec(43, 95, 86), vec(74, 74, 92), -1),
  horn(1, vec(81, 119, 82), { radius: 31, thick: 16.5, turns: 1.3 }),
  horn(-1, vec(81, 119, 82), { radius: 31, thick: 16.5, turns: 1.3 }),
  heart(vec(0, 30, 84)),
  ...leg(36, 26, 34, 0.94),
  ...leg(-36, 26, 34, 0.94),
  ...leg(44, -40, 34, 0.88),
  ...leg(-44, -40, 34, 0.88),
  ...banner,
  slab("block", vec(107, 152, 40), vec(24, 16, 17), {
    roll: -0.5,
    yaw: 0.5,
    tip: 0.2,
  }),
  slab("brick", vec(-104, 128, 46), vec(16, 11, 12), {
    roll: 0.5,
    yaw: -0.5,
    tip: 0.35,
  }),
  cluster("sprout", vec(-6, 214, 38), [
    [0.5, 0.3, 36, 9.5, -8],
    [-0.02, 0.25, 50, 12, 0],
    [-0.55, 0.3, 33, 9, 9],
  ]),
  ...FANS,
];

function paintFan(ctx: Ctx) {
  const at = (x: number, y: number, z: number) => FRONT.at(fanAt(x, y, z));
  for (const side of [-1, 1]) {
    const p = at(6.4 * side, 10, 13);
    dot(ctx, p.x, p.y, 2.5, 3.2, "#2b1b26");
    dot(ctx, p.x - 0.8, p.y - 1.2, 0.95, 1.1, "#ffffff");
    blush(ctx, at(11 * side, 5, 12), 3.6, 2.4, "#ff7a90", 0.7);
  }
  const m = at(0, 5, 15),
    mouth = new Path2D();
  mouth.moveTo(m.x - 4.2, m.y - 0.6);
  mouth.quadraticCurveTo(m.x, m.y + 0.6, m.x + 4.2, m.y - 0.6);
  mouth.bezierCurveTo(
    m.x + 3.6,
    m.y + 6,
    m.x - 3.6,
    m.y + 6,
    m.x - 4.2,
    m.y - 0.6,
  );
  line(ctx, mouth, "#2b1b26", 1.5);
  ctx.fillStyle = "#e8606c";
  ctx.fill(mouth);
}
export function paintUnshorn(ctx: Ctx) {
  floorShade(ctx, 0, 6, 138, 40, "#2a1a10");
  paintScene(ctx, PARTS, FRONT);
  paintRamFace(
    ctx,
    FRONT,
    HEAD,
    {
      lid: 0.36,
      tilt: 0.3,
      brows: [
        [-6, 4],
        [-6, 4],
      ],
    },
    FACE,
  );
  paintFan(ctx);
}
