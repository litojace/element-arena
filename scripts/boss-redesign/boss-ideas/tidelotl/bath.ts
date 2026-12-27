// C: it never gets out of the bath. It came to the fight in the tub, elbows on
// the rim like a lord, foam to the chin, its rubber duck on its head.
import {
  dot,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush } from "../marks";
import { brass, BRASS_INK, plain, smooth, type Rgb } from "../materials";
import { paintScene, type Part } from "../scene";
import {
  ball,
  flow,
  frontOf,
  limb,
  lumps,
  near,
  type Field,
  type Lump,
} from "../shapes";
import { fatGill, mitt, smile } from "./chubby";
import { drop, INK, lotlEye, skin } from "./lotl";
import { paintPearl } from "./pearl";

const FRONT = viewAt(0, 0);
const RIM = 104,
  FOOT = 22,
  TUB = vec(118, 0, 68);
/** How wide the tub is at a height: straight sides, a round bottom. */
const girth = (y: number) => {
  const t = Math.min(0.999, Math.max(0, (RIM - y) / (RIM - FOOT)));
  return (1 - t ** 2.7) ** (1 / 2.7) * (1 - 0.13 * t);
};
const round = (x: number, z: number, s: number) => {
  const k = Math.hypot(x / (TUB.x * s), z / (TUB.z * s)) || 1e-6;
  return Math.hypot(x, z) * (1 - 1 / k);
};
const tub: Field = (x, y, z) =>
  Math.max(round(x, z, Math.max(0.05, girth(y))), y - RIM, FOOT - y) * 0.62;
/** The rolled lip all round it. */
const lip: Field = (x, y, z) =>
  (Math.hypot(round(x, z, 1.02), y - RIM) - 9.5) * 0.8;
const head: Field = flow([
  [ball(vec(0, 160, 0), vec(88, 62, 58)), 0.1],
  [ball(vec(0, 138, 12), vec(90, 40, 54)), 18],
]);
const on = (x: number, y: number) => frontOf(head, x, y);

const enamel = plain({
    ramp: ["#7f9fb6", "#c4dae5", "#eef6f9", "#ffffff", "#ffffff"],
    sheen: 0.5,
    wet: 0.95,
    rim: 0.2,
  }),
  suds = plain({
    ramp: ["#7fb4cf", "#b4dcea", "#e2f6fb", "#ffffff", "#ffffff"],
    rim: 0.2,
  }),
  yellow = plain({
    ramp: ["#a85a08", "#e89a12", "#ffcb2e", "#ffe676", "#fffbd0"],
    sheen: 0.4,
    wet: 0.95,
  }),
  orange = plain({
    ramp: ["#8a2c08", "#d85a14", "#ff8a2c", "#ffc07a"],
    wet: 0.8,
  });
const ENAMEL_INK: Rgb = [34, 60, 84],
  DUCK_INK: Rgb = [110, 52, 8];

/** Foam heaped round it, and one lump of it sliding down the tub. */
const FOAM: Lump[] = [];
for (let i = 0; i < 46; i++) {
  const a = i * 2.399963,
    k = 0.62 + 0.3 * ((i * 0.618) % 1);
  FOAM.push({
    at: vec(
      Math.cos(a) * TUB.x * k,
      RIM + 3 + 4 * ((i * 0.37) % 1),
      Math.sin(a) * TUB.z * k,
    ),
    r: 11 + 6 * ((i * 0.733) % 1),
    id: i,
  });
}
for (const [x, y, r] of [
  [-34, 112, 15],
  [-14, 110, 14],
  [8, 111, 15],
  [28, 110, 13],
  [-26, 97, 13],
  [-10, 95, 12],
  [-20, 82, 11],
  [-22, 69, 7.5],
])
  FOAM.push({ at: vec(x, y, 63 + (y < 100 ? 9 : 0)), r, id: 60 + x });
const foam = lumps(FOAM, 4);

const claw = (x: number, z: number): Part => {
  const s = Math.sign(x),
    toe = vec(x + 13 * s, 9, z + 8);
  return {
    name: `claw${x},${z}`,
    field: near(
      vec(x + 4 * s, 24, z),
      40,
      flow([
        [
          limb(vec(x - 6 * s, 44, z - 8), vec(x + 9 * s, 24, z + 2), 13, 8),
          0.1,
        ],
        [limb(vec(x + 9 * s, 24, z + 2), toe, 8, 9), 6],
        ...[-1, 0, 1].map((i): [Field, number] => [
          ball(
            vec(toe.x + i * 8.5, 7, toe.z + 8 - Math.abs(i) * 3),
            vec(6, 7, 7),
          ),
          2,
        ]),
      ]),
    ),
    paint: (h) => brass(h),
    ink: BRASS_INK,
    fold: 3,
  };
};
const DUCK = vec(4, 229, 8);
const duckAt = (x: number, y: number, z: number) =>
  vec(DUCK.x + x, DUCK.y + y, DUCK.z + z);
const duck: Part[] = [
  {
    name: "duck",
    field: near(
      DUCK,
      46,
      flow([
        [ball(DUCK, vec(27, 16, 21)), 0.1],
        [ball(duckAt(26, 9, -2), vec(8, 6, 8)), 9],
        [ball(duckAt(-13, 22, 7), vec(16, 15, 15)), 4],
      ]),
    ),
    paint: (h) => yellow(h, 0.06),
    ink: DUCK_INK,
  },
  {
    name: "beak",
    field: near(
      duckAt(-17, 18, 22),
      14,
      ball(duckAt(-17, 18, 22), vec(8.5, 4, 8)),
    ),
    paint: (h) => orange(h, 0.08),
    ink: DUCK_INK,
  },
];
const gillsOn = (s: number): Part[] => [
  fatGill(
    `top${s}`,
    vec(58 * s, 196, -8),
    vec(82 * s, 222, -12),
    vec(92 * s, 252, -14),
  ),
  fatGill(
    `mid${s}`,
    vec(76 * s, 176, -10),
    vec(112 * s, 190, -14),
    vec(140 * s, 212, -16),
  ),
  fatGill(
    `low${s}`,
    vec(82 * s, 152, -8),
    vec(118 * s, 152, -10),
    vec(152 * s, 162, -12),
  ),
];
/** The plug's chain, out over the rim: pulled, the whole court swirls. */
const BEADS = Array.from({ length: 8 }, (_, i) =>
  vec(52 + Math.sin(i * 0.5) * 2, 98 - i * 6.2, 66 - i * 1.1 + (i < 2 ? 6 : 3)),
);
const PLUG = vec(53, 44, 62);
const PARTS: Part[] = [
  { name: "tub", field: tub, paint: (h) => enamel(h, 0.12), ink: ENAMEL_INK },
  { name: "lip", field: lip, paint: (h) => enamel(h, 0.08), ink: ENAMEL_INK },
  claw(76, 34),
  claw(-76, 34),
  claw(84, -26),
  claw(-84, -26),
  {
    name: "head",
    field: head,
    paint: (h) =>
      skin(h, smooth(142, 122, h.p.y) * smooth(0.1, 0.6, h.seen.z) * 0.85),
    ink: INK,
  },
  {
    name: "foam",
    field: foam.field,
    paint: (h) => suds(h, 0.1),
    ink: ENAMEL_INK,
    fold: 5,
  },
  ...[1, -1].map((s) =>
    mitt(
      `arm${s}`,
      vec(70 * s, 118, 30),
      vec(98 * s, 122, 56),
      vec(84 * s, 104, 84),
      17,
    ),
  ),
  ...gillsOn(1),
  ...gillsOn(-1),
  ...duck,
  ...BEADS.map((at): Part => ({
    name: "chain",
    field: near(at, 6, ball(at, vec(3.2, 3.2, 3.2))),
    paint: (h) => brass(h),
    ink: BRASS_INK,
  })),
  {
    name: "plug",
    field: near(PLUG, 18, flow([[ball(PLUG, vec(12, 8, 11)), 0.1]])),
    paint: plain({
      ramp: ["#1c1830", "#3a3450", "#6a6486", "#b4b0cc"],
      wet: 0.8,
    }),
    ink: [18, 12, 30],
  },
];

export function paintBath(ctx: Ctx) {
  floorShade(ctx, 0, 4, 152, 42, "#0a3440", 0.62);
  paintScene(ctx, PARTS, FRONT);
  const at = (p: Vec) => FRONT.at(p);
  paintPearl(ctx, at(on(0, 203)), 13);
  for (const side of [-1, 1] as const) {
    blush(ctx, at(on(64 * side, 146)), 18, 12, "#ff5f86", 0.7);
    // Lids at half: it is being waited on.
    lotlEye(
      ctx,
      FRONT,
      on(38 * side, 169),
      side,
      { lid: 0.36, tilt: 0.06, lower: 0.1, glance: 0, drop: 0.05, pupil: 0.95 },
      22,
      23,
    );
  }
  smile(ctx, FRONT, on, { wide: 27, y: 145, deep: 11, tilt: 2 });
  for (const s of [-1, 1]) {
    const eye = at(duckAt(-13 + s * 7 - 1, 26, 21));
    dot(ctx, eye.x, eye.y, 2.3, 2.9, "#2a1404");
    dot(ctx, eye.x - 0.7, eye.y - 1, 0.8, 0.9, "#ffffff");
  }
  // What slops over as it walks.
  drop(ctx, 134, -70, 5, 0.5);
  drop(ctx, 148, -48, 3.6, 0.3);
}
