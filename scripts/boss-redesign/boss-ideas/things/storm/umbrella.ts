// Storm Twins B: two living umbrellas and nothing else, no limb between them.
// Fizz is flung open and hops on his handle; Crackle keeps himself half shut.
import {
  line,
  type Ctx,
} from "../../../../../apps/client/src/boss-redesign/kit/brush";
import {
  DEG,
  vec,
  type Pt,
  type Vec,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../../floor";
import { over, plain, rgb, smooth, type Rgb } from "../../materials";
import { paintScene, type Part } from "../../scene";
import { ball, curve, limb, near, tube, type Field } from "../../shapes";
import { gold, GOLD_INK } from "../../snoozaku/baku";
import { leaning, placed } from "../../snoozaku/vacuum/placed";
import { paintFace, skinOf, VIEW_OF, type FacePlan } from "./face";
import { arc, bolt, puddle, rain, spark } from "./marks";
import {
  FACES,
  pairPictures,
  shownAt,
  type Mood,
  type PaintTwin,
} from "./pair";
import { TWINS, type TwinName } from "./palette";

const RIBS = 8;
/** 0 on a rib, 1 halfway between two; a face is in the middle of a panel. */
const between = (a: number) => Math.abs(Math.cos((a * RIBS) / 2));
interface Canopy {
  /** From its hem (at a rib) up to its crown. */
  hem: number;
  crown: number;
  /** Half its width, `t` 0 at the hem and 1 at the crown. */
  wide: (t: number) => number;
  /** How far the hem lifts between two ribs, and how deep its pleats are. */
  scallop: number;
  pleat: number;
  /** Turned inside out: a bowl, open above. */
  blown?: boolean;
  /** Where in it the hem is torn: degrees round, and how high. */
  torn?: [around: number, up: number][];
  plan: FacePlan;
}
type Shape = "own" | "blown" | "folded";
const bowl = (
  rim: number,
  base: number,
  wide: number,
  plan: FacePlan,
): Canopy => ({
  hem: rim,
  crown: base,
  wide: (t) => 9 + wide * (1 - t) ** 0.62,
  scallop: 15,
  pleat: 0.05,
  blown: true,
  plan,
});
const rolled = (
  hem: number,
  crown: number,
  wide: number,
  plan: FacePlan,
): Canopy => ({
  hem,
  crown,
  wide: (t) => 4 + wide * Math.sin(Math.PI * (0.02 + 0.87 * (1 - t))) ** 0.7,
  scallop: 12,
  pleat: 0.13,
  plan,
});
const CANOPIES: Record<TwinName, Record<Shape, Canopy>> = {
  fizz: {
    own: {
      hem: 96,
      crown: 194,
      wide: (t) => 99 * Math.sqrt(Math.max(0, 1 - (t * 0.995) ** 2.1)),
      scallop: 13,
      pleat: 0.045,
      plan: {
        eyes: { around: 17.5, y: 143, w: 19, h: 20 },
        mouth: 116,
        cheeks: 126,
        size: 1,
      },
    },
    blown: bowl(222, 104, 92, {
      eyes: { around: 24, y: 160, w: 20, h: 20 },
      mouth: 134,
      cheeks: 144,
      size: 1,
    }),
    folded: rolled(66, 222, 34, {
      eyes: { around: 27, y: 142, w: 14, h: 15 },
      mouth: 120,
      cheeks: 128,
      size: 0.72,
    }),
  },
  crackle: {
    own: {
      hem: 48,
      crown: 214,
      wide: (t) => 9 + 60 * (1 - t) ** 0.62,
      scallop: 17,
      pleat: 0.13,
      plan: {
        eyes: { around: 24, y: 124, w: 17, h: 18 },
        mouth: 98,
        cheeks: 106,
        size: 0.92,
      },
    },
    blown: bowl(206, 86, 72, {
      eyes: { around: 26, y: 142, w: 18, h: 18 },
      mouth: 118,
      cheeks: 127,
      size: 0.9,
    }),
    folded: rolled(54, 206, 38, {
      eyes: { around: 27, y: 126, w: 14.5, h: 15 },
      mouth: 104,
      cheeks: 112,
      size: 0.76,
    }),
  },
};
const shapeIn = (mood: Mood): Shape =>
  mood === "exposed" ? "blown" : mood === "beaten" ? "folded" : "own";
/** Torn where the storm got at it, once it rages. */
const TORN: [number, number][] = [
  [-60, 34],
  [60, 28],
  [140, 34],
  [-150, 30],
];

/** How far out the cloth is at a height and an angle: pleated less over its face. */
function reach(c: Canopy, y: number, a: number) {
  const t = Math.max(0, Math.min(1, (y - c.hem) / (c.crown - c.hem))),
    face =
      smooth(0.75, 0.25, Math.abs(a)) * (c.blown ? 1 : smooth(0.05, 0.3, t));
  return (
    c.wide(t) * (1 - c.pleat * between(a) * (1 - 0.85 * face) * (1 - t * 0.6))
  );
}
function hemAt(c: Canopy, a: number) {
  let lift = c.scallop * between(a);
  for (const [around, up] of c.torn ?? [])
    lift += up * smooth(17 * DEG, 4 * DEG, Math.abs(a - around * DEG));
  return c.hem + (c.blown ? -lift : lift);
}
/** The cloth as a solid; `spare`: only what is inside it, for a bowl's hollow. */
function cloth(c: Canopy): Field {
  const [low, high] = [Math.min(c.hem, c.crown), Math.max(c.hem, c.crown)];
  return near(vec(0, (low + high) / 2, 0), 132, (x, y, z) => {
    const a = Math.atan2(x, z),
      r = Math.hypot(x, z),
      out = r - reach(c, y, a),
      hem = hemAt(c, a);
    if (c.blown) {
      const shell = Math.max(out, -(out + 5));
      return Math.max(shell, y - hem, low - y) * 0.5;
    }
    return Math.max(out, hem - y, y - high) * 0.42;
  });
}
const GLOW: Record<TwinName, Rgb> = {
  fizz: rgb("#fffbd8"),
  crackle: rgb("#a4f0ff"),
};
/** Jagged veins of light down a panel, for the last chapter. */
const vein = (a: number, y: number) =>
  Math.abs(
    Math.sin(a * 4) * 0.62 +
      0.3 * (Math.abs(((y * 0.055 + 40) % 2) - 1) * 2 - 1) +
      0.14 * (Math.abs(((y * 0.13 + 40) % 2) - 1) * 2 - 1),
  );

function parts(who: TwinName, mood: Mood): Part[] {
  const c: Canopy = {
      ...CANOPIES[who][shapeIn(mood)],
      ...(mood === "furious" && { torn: TORN }),
    },
    colors = TWINS[who],
    angry = mood === "furious",
    ramp = angry
      ? colors.stormy
      : mood === "exposed"
        ? colors.wet
        : colors.ramp,
    silk = plain({
      ramp,
      sheen: 0.55,
      wet: 0.55,
      rim: 0.35,
      sky: who === "fizz" ? "#fff6cc" : "#cfe2ff",
    }),
    lining = plain({ ramp: colors.stormy, sheen: 0.2 }),
    field = cloth(c),
    top = Math.max(c.crown, c.blown ? c.hem - 26 : c.crown),
    wood = plain({
      ramp:
        who === "fizz"
          ? ["#5a2410", "#a8501e", "#e08838", "#ffc880", "#fff0d0"]
          : ["#1c1430", "#40305c", "#6c5890", "#a898cc", "#e8e0ff"],
      sheen: 0.5,
      wet: 0.8,
    });
  /** On the cloth at a rib's end: a gold bead, or once it rages a bent wire. */
  const tips = Array.from({ length: RIBS }, (_, i): Part[] => {
    const a = ((i + 0.5) / RIBS) * Math.PI * 2,
      wrapped = Math.atan2(Math.sin(a), Math.cos(a)),
      y = hemAt(c, wrapped) + (c.blown ? -1 : 2),
      r = reach(c, y, wrapped),
      at = vec(Math.sin(a) * r, y, Math.cos(a) * r),
      way = angry
        ? i % 3 === 0
          ? 25
          : i % 3 === 1
            ? 8
            : -14
        : c.blown
          ? 13
          : -5,
      far = angry ? 15 : c.blown ? 9 : 2,
      end = vec(at.x + Math.sin(a) * far, y + way, at.z + Math.cos(a) * far);
    return [
      {
        name: `tip${i}`,
        field: near(
          at,
          36,
          tube([
            { ...at, r: 2.6 },
            { ...end, r: 2.6 },
          ]).field,
        ),
        paint: (h) => gold(h),
        ink: GOLD_INK,
        shadeless: true,
      },
      {
        name: `bead${i}`,
        field: near(end, 8, ball(end, vec(4.6, 4.6, 4.6))),
        paint: (h) => gold(h, 0.1),
        ink: GOLD_INK,
        shadeless: true,
      },
    ];
  }).flat();
  return [
    {
      name: "cloth",
      field,
      paint: (h) => {
        const a = Math.atan2(h.p.x, h.p.z),
          inner = c.blown && h.n.x * h.p.x + h.n.z * h.p.z < 0;
        if (inner) return lining(h, 0.02);
        const panel = Math.round((a / (Math.PI * 2)) * RIBS) & 1,
          seam = smooth(0.16, 0.05, between(a)),
          hem = smooth(7, 4, Math.abs(h.p.y - hemAt(c, a)));
        let color = silk(
          h,
          (c.blown ? 0.17 : 0.05) - 0.07 * panel - 0.13 * seam + 0.16 * hem,
        );
        if (angry)
          color = over(
            color,
            GLOW[who],
            0.95 *
              smooth(0.12, 0.03, vein(a, h.p.y)) *
              smooth(0.5, 0.75, Math.abs(a)),
          );
        return color;
      },
      ink: colors.ink,
      fold: 7,
      feel: 1.2,
    },
    {
      name: "shaft",
      field: limb(vec(0, top - 8, 0), vec(0, 24, 0), 4.6, 4.6),
      paint: (h) => gold(h, -0.05),
      ink: GOLD_INK,
    },
    {
      name: "hook",
      field: near(
        vec(HOOK.x * HAND[who], HOOK.y, 0),
        40,
        tube(curve(hookOf(HAND[who]), 4)).field,
      ),
      paint: (h) => wood(h, 0.04),
      ink: colors.ink,
    },
    // Its lightning rod: a collar, a spike, and a bead on it.
    {
      name: "rod",
      field: near(vec(0, top + 14, 0), 34, (x, y, z) =>
        Math.min(
          limb(vec(0, top - 6, 0), vec(0, top + 2, 0), 9, 7)(x, y, z),
          limb(vec(0, top, 0), vec(0, top + 26, 0), 4.6, 2.6)(x, y, z),
          ball(vec(0, top + 29, 0), vec(6, 6, 6))(x, y, z),
        ),
      ),
      paint: (h) => gold(h, 0.06),
      ink: GOLD_INK,
    },
    ...tips,
    ...(shapeIn(mood) === "folded" ? strap(who, c) : []),
  ];
}
/** Folded, a strap holds it shut, with one gold button in front. */
function strap(who: TwinName, c: Canopy): Part[] {
  const y = c.hem + 27,
    r = reach(c, y, 0),
    button = vec(0, y, r + 4);
  return [
    {
      name: "strap",
      field: near(vec(0, y, 0), r + 12, (x, h, z) =>
        Math.max(Math.abs(Math.hypot(x, z) - r - 1) - 2.6, Math.abs(h - y) - 5),
      ),
      paint: plain({ ramp: TWINS[who].stormy, sheen: 0.4, wet: 0.4 }),
      ink: TWINS[who].ink,
    },
    {
      name: "button",
      field: near(button, 10, ball(button, vec(7, 7, 4))),
      paint: (h) => gold(h, 0.08),
      ink: GOLD_INK,
    },
  ];
}
/** The crook it hops on: down from the shaft and round to one side. */
const HOOK = { x: 17, y: 25, r: 17 };
/** Which side: each reaches for the other's. */
const HAND: Record<TwinName, 1 | -1> = { fizz: 1, crackle: -1 };
const footOf = (who: TwinName) => vec(HOOK.x * HAND[who], 0, 0);
const hookOf = (hand: 1 | -1) => [
  { x: 0, y: 48, z: 0, r: 6.4 },
  ...Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI + (i / 7) * Math.PI * 1.08;
    return {
      x: hand * (HOOK.x + Math.cos(a) * HOOK.r),
      y: HOOK.y + Math.sin(a) * HOOK.r,
      z: 0,
      r: 7.6,
    };
  }),
];
/** A patch sewn over a tear, on the cloth itself. */
function patch(
  ctx: Ctx,
  at: (around: number, y: number) => Pt,
  around: number,
  y: number,
  fill: string,
  pen: string,
) {
  const corners: [number, number][] = [
      [-9, 11],
      [8, 13],
      [10, -9],
      [-8, -11],
    ],
    p = new Path2D();
  for (const [a, up] of corners) {
    const q = at(around + a, y + up);
    p.lineTo(q.x, q.y);
  }
  p.closePath();
  line(ctx, p, pen, 4);
  ctx.fillStyle = fill;
  ctx.fill(p);
  corners.forEach(([a, up], i) => {
    const [b, vp] = corners[(i + 1) % 4];
    for (const t of [0.25, 0.75]) {
      const m = [a + (b - a) * t, up + (vp - up) * t],
        q0 = at(around + m[0] * 0.72, y + m[1] * 0.72),
        q1 = at(around + m[0] * 1.3, y + m[1] * 1.3),
        s = new Path2D();
      s.moveTo(q0.x, q0.y);
      s.lineTo(q1.x, q1.y);
      line(ctx, s, pen, 2.4);
    }
  });
}
/** Where it has been mended. */
const PATCHES: Record<TwinName, [around: number, y: number][]> = {
  fizz: [
    [-60, 156],
    [62, 152],
  ],
  crackle: [[-8, 178]],
};
/** How far above the floor it is: Fizz can't stand still. */
const HOP = 13;
const paintUmbrella =
  (who: TwinName): PaintTwin =>
  (ctx, { mood, turn, roll }) => {
    const shape = shapeIn(mood),
      c = CANOPIES[who][shape],
      view = VIEW_OF[turn],
      colors = TWINS[who],
      hop = who === "fizz" && (mood === "calm" || mood === "furious") ? HOP : 0,
      { own, on } = leaning(footOf(who), roll, view),
      wide =
        shape === "folded" ? 40 : shape === "blown" ? 62 : c.wide(0) * 0.86,
      dripping = who === "crackle" && mood !== "beaten";
    floorShade(
      ctx,
      footOf(who).x * (shape === "folded" ? 1.1 : 0.6),
      4,
      wide * (hop ? 0.86 : 1),
      23,
      "#20264a",
      hop ? 0.5 : 0.62,
    );
    // Caught in each other they share one puddle, under them both.
    if (dripping && mood !== "linked") puddle(ctx, 2, 6, 62, 16);
    if (mood === "exposed") puddle(ctx, 4, 7, 66, 17);
    ctx.save();
    ctx.translate(0, -hop);
    if (dripping && mood !== "exposed") drips(ctx, c, on, true);
    paintScene(ctx, placed(parts(who, mood), own), view);
    if (dripping && mood !== "exposed") drips(ctx, c, on, false);
    const skin = skinOf(cloth(c)),
      at = (a: number, y: number) => on(skin(a, y));
    if (mood === "furious") {
      const fill = who === "fizz" ? "#ff8a5c" : "#8a78f4";
      for (const [around, y] of PATCHES[who]) {
        // As wide on a narrow canopy as on a broad one.
        const k = 62 / reach(c, y, around * DEG);
        patch(
          ctx,
          (a, h) => at(around + (a - around) * k, h),
          around,
          y,
          fill,
          colors.pen,
        );
      }
    }
    paintFace(ctx, turn, at, c.plan, FACES[who][mood], colors);
    if (mood === "furious") {
      const tip = on(vec(0, c.crown + 29, 0));
      spark(ctx, tip, 11);
      for (const s of [-1, 1])
        bolt(ctx, s * (wide + 2) - 2, who === "fizz" ? -82 : -40, 1.05);
    }
    ctx.restore();
    if (mood === "exposed")
      rain(ctx, { left: -72, right: 72, top: -88, foot: -10, n: 8 }, 9);
  };
/** Water off the ribs' ends: those behind it first, then those before it. */
function drips(ctx: Ctx, c: Canopy, on: (p: Vec) => Pt, behind: boolean) {
  for (let i = 0; i < RIBS; i++) {
    const a = ((i + 0.5) / RIBS) * Math.PI * 2,
      z = Math.cos(a);
    if (z < 0 !== behind) continue;
    const r = c.wide(0),
      p = on(vec(Math.sin(a) * r, c.hem - 12, z * r));
    rain(
      ctx,
      {
        left: p.x - 4,
        right: p.x + 4,
        top: p.y,
        foot: p.y + 26 + (i % 3) * 7,
        n: 1 + (i % 2),
      },
      i + 2,
    );
  }
}
/** The crooks caught in each other, each leaning out from there. */
const LINKED = {
  fizz: { x: -7, k: 0.96, roll: 0.62 },
  crackle: { x: 9, k: 0.96, roll: -0.48 },
};
/** The tip of a twin's lightning rod, on the picture. */
const rodAt = (who: TwinName) =>
  shownAt(LINKED[who], footOf(who), vec(0, CANOPIES[who].own.crown + 29, 0));
export const UMBRELLA = pairPictures(
  "umbrella",
  { fizz: paintUmbrella("fizz"), crackle: paintUmbrella("crackle") },
  {
    calm: {
      fizz: { x: -102, roll: 0.13, k: 0.92 },
      crackle: { x: 108, roll: -0.05, k: 1 },
    },
    linked: {
      ...LINKED,
      // Her crook lies over his.
      nearer: "fizz",
      under: (ctx) => puddle(ctx, 14, 7, 84, 17),
      over: (ctx) => arc(ctx, rodAt("fizz"), rodAt("crackle"), 6),
    },
    furious: {
      fizz: { x: -96, roll: 0.13, k: 0.9 },
      crackle: { x: 116, roll: -0.06, k: 0.98 },
    },
    exposed: {
      fizz: { x: -94, roll: 0.08, k: 0.86 },
      crackle: { x: 106, roll: -0.08, k: 0.94 },
    },
    beaten: {
      fizz: { x: -74, roll: -0.21, k: 1.12 },
      crackle: { x: 74, roll: 0.2, k: 1.12 },
      nearer: "fizz",
    },
  },
);
