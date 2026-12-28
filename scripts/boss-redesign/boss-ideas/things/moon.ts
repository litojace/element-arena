// Snoozaku B: the moon that dozed off on duty. A fat crescent on its back, so
// its own two horns hold the hammock its catch of dreams sleeps in. A nightcap
// hangs from one horn and its lamp, the gold star, from the other.
import {
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import { seeded } from "../../../../apps/client/src/boss-redesign/kit/color";
import type { Look } from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  viewAt,
  type Pt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush } from "../marks";
import { plain, smooth, type Rgb } from "../materials";
import { paintScene, type Part } from "../scene";
import {
  ball,
  curve,
  frontOf,
  hoop,
  limb,
  lumps,
  near,
  posed,
  star,
  tube,
  type Field,
} from "../shapes";
import { cream, gold, GOLD_INK } from "../snoozaku/baku";
import { paintDream, type Dream } from "../snoozaku/vacuum/dreams";
import { placed } from "../snoozaku/vacuum/placed";
import { brows, dizzy, eyes, lips, openMouth, type MouthLook } from "./face";
import {
  blast,
  NIGHT_EYES,
  NIGHT_INK,
  NIGHTMARE_EYES,
  satin,
  stitched,
  zed,
} from "./night";

const FRONT = viewAt(0, 0);
const MOON_INK: Rgb = [104, 58, 34];
const cheese = plain({
    ramp: ["#7c5c94", "#d0a08c", "#fbe0a0", "#fff6d2", "#ffffff"],
    sheen: 0.3,
    wet: 0.3,
    rim: 0.35,
    sky: "#fffbe0",
    grain: 0.03,
    fine: 0.2,
  }),
  vapor = plain({
    ramp: ["#8478c8", "#bcb4ee", "#ece8ff", "#ffffff"],
    rim: 0.2,
  }),
  thunder = plain({
    ramp: ["#1c1448", "#382c80", "#5c4eb4", "#9c90e8"],
    rim: 0.35,
    sky: "#c8c0ff",
  });

/** Its craters: where on its face, and how wide. */
const CRATERS: [x: number, y: number, r: number][] = [
  [-88, 128, 14],
  [-90, 164, 8],
  [-64, 108, 7],
  [86, 124, 12],
  [68, 48, 11],
  [-64, 50, 15],
  [98, 162, 9],
  [30, 36, 8],
];
const crescent: Field = (x, y, z) => {
  const whole = ball(vec(0, 128, 0), vec(116, 104, 68))(x, y, z),
    bite = 84 - Math.hypot(x, y - 226),
    h = Math.max(26 - Math.abs(whole - bite), 0) / 26,
    cut = Math.max(whole, bite) + h * h * 6.5;
  // Its horns run on up and in, thinner and thinner.
  const horn = hornAt(Math.abs(x), y, z),
    k = Math.max(26 - Math.abs(cut - horn), 0) / 26;
  return (Math.min(cut, horn) - k * k * 6.5) * 0.9;
};
const HORN = curve(
  [
    { x: 88, y: 146, z: 0, r: 38 },
    { x: 100, y: 184, z: 0, r: 27 },
    { x: 91, y: 222, z: 0, r: 17 },
    { x: 60, y: 250, z: 0, r: 5 },
  ],
  28,
);
const hornAt = tube(HORN).field;
const body: Part = {
  name: "moon",
  field: (x, y, z) => {
    let d = crescent(x, y, z);
    if (d > 8 || z < 0) return d;
    for (const [cx, cy, r] of CRATERS)
      d += 4 * smooth(r, r * 0.55, Math.hypot(x - cx, y - cy));
    return d * 0.8;
  },
  paint: (h) => {
    let mark = 0;
    if (h.p.z > 0)
      for (const [cx, cy, r] of CRATERS)
        mark = Math.max(
          mark,
          smooth(r, r * 0.7, Math.hypot(h.p.x - cx, h.p.y - cy)),
        );
    return cheese(h, 0.05 - 0.17 * mark);
  },
  ink: MOON_INK,
};

interface Cap {
  path: (Vec & { r: number })[];
}
const HANGING: Cap = {
    path: [
      { x: 86, y: 226, z: 0, r: 29 },
      { x: 80, y: 253, z: 0, r: 30 },
      { x: 110, y: 276, z: 2, r: 18 },
      { x: 138, y: 262, z: 4, r: 11 },
      { x: 144, y: 230, z: 6, r: 6 },
    ],
  },
  /** Blown straight up. */
  BLOWN: Cap = {
    path: [
      { x: 86, y: 226, z: 0, r: 29 },
      { x: 82, y: 252, z: 0, r: 30 },
      { x: 110, y: 272, z: 0, r: 17 },
      { x: 134, y: 280, z: 0, r: 11 },
      { x: 160, y: 274, z: 0, r: 6 },
    ],
  };
function nightcap({ path }: Cap): Part[] {
  const cone = tube(curve(path, 24)),
    end = path[path.length - 1],
    prior = path[path.length - 2],
    l = Math.hypot(end.x - prior.x, end.y - prior.y),
    bob = vec(
      end.x + ((end.x - prior.x) / l) * 9,
      end.y + ((end.y - prior.y) / l) * 9,
      end.z,
    ),
    rim = vec(89, 219, 0);
  return [
    {
      name: "cap",
      field: near(vec(114, 250, 0), 70, (x, y, z) =>
        Math.max(cone.field(x, y, z), 214 - y - (x > 116 ? 60 : 0)),
      ),
      paint: (h) => satin(h, 0.03),
      ink: NIGHT_INK,
      fold: 7,
    },
    {
      name: "brim",
      field: near(
        rim,
        46,
        posed(rim, { tip: Math.PI / 2, roll: 0.1 }).field(
          hoop({ x: 26, y: 26 }, 10),
        ),
      ),
      paint: (h) =>
        cream(h, 0.08 + 0.05 * Math.sin(Math.atan2(h.p.z, h.p.x - rim.x) * 18)),
      ink: NIGHT_INK,
    },
    {
      name: "bob",
      field: near(bob, 20, ball(bob, vec(13, 13, 13))),
      paint: (h) => cream(h, 0.1),
      ink: NIGHT_INK,
    },
    ...[
      [84, 250, 9],
      [116, 268, 7],
    ].map(([x, y, r], i): Part => {
      const at = frontOf(cone.field, x, y, 1);
      return {
        name: `sewn${i}`,
        field: near(
          at,
          r + 5,
          posed(at, { roll: i * 0.4 }).field(star(r, 3.4)),
        ),
        paint: (h) => gold(h, 0.1),
        ink: GOLD_INK,
      };
    }),
  ];
}
/** Its lamp: a gold hook on the left horn, a cord, and the star. */
function lamp(at: Vec): Part[] {
  const root = vec(-70, 243, 0),
    arm = vec(at.x, 240, 8);
  return [
    {
      name: "hook",
      field: tube(
        curve(
          [
            { ...root, r: 5 },
            { x: -102, y: 262, z: 4, r: 4.6 },
            { ...arm, r: 4 },
          ],
          6,
        ),
      ).field,
      paint: (h) => gold(h),
      ink: GOLD_INK,
    },
    {
      name: "cord",
      field: limb(arm, vec(at.x, at.y + 20, at.z), 1.8, 1.8),
      paint: (h) => gold(h, -0.04),
      ink: GOLD_INK,
      shadeless: true,
    },
    {
      name: "star",
      field: near(
        at,
        34,
        posed(at, { roll: 0.14, yaw: 0.1 }).field(star(25, 9)),
      ),
      paint: (h) => gold(h, 0.1),
      ink: GOLD_INK,
      feel: 0.9,
    },
  ];
}
/** The cloud it lies on, all lumps, `storm` when it rages. */
function cloud(storm: boolean): Part {
  const rand = seeded(11),
    heap = lumps(
      Array.from({ length: 34 }, (_, id) => {
        const a = (id / 34) * Math.PI * 2,
          far = id % 2 ? 1 : 0.7;
        return {
          at: vec(
            Math.cos(a) * 120 * far,
            11 + rand() * 5 + 17 * Math.abs(Math.cos(a)) ** 3,
            Math.sin(a) * 54 * far,
          ),
          r: 15 + rand() * 8,
          id,
        };
      }),
      7,
    );
  return {
    name: "cloud",
    field: heap.field,
    paint: (h) => (storm ? thunder : vapor)(h, 0.05),
    ink: NIGHT_INK,
    fold: 6,
  };
}
/** The hammock: ropes from horn to horn, knotted into a net. */
function net(ctx: Ctx, on: (p: Vec) => Pt, torn = false) {
  const rope = (points: Vec[]) => {
      const p = new Path2D();
      points
        .map(on)
        .forEach((q, i) => (i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)));
      line(ctx, p, "#3a2468", 6);
      line(ctx, p, "#fff0cc", 3);
    },
    place = (u: number, v: number) => {
      // u along it, −1 to 1; v from its upper edge (0) to its foot (1).
      const x = u * (78 - 6 * v);
      return vec(
        x,
        208 - 26 * v - (1 - u * u) * (28 + 24 * v),
        40 + 16 * (1 - u * u),
      );
    },
    run = (f: (t: number) => Vec, from = 0, to = 1) =>
      rope(
        Array.from({ length: 15 }, (_, i) => f(from + ((to - from) * i) / 14)),
      );
  const [a, b] = torn ? [0, 0.34] : [0, 1];
  for (const v of [0, 1]) run((t) => place(-1 + 2 * t, v), a, b);
  const N = 7;
  for (let i = 0; i < N; i++)
    for (const s of [-1, 1]) {
      const from = -1 + (2 * (i + (s < 0 ? 1 : 0))) / N,
        to = from + (s * 2) / N;
      if (torn && Math.max(from, to) > -0.3) continue;
      run((t) => place(from + (to - from) * t, t));
    }
}
interface Mood {
  look: Look | "asleep" | "dizzy";
  rage?: boolean;
  brow?: number;
  mouth: MouthLook | "smile" | "droop";
  cap: Cap;
  lamp: Vec;
  catch: Dream[];
  torn?: boolean;
  /** Tipped over, about its foot. */
  roll?: number;
  over?: (ctx: Ctx) => void;
}
function bolt(ctx: Ctx, x: number, y: number, k: number) {
  const p = new Path2D();
  [
    [4, 0],
    [-9, 17],
    [0, 17],
    [-6, 36],
    [13, 11],
    [4, 11],
    [12, 0],
  ].forEach(([a, b], i) =>
    i ? p.lineTo(x + a * k, y + b * k) : p.moveTo(x + a * k, y + b * k),
  );
  p.closePath();
  line(ctx, p, "#4a2410", 5);
  ctx.fillStyle = "#ffe05a";
  ctx.fill(p);
}
function paintMoon(ctx: Ctx, mood: Mood) {
  const { look, mouth, roll = 0 } = mood,
    foot = vec(0, 60, 0),
    lean = posed(foot, { roll }),
    back = posed(vec(0, 0, 0), { roll: -roll }),
    /** A point of the moon where the moon is, and back. */
    own = (p: Vec) => {
      const q = lean.own(p.x, p.y, p.z);
      return vec(q.x, q.y + foot.y, q.z);
    },
    on = (p: Vec) => {
      const q = back.own(p.x, p.y - foot.y, p.z);
      return FRONT.at(vec(q.x, q.y + foot.y, q.z));
    };
  ctx.save();
  // Tipped to the right: all of it in the picture.
  ctx.translate(roll * 62, 0);
  floorShade(ctx, 0, 2, 156, 40, "#241a4a", 0.6);
  paintScene(
    ctx,
    [
      cloud(!!mood.rage),
      ...placed([body, ...nightcap(mood.cap), ...lamp(mood.lamp)], own),
    ],
    FRONT,
  );
  for (const d of mood.catch) {
    const p = on(vec(d.x, d.y, 44));
    paintDream(ctx, { ...d, x: p.x, y: p.y });
  }
  net(ctx, on, mood.torn);
  const at = (x: number, y: number) => on(frontOf(crescent, x, y)),
    pair = [at(-40, 96), at(40, 96)] as [Vec, Vec];
  for (const s of [-1, 1]) blush(ctx, at(70 * s, 78), 15, 10, "#ff7a6a", 0.6);
  if (look === "dizzy")
    for (const p of pair) dizzy(ctx, p, 17, "#3a1c28", "#fffdf0");
  else if (look === "asleep")
    for (const [i, p] of pair.entries())
      stitched(ctx, p, i ? 1 : -1, 1.36, "#4a2232", 4.8);
  else
    eyes(ctx, pair, { w: 27, h: 25 }, look, {
      ...(mood.rage ? NIGHTMARE_EYES : NIGHT_EYES),
      skin: ["#7c5c94", "#d0a08c", "#fbe0a0", "#fff6d2", "#ffffff"],
      dark: "#3a1c28",
    });
  if (mood.brow !== undefined)
    brows(ctx, [at(-41, 121), at(41, 121)], 22, mood.brow, "#6a3420", 8);
  if (mouth === "smile")
    lips(ctx, [at(-17, 69), at(2, 53), at(21, 70)], "#4a2232", 4.8);
  else if (mouth === "droop")
    lips(ctx, [at(-15, 58), at(0, 71), at(15, 58)], "#4a2232", 4.8);
  else openMouth(ctx, at(0, 62), mouth);
  mood.over?.(ctx);
  ctx.restore();
}
const SLEEPING: Dream[] = [
  { what: "sheep", x: -34, y: 186, size: 27, turn: 0.16 },
  { what: "fish", x: 12, y: 174, size: 23, turn: -0.5 },
  { what: "boat", x: 46, y: 192, size: 22, turn: -0.18 },
];
const MOODS: Record<string, Mood> = {
  moon: {
    look: "asleep",
    mouth: "smile",
    cap: HANGING,
    lamp: vec(-134, 188, 16),
    catch: SLEEPING,
    over: (ctx) => {
      zed(ctx, { x: -8, y: -250 }, 18, -0.12);
      zed(ctx, { x: 20, y: -280 }, 13, 0.1);
    },
  },
  "moon-furious": {
    look: { lid: 0.1, tilt: 0.56, lit: true },
    rage: true,
    brow: 12,
    mouth: { w: 34, h: 13, corners: -5, fangs: 7 },
    cap: BLOWN,
    lamp: vec(-140, 196, 16),
    catch: [
      { what: "sheep", x: -30, y: 228, size: 27, turn: -0.5 },
      { what: "fish", x: 16, y: 270, size: 22, turn: 0.7 },
      { what: "boat", x: 38, y: 204, size: 23, turn: 0.5 },
    ],
    torn: true,
    over: (ctx) => {
      bolt(ctx, -104, -26, 0.95);
      bolt(ctx, 108, -30, 1.05);
      bolt(ctx, -48, -16, 0.7);
    },
  },
  "moon-snore": {
    look: "asleep",
    mouth: { w: 36, h: 25, corners: 2 },
    cap: BLOWN,
    lamp: vec(-138, 190, 16),
    catch: SLEEPING.map((d) => ({ ...d, y: d.y + 10 })),
    over: (ctx) => {
      blast(ctx, { x: 0, y: -62 }, [112, 136, 160]);
      zed(ctx, { x: -150, y: -128 }, 20, -0.2);
      zed(ctx, { x: 158, y: -138 }, 23, 0.16);
    },
  },
  "moon-beaten": {
    look: "dizzy",
    mouth: "droop",
    cap: HANGING,
    lamp: vec(-126, 186, 16),
    catch: [],
    torn: true,
    roll: -0.44,
    over: (ctx) => {
      for (const d of [
        { what: "sheep", x: -104, y: -262, size: 24, turn: -0.12 },
        { what: "boat", x: 8, y: -268, size: 22, turn: 0.14 },
        { what: "fish", x: 62, y: -226, size: 19, turn: -0.3 },
      ] as Dream[])
        paintDream(ctx, d);
    },
  },
};
export const MOON = Object.fromEntries(
  Object.entries(MOODS).map(([name, mood]) => [
    name,
    (ctx: Ctx) => paintMoon(ctx, mood),
  ]),
);
