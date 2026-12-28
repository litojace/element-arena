// Tidelotl B: a hermit crab king whose shell is a sandcastle. The castle sits
// on its back, and it looks out of the gate; the tide takes the towers one by
// one, and it keeps patching them with a toy spade.
import {
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import type {
  EyeColors,
  Look,
} from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  viewAt,
  type Pt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush } from "../marks";
import { blend, plain, smooth, type Rgb } from "../materials";
import { paintScene, type Part } from "../scene";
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
import { drop } from "../tidelotl/lotl";
import { pool } from "../tidelotl/water";
import { brows, dizzy, eyes, lips, openMouth, type MouthLook } from "./face";
import { sand, SAND_INK } from "./sand";
import { bubble, flood, foam, pearl } from "./sea";

const FRONT = viewAt(0, 0);
const RED_INK: Rgb = [98, 16, 30],
  BLUE_INK: Rgb = [16, 40, 96];
const shell = plain({
    ramp: ["#8c1630", "#d2303a", "#f8604a", "#ff9c78", "#ffd8bc"],
    sheen: 0.45,
    wet: 0.9,
    rim: 0.3,
    sky: "#ffe8d8",
  }),
  cream = plain({
    ramp: ["#c07050", "#f0b88c", "#ffe6c4", "#fffaf0"],
    sheen: 0.3,
    wet: 0.5,
  }),
  toy = plain({
    ramp: ["#12408c", "#1f74d8", "#4cb0ff", "#b0e2ff", "#ffffff"],
    sheen: 0.4,
    wet: 1,
    rim: 0.2,
  }),
  linen = plain({ ramp: ["#a8a0b8", "#dcd8e8", "#ffffff"] }),
  dark = plain({ ramp: ["#241018", "#3e1c22", "#5e3026"] }),
  weed = plain({
    ramp: ["#0c4a3c", "#168064", "#40c08c", "#a4f0c0"],
    wet: 0.8,
    sheen: 0.3,
  });
const EYES: EyeColors = {
  skin: ["#8c1630", "#d2303a", "#f8604a", "#ff9c78", "#ffd8bc"],
  iris: ["#0a3a50", "#0f7c94", "#46d0d4", "#c8fff2"],
  gleam: "#ffffff",
  dark: "#2c0a18",
  sky: "#d8fbff",
};
const RAGE: EyeColors = {
  ...EYES,
  iris: ["#a80c50", "#ff2c5c", "#ffb03c", "#fff6b0"],
};

interface Tower {
  at: Vec;
  /** Thick at its foot, and at its top. */
  foot: number;
  top: number;
  high: number;
  /** How far the water has eaten it: 0 whole, 1 a stump. */
  melted?: number;
}
/** A tower out of a bucket: ridged, notched all round its top. */
function tower(name: string, t: Tower): Part[] {
  const { at, foot, top, melted = 0 } = t,
    high = t.high * (1 - 0.55 * melted),
    notches = top > 40 ? 9 : 7,
    lip = high * 0.8;
  const field: Field = (x, y, z) => {
    const a = x - at.x,
      b = y - at.y,
      c = z - at.z,
      turn = Math.atan2(a, c),
      far = Math.hypot(a, c),
      slump = melted * 6 * Math.sin(turn * 3 + b * 0.07),
      wide =
        foot +
        (top - foot) * Math.min(1, Math.max(0, b / high)) +
        (melted ? 14 * melted * smooth(high * 0.7, 0, b) : 0) +
        5 * smooth(lip - 3, lip + 2, b) * (1 - melted) +
        slump,
      merlon = 11 * smooth(-0.25, 0.25, Math.cos(turn * notches)),
      roof =
        far < wide - 11
          ? high - 3
          : high +
            merlon * (1 - melted) -
            melted * 14 * smooth(-1, 1, Math.sin(turn * 2 + 1));
    const side = far - wide,
      up = Math.max(b - roof, -b);
    return (
      (Math.hypot(Math.max(side + 3, 0), Math.max(up + 3, 0)) +
        Math.min(0, Math.max(side + 3, up + 3)) -
        3) *
      0.62
    );
  };
  return [
    {
      name,
      field: near(
        vec(at.x, at.y + high / 2, at.z),
        Math.hypot(foot + 22, high / 2 + 16),
        field,
      ),
      paint: (h) => {
        const b = h.p.y - at.y,
          course = smooth(0.9, 1, Math.cos((b / high) * 21)),
          wet = smooth(30, 0, b) * 0.16 + melted * 0.14;
        return sand(h, 0.03 - 0.12 * course * (1 - melted) - wet);
      },
      ink: SAND_INK,
      fold: 8,
      feel: 1,
    },
  ];
}
/** A dark opening pressed in the sand: a window, or the gate. */
const hole = (name: string, at: Vec, wide: number, tall: number): Part => ({
  name,
  field: near(
    at,
    tall + wide,
    flow([
      [
        (x, y, z) => box(vec(wide, tall, 5), 3)(x - at.x, y - at.y, z - at.z),
        0.1,
      ],
      [ball(vec(at.x, at.y + tall, at.z), vec(wide, wide, 5)), 1],
    ]),
  ),
  paint: (h) => dark(h, -0.1),
  ink: SAND_INK,
  shadeless: true,
});
const cockle = (at: Vec, r: number, roll: number): Part => {
  const own = posed(at, { roll });
  return {
    name: `cockle${at.x}`,
    field: near(
      at,
      r * 1.3,
      own.field(ball(vec(0, 0, 0), vec(r, r * 0.86, r * 0.5))),
    ),
    paint: (h) => {
      const p = own.own(h.p.x, h.p.y, h.p.z);
      return cream(h, 0.08 + 0.12 * Math.cos(Math.atan2(p.x, p.y + r) * 14));
    },
    ink: RED_INK,
  };
};
const flag = (foot: Vec, tall: number, lean = 0): Part[] => {
  const tip = vec(foot.x + lean * tall, foot.y + tall, foot.z),
    cloth: Field = (x, y, z) => {
      const u = (x - tip.x) / 46,
        half = 15 * (1 - 0.55 * u),
        wave = Math.sin(u * 5) * 4;
      return (
        Math.max(
          Math.abs(y - tip.y + 15 + wave * 0.6) - half,
          Math.abs(z - tip.z - wave) - 2.4,
          -u * 46,
          (u - 1) * 46,
        ) * 0.7
      );
    };
  return [
    {
      name: `mast${foot.x}`,
      field: limb(foot, tip, 3.4, 3),
      paint: (h) => cream(h),
      ink: SAND_INK,
    },
    {
      name: `flag${foot.x}`,
      field: near(vec(tip.x + 22, tip.y - 14, tip.z), 34, cloth),
      paint: (h) => weed(h, 0.12),
      ink: [6, 50, 44],
    },
  ];
};

/** A claw: where its wrist is, how it is turned, and how wide it gapes. */
interface Claw {
  elbow: Vec;
  wrist: Vec;
  roll: number;
  gape: number;
  size?: number;
}
function claw(name: string, side: number, c: Claw): Part[] {
  const k = c.size ?? 1,
    turned = posed(c.wrist, { roll: c.roll });
  const palm = flow([
      [ball(vec(0, 20 * k, 0), vec(27 * k, 25 * k, 20 * k)), 0.1],
      [limb(vec(0, -4, 0), vec(0, 10 * k, 0), 13 * k, 17 * k), 8],
      [
        tube(
          curve(
            [
              { x: side * 14 * k, y: 26 * k, z: 0, r: 16 * k },
              { x: side * (22 + c.gape * 5) * k, y: 48 * k, z: 2, r: 12.5 * k },
              { x: side * (12 + c.gape * 8) * k, y: 68 * k, z: 4, r: 4.5 * k },
            ],
            6,
          ),
        ).field,
        6,
      ],
    ]),
    thumb = tube(
      curve(
        [
          { x: -side * 12 * k, y: 28 * k, z: 4, r: 12 * k },
          { x: -side * (17 + c.gape * 8) * k, y: 46 * k, z: 6, r: 9 * k },
          { x: -side * (4 + c.gape * 14) * k, y: 60 * k, z: 7, r: 3.6 * k },
        ],
        6,
      ),
    ).field,
    middle = vec(
      c.wrist.x - Math.sin(c.roll) * 34 * k,
      c.wrist.y + Math.cos(c.roll) * 34 * k,
      c.wrist.z,
    );
  const paint: Part["paint"] = (h) => {
    const p = turned.own(h.p.x, h.p.y, h.p.z);
    return blend(
      shell(h, 0.04),
      cream(h, 0.05),
      smooth(50 * k, 60 * k, p.y + Math.sin(p.x * 0.5) * 2),
    );
  };
  return [
    {
      name: `${name}arm`,
      field: flow([
        [limb(vec(side * 54, 48, 40), c.elbow, 15, 14), 0.1],
        [limb(c.elbow, c.wrist, 14, 12), 6],
      ]),
      paint: (h) => shell(h),
      ink: RED_INK,
    },
    {
      name,
      field: near(middle, 52 * k, turned.field(palm)),
      paint,
      ink: RED_INK,
    },
    {
      name: `${name}thumb`,
      field: near(middle, 52 * k, turned.field(thumb)),
      paint,
      ink: RED_INK,
    },
  ];
}
const legs = (spread: number): Part[] =>
  [-1, 1].flatMap((s) =>
    [0, 1].map((i): Part => {
      const z = 26 - i * 34,
        out = (104 + i * 16) * spread;
      return {
        name: `leg${s}${i}`,
        field: tube(
          curve(
            [
              { x: s * 50, y: 34, z, r: 13 },
              { x: s * out * 0.86, y: 46, z: z + 4, r: 11.5 },
              { x: s * out, y: 24, z: z + 12, r: 8.5 },
              { x: s * (out + 7), y: 3, z: z + 18, r: 3.4 },
            ],
            6,
          ),
        ).field,
        paint: (h) => blend(shell(h, 0.02), cream(h), smooth(20, 10, h.p.y)),
        ink: RED_INK,
      };
    }),
  );
/** The toy spade: `at` its grip, turned by `roll`. */
function spade(at: Vec, roll: number): Part[] {
  const own = posed(at, { roll });
  return [
    {
      name: "spade",
      field: near(
        at,
        84,
        own.field(
          flow([
            [limb(vec(0, -16, 0), vec(0, 34, 0), 5, 5), 0.1],
            [limb(vec(-11, -18, 0), vec(11, -18, 0), 5.4, 5.4), 3],
            [
              (x, y, z) =>
                Math.max(
                  box(vec(20, 26, 4), 4)(x, y - 58, z),
                  Math.abs(x) * 0.75 + (y - 88) * 0.66,
                ),
              4,
            ],
          ]),
        ),
      ),
      paint: (h) => toy(h, 0.05),
      ink: BLUE_INK,
    },
  ];
}

const CRAB = flow([
    [ball(vec(0, 50, 48), vec(76, 40, 44)), 0.1],
    [ball(vec(0, 38, 62), vec(60, 28, 40)), 12],
  ]),
  STALK = { x: 31, y: 92, z: 70 };
const stalks = (droop = 0): Part[] =>
  [-1, 1].flatMap((s): Part[] => {
    const eye = vec(
      s * (STALK.x + droop * 10),
      STALK.y - droop * 20,
      STALK.z + droop * 6,
    );
    return [
      {
        name: "crab",
        field: near(
          eye,
          60,
          flow([
            [limb(vec(s * 27, 66, 60), eye, 14, 15), 0.1],
            [ball(eye, vec(27, 25, 20)), 6],
          ]),
        ),
        paint: (h) => shell(h, 0.05),
        ink: RED_INK,
      },
    ];
  });

interface Mood {
  look: Look | "dizzy";
  rage?: boolean;
  brow?: number;
  mouth: MouthLook | "smirk" | "droop";
  claws: [Claw, Claw];
  castle: Part[];
  wet?: boolean;
  extra?: Part[];
  droop?: number;
  over?: (ctx: Ctx) => void;
}
/** The mound the towers stand on: it is what sits on the crab's back. */
const mound = (melted = 0): Part => ({
  name: "keep",
  field: flow([
    [ball(vec(0, 54, -22), vec(108 + melted * 6, 46 - melted * 6, 66)), 0.1],
    [ball(vec(-60, 40, -4), vec(44, 34, 40)), 12],
    [ball(vec(60, 40, -4), vec(44, 34, 40)), 12],
  ]),
  paint: (h) => sand(h, -0.02 - melted * 0.08),
  ink: SAND_INK,
  fold: 9,
});
const GATE = (y: number): Part[] => [
  hole("gate", vec(0, y, 34), 22, 12),
  pearl(vec(0, y + 47, 34), 18),
];
const KEEP: Tower = { at: vec(0, 70, -20), foot: 58, top: 50, high: 98 },
  TOP: Tower = { at: vec(0, 164, -20), foot: 32, top: 27, high: 46 },
  LEFT: Tower = { at: vec(-82, 58, -14), foot: 34, top: 28, high: 90 },
  RIGHT: Tower = { at: vec(82, 58, -14), foot: 34, top: 28, high: 74 };
const lights = (list: [number, number, number][]): Part[] =>
  list.map(([x, y, z], i) => hole(`window${i}`, vec(x, y, z), 6, 7));

const MOODS: Record<string, Mood> = {
  castle: {
    look: { lid: 0.3, tilt: 0.12, glance: 0.1 },
    brow: 2,
    mouth: "smirk",
    claws: [
      {
        elbow: vec(-96, 56, 62),
        wrist: vec(-108, 40, 88),
        roll: 0.35,
        gape: 0.6,
        size: 1.16,
      },
      {
        elbow: vec(98, 60, 56),
        wrist: vec(116, 72, 74),
        roll: -0.1,
        gape: 0.35,
        size: 0.92,
      },
    ],
    castle: [
      mound(),
      ...tower("keep", KEEP),
      ...tower("top", TOP),
      ...tower("left", LEFT),
      ...tower("right", RIGHT),
      ...GATE(96),
      ...lights([
        [-82, 112, 18],
        [82, 100, 18],
      ]),
      ...flag(vec(0, 206, -20), 52),
      cockle(vec(-34, 146, 32), 9, 0.3),
      cockle(vec(34, 142, 33), 8, -0.3),
    ],
    extra: spade(vec(112, 106, 84), 0.52),
  },
  "castle-furious": {
    look: { lid: 0.14, tilt: 0.55, lit: true },
    rage: true,
    brow: 12,
    mouth: { w: 26, h: 12, corners: -4, fangs: 6 },
    claws: [
      {
        elbow: vec(-106, 80, 52),
        wrist: vec(-122, 124, 62),
        roll: 0.12,
        gape: 1.5,
        size: 1.24,
      },
      {
        elbow: vec(106, 80, 52),
        wrist: vec(122, 118, 62),
        roll: -0.12,
        gape: 1.5,
        size: 1.06,
      },
    ],
    castle: [
      mound(0.6),
      ...tower("keep", { ...KEEP, melted: 0.18 }),
      ...tower("left", { ...LEFT, melted: 1 }),
      ...tower("right", { ...RIGHT, melted: 0.8 }),
      ...GATE(94),
      ...flag(vec(6, 150, -20), 62, 0.22),
    ],
    wet: true,
  },
  "castle-wave": {
    look: { lid: 0.06, tilt: 0.3 },
    brow: 8,
    mouth: { w: 24, h: 15, corners: 7, fangs: 5 },
    claws: [
      {
        elbow: vec(-108, 60, 60),
        wrist: vec(-126, 74, 78),
        roll: 0.5,
        gape: 1.1,
        size: 1.16,
      },
      {
        elbow: vec(108, 60, 60),
        wrist: vec(126, 74, 78),
        roll: -0.5,
        gape: 1.1,
        size: 0.96,
      },
    ],
    castle: [
      mound(),
      ...tower("keep", KEEP),
      ...tower("top", TOP),
      ...tower("left", LEFT),
      ...tower("right", RIGHT),
      ...GATE(96),
      ...lights([
        [-82, 112, 18],
        [82, 100, 18],
      ]),
      ...flag(vec(0, 206, -20), 52),
      // The moat boils over the tops of its towers.
      flood(
        "spoutL",
        flow([
          [ball(vec(-82, 154, -14), vec(27, 15, 26)), 0.1],
          [limb(vec(-96, 152, 6), vec(-104, 96, 24), 11, 7), 8],
        ]),
      ),
      flood(
        "spoutR",
        flow([
          [ball(vec(82, 138, -14), vec(27, 15, 26)), 0.1],
          [limb(vec(96, 136, 6), vec(104, 84, 24), 11, 7), 8],
        ]),
      ),
      foam(
        "froth",
        [
          vec(-88, 166, -8),
          vec(-74, 168, -12),
          vec(76, 150, -8),
          vec(90, 151, -12),
        ],
        11,
      ),
    ],
    over: (ctx) => {
      for (const [x, y, r] of [
        [-98, -206, 19],
        [-60, -236, 12],
        [-136, -176, 10],
        [-122, -238, 8],
        [104, -192, 21],
        [66, -226, 11],
        [142, -232, 13],
        [142, -168, 8],
      ])
        bubble(ctx, x, y, r);
    },
  },
  "castle-beaten": {
    look: "dizzy",
    mouth: "droop",
    droop: 0.5,
    claws: [
      {
        elbow: vec(-100, 34, 62),
        wrist: vec(-118, 16, 88),
        roll: 1.1,
        gape: 0.8,
        size: 1.16,
      },
      {
        elbow: vec(98, 58, 58),
        wrist: vec(114, 78, 70),
        roll: -0.12,
        gape: 0.2,
        size: 0.96,
      },
    ],
    castle: [
      mound(1),
      ...tower("left", { ...LEFT, at: vec(-86, 34, -20), melted: 1 }),
      pearl(vec(-40, 19, 118), 18, true),
    ],
    wet: true,
  },
};
/** Its own bucket, come down over its head, and the white flag. */
const BUCKET = posed(vec(4, 100, 44), { roll: -0.16 }),
  FLAG = vec(118, 116, 74);
MOODS["castle-beaten"].extra = [
  {
    name: "bucket",
    field: near(
      vec(4, 126, 44),
      84,
      BUCKET.field((x, y, z) => {
        const far = Math.hypot(x, z),
          wide = 56 - y * 0.2 + 5 * smooth(9, 5, Math.abs(y - 5)),
          side = far - wide,
          up = Math.abs(y - 32) - 34;
        return (
          (Math.hypot(Math.max(side + 5, 0), Math.max(up + 5, 0)) +
            Math.min(0, Math.max(side + 5, up + 5)) -
            5) *
          0.8
        );
      }),
    ),
    paint: (h) => {
      const p = BUCKET.own(h.p.x, h.p.y, h.p.z);
      return smooth(24, 26, p.y) * smooth(46, 44, p.y) > 0.5
        ? cream(h, 0.1)
        : toy(h, 0.05);
    },
    ink: BLUE_INK,
  },
  {
    name: "pole",
    field: limb(vec(FLAG.x, 90, FLAG.z), vec(FLAG.x + 8, 214, FLAG.z), 4, 3.4),
    paint: (h) => cream(h),
    ink: SAND_INK,
  },
  {
    name: "truce",
    field: near(vec(100, 192, FLAG.z), 46, (x, y, z) => {
      const u = (124 - x) / 58,
        wave = Math.sin(u * 5.4) * 5;
      return (
        (Math.max(
          Math.abs(y - 192 + wave * 0.7) - 20,
          Math.abs(x - 95) - 29,
          Math.abs(z - FLAG.z - wave) - 2.5,
        ) -
          1) *
        0.7
      );
    }),
    paint: (h) => linen(h, 0.08),
    ink: SAND_INK,
  },
];

/** Water running down the wet sand. */
function trickles(ctx: Ctx, paths: Pt[][]) {
  for (const path of paths) {
    const p = new Path2D();
    path.forEach((q, i) => (i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)));
    line(ctx, p, "rgba(14,90,124,0.9)", 7);
    line(ctx, p, "#7fe6f2", 4.4);
    line(ctx, p, "rgba(255,255,255,0.8)", 1.4);
  }
}
function paintCastle(ctx: Ctx, mood: Mood) {
  const { look, mouth, droop = 0 } = mood;
  pool(ctx, 164, 40, -2);
  floorShade(ctx, 0, -2, 126, 28, "#06303c", 0.6);
  paintScene(
    ctx,
    [
      ...mood.castle,
      ...legs(1),
      {
        name: "crab",
        field: CRAB,
        paint: (h) =>
          blend(
            shell(h, 0.04),
            cream(h),
            smooth(34, 26, h.p.y + Math.abs(h.p.x) * 0.12),
          ),
        ink: RED_INK,
      },
      ...(look === "dizzy" ? [] : stalks(droop)),
      ...claw("clawR", -1, mood.claws[0]),
      ...claw("clawL", 1, mood.claws[1]),
      ...(mood.extra ?? []),
    ],
    FRONT,
  );
  const eyeAt = (s: number) =>
      FRONT.at(vec(s * STALK.x, STALK.y, STALK.z + 20)),
    on = (x: number, y: number) => FRONT.at(frontOf(CRAB, x, y));
  if (mood.wet)
    trickles(
      ctx,
      mood.castle.length > 4
        ? [
            [
              { x: -34, y: -146 },
              { x: -37, y: -128 },
              { x: -34, y: -112 },
            ],
            [
              { x: 40, y: -150 },
              { x: 42, y: -134 },
              { x: 45, y: -120 },
            ],
          ]
        : [],
    );
  for (const s of [-1, 1]) blush(ctx, on(56 * s, 50), 13, 8, "#ff2c50", 0.55);
  if (look === "dizzy")
    for (const s of [-1, 1])
      dizzy(ctx, on(26 * s, 66), 14, "#2c0a18", "#fff4ec");
  else {
    eyes(
      ctx,
      [eyeAt(-1), eyeAt(1)],
      { w: 21, h: 20 },
      look,
      mood.rage ? RAGE : EYES,
    );
    if (mood.brow !== undefined)
      brows(
        ctx,
        [
          { ...eyeAt(-1), y: eyeAt(-1).y - 24 },
          { ...eyeAt(1), y: eyeAt(1).y - 24 },
        ],
        19,
        mood.brow,
        "#6a0c24",
        7,
      );
  }
  if (mouth === "smirk")
    lips(ctx, [on(-18, 50), on(4, 36), on(26, 54)], "#4a0a1c", 4.6, on(15, 46));
  else if (mouth === "droop")
    lips(ctx, [on(-13, 36), on(0, 47), on(13, 36)], "#4a0a1c", 4.4);
  else openMouth(ctx, on(0, 46), mouth);
  mood.over?.(ctx);
  if (mood.rage)
    for (const [x, y, r, t] of [
      [-72, -128, 4.6, 0.3],
      [86, -122, 5, -0.3],
      [-20, -190, 4, 0],
    ])
      drop(ctx, x, y, r, t);
}
export const CASTLE = Object.fromEntries(
  Object.entries(MOODS).map(([name, mood]) => [
    name,
    (ctx: Ctx) => paintCastle(ctx, mood),
  ]),
);
