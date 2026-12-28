// Tidelotl A: a giant clam that is its own throne room. Two valves on one hinge
// at the back; a velvet mantle sits in the lower one, and the pearl is set in
// the middle of the lid's rim: a crown while it is open, a keystone when shut.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import type { Look } from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  DEG,
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush } from "../marks";
import {
  blend,
  brass,
  BRASS_INK,
  clamp,
  noise,
  over,
  plain,
  rgb,
  smooth,
  type Rgb,
} from "../materials";
import { paintScene, type Lit, type Part } from "../scene";
import {
  any,
  ball,
  flow,
  frontOf,
  limb,
  near,
  spread,
  type Field,
} from "../shapes";
import { drop } from "../tidelotl/lotl";
import { pool } from "../tidelotl/water";
import { brows, dizzy, eyes, lips, openMouth, type MouthLook } from "./face";
import { sand, SAND_INK } from "./sand";
import { flood, foam, pearl, RAGE_EYES, SEA_EYES } from "./sea";

const FRONT = viewAt(0, 0);
const SHELL_INK: Rgb = [94, 40, 46],
  VELVET_INK: Rgb = [10, 24, 74];
const HINGE = vec(0, 76, -84),
  LONG = 166,
  WIDE = 128,
  DEEP = 72;
const chalk = plain({
    ramp: ["#8a4a44", "#d08a72", "#f6d2ae", "#fff2dc", "#ffffff"],
    sheen: 0.25,
    wet: 0.35,
    rim: 0.25,
    grain: 0.04,
    fine: 0.3,
  }),
  lining = plain({
    ramp: ["#7a2c5c", "#c8568a", "#f492b0", "#ffc8d2", "#fff0ee"],
    sheen: 0.5,
    wet: 0.5,
  }),
  velvet = plain({
    ramp: ["#0a2466", "#0e4fa8", "#1490d0", "#4cd0e4", "#c0fff0"],
    sheen: 0.3,
    wet: 0.5,
    rim: 0.35,
    sky: "#d8fff4",
  });
const CORAL = rgb("#f0606e"),
  GLOW = rgb("#ffe68a");

/** A place on a valve: across it, along it from the hinge, out of its back. */
interface Own {
  x: number;
  u: number;
  w: number;
}
/** One valve, `lift` radians up from lying shut; the lower one lies on its back. */
function valve(lift: number, lower: boolean) {
  const c = Math.cos(lift),
    s = Math.sin(lift),
    side = lower ? -1 : 1;
  const own = (x: number, y: number, z: number): Own => {
    const b = y - HINGE.y,
      d = z - HINGE.z;
    return { x, u: b * s + d * c, w: side * (b * c - d * s) };
  };
  const place = (x: number, u: number, w: number): Vec =>
    vec(x, HINGE.y + u * s + side * w * c, HINGE.z + u * c - side * w * s);
  /** The ribs that fan out from the hinge: 1 on a ridge, −1 between two. */
  const rib = ({ x, u }: Own) => Math.cos(Math.atan2(x, u + 34) * 22);
  const grown = ({ x, u }: Own) => smooth(20, LONG, Math.hypot(x, u));
  const middle = vec(0, LONG / 2, 0),
    cup = ball(middle, vec(WIDE, LONG / 2, DEEP));
  const skin = (o: Own) => {
    const k = 1 + 0.055 * rib(o) * grown(o);
    return cup(o.x / k, middle.y + (o.u - middle.y) / k, o.w / k);
  };
  const field: Field = (x, y, z) => {
    const o = own(x, y, z),
      out = skin(o);
    if (out > 30) return out * 0.7;
    // The two rims are cut to one wave, so they lock when it shuts.
    const rim = side * 11 * rib(o) * grown(o) - o.w;
    return Math.max(out, -out - 9, rim) * 0.62;
  };
  const paint = (h: Lit): Rgb => {
    const o = own(h.p.x, h.p.y, h.p.z);
    if (skin(o) < -5)
      return lining(
        h,
        0.06 + 0.1 * rib(o) * grown(o) - 0.16 * smooth(70, 10, o.u),
      );
    const far = Math.hypot(o.x, o.u),
      band = Math.sin(far * 0.2 + noise(vec(o.x * 0.05, o.u * 0.05, 1), 3) * 5);
    return blend(
      chalk(h, 0.05 + 0.07 * rib(o) + 0.045 * band),
      blend(chalk(h), CORAL, 0.72),
      0.8 * smooth(0.1, -0.9, rib(o)) * grown(o) +
        0.25 * smooth(LONG - 34, LONG, far),
    );
  };
  return { field, paint, place };
}
/** The mantle's ruff, all round the lower rim and spilling over it. */
function ruff(raise: number, lit: number): Part {
  const mid = vec(0, 82 + raise, HINGE.z + LONG / 2);
  return {
    name: "ruff",
    field: (x, y, z) => {
      const u = x / (WIDE - 9),
        v = (z - mid.z) / (LONG / 2 - 9),
        a = Math.atan2(v, u),
        wave = Math.sin(a * 13),
        out = (Math.hypot(u, v) - 1 - 0.05 * wave) * 90,
        up = y - mid.y - 7 * wave - 5;
      return (Math.hypot(out, up * 0.9) - 13) * 0.55;
    },
    paint: (h) => {
      const a = Math.atan2(
          (h.p.z - mid.z) / (LONG / 2 - 9),
          h.p.x / (WIDE - 9),
        ),
        // A scallop has a row of tiny eyes along its mantle.
        beside = Math.cos(
          a * 13 -
            Math.PI / 2 -
            Math.round((a * 13 - Math.PI / 2) / (Math.PI * 2)) * Math.PI * 2,
        ),
        dotted =
          smooth(0.86, 0.93, beside) *
          smooth(0.9, 0.96, 1 - Math.abs(h.seen.y - 0.35) * 0.4) *
          smooth(0.3, 0.6, h.seen.z);
      return over(
        velvet(h, 0.06),
        GLOW,
        clamp(dotted * (0.75 + lit) + 0.12 * lit),
      );
    },
    ink: VELVET_INK,
    fold: 6,
  };
}
interface Mood {
  /** How far the lid is up, in degrees. */
  gape: number;
  /** Its head's middle: how high, and how far forward. */
  head: { y: number; z: number; tall: number };
  look: Look | "dizzy";
  rage?: boolean;
  brow?: number;
  mouth: MouthLook | "smirk" | "droop";
  /** Its two soft arms, folds of the mantle resting on the rim. */
  hands: [Vec, Vec];
  wave?: boolean;
  /** The pearl has come out and lies here. */
  fallen?: Vec;
}
const headOf = ({ y, z, tall }: Mood["head"]): Field =>
  flow([
    [ball(vec(0, y, z), vec(80, tall, 56)), 0.1],
    [ball(vec(-42, y - 14, z + 20), vec(36, tall * 0.56, 34)), 14],
    [ball(vec(42, y - 14, z + 20), vec(36, tall * 0.56, 34)), 14],
    [ball(vec(0, y - 40, z), vec(88, 34, 52)), 20],
  ]);
/** Pale freckles on its brow, as a giant clam's mantle has. */
const FRECKLES = spread(70).filter((d) => d.y > 0.42 && d.z > -0.2);
const freckled = (p: Vec, { y, z, tall }: Mood["head"]) => {
  const x = p.x / 80,
    v = (p.y - y) / tall,
    d = (p.z - z) / 56;
  return Math.max(
    ...FRECKLES.map((f, i) =>
      smooth(
        0.085 + (i % 3) * 0.022,
        0.05 + (i % 3) * 0.022,
        Math.hypot(x - f.x, v - f.y, d - f.z),
      ),
    ),
  );
};
const arm = (name: string, hand: Vec, y: number): Part => ({
  name,
  field: near(
    vec(hand.x * 0.86, hand.y, hand.z - 10),
    66,
    flow([
      [limb(vec(hand.x * 0.66, y - 26, 6), hand, 17, 15), 0.1],
      [ball(hand, vec(21, 17, 18)), 8],
    ]),
  ),
  paint: (h) => velvet(h, 0.09),
  ink: VELVET_INK,
});
/** The gold claws that hold the pearl in the lid's rim. */
const setting = (place: (x: number, u: number, w: number) => Vec): Part => {
  const root = place(0, LONG - 8, 0),
    tips = [-78, -52, -26, 0, 26, 52, 78].map((d, i) => {
      const far = i % 2 ? 30 : 38;
      return place(
        Math.sin(d * DEG) * far,
        LONG + 14 + Math.cos(d * DEG) * far,
        3,
      );
    });
  return {
    name: "setting",
    field: near(
      place(0, LONG + 12, 0),
      52,
      any(
        ball(place(0, LONG + 12, 3), vec(25, 24, 12)),
        ...tips.map((t) => limb(place(0, LONG + 14, 3), t, 15, 1.2)),
        limb(root, place(0, LONG + 6, 0), 14, 14),
      ),
    ),
    paint: (h) => brass(h, 0.05),
    ink: BRASS_INK,
  };
};
/** The sand it is stranded on when it is beaten. */
const ISLE: Part = {
  name: "isle",
  field: ball(vec(0, -10, 6), vec(172, 24, 100)),
  paint: (h) => sand(h, 0.04),
  ink: SAND_INK,
};
const WAVE: Part[] = [
  flood(
    "wave",
    flow([
      [limb(vec(0, 92, 30), vec(0, 84, 90), 44, 38), 0.1],
      [limb(vec(-26, 66, 96), vec(-58, 22, 118), 30, 24), 16],
      [limb(vec(26, 66, 96), vec(58, 22, 118), 30, 24), 16],
      [limb(vec(-104, 15, 112), vec(104, 15, 112), 17, 17), 20],
      [ball(vec(0, 34, 112), vec(66, 36, 26)), 18],
    ]),
  ),
  foam(
    "foam",
    Array.from({ length: 17 }, (_, i) => {
      const x = -128 + i * 16;
      return vec(x, 13, 138 - Math.abs(x) * 0.1);
    }),
    18,
  ),
];

function paintClam(ctx: Ctx, mood: Mood) {
  const { head, look, mouth } = mood,
    lid = valve(mood.gape * DEG, false),
    bowl = valve(5 * DEG, true),
    skull = headOf(head);
  if (mood.fallen) floorShade(ctx, 0, 0, 176, 44, "#3a2a18", 0.55);
  else {
    pool(ctx, 158, 38, -4);
    floorShade(ctx, 0, -4, 112, 26, "#06303c", 0.6);
  }
  paintScene(
    ctx,
    [
      {
        name: "lid",
        field: lid.field,
        paint: lid.paint,
        ink: SHELL_INK,
        fold: 9,
      },
      {
        name: "bowl",
        field: bowl.field,
        paint: bowl.paint,
        ink: SHELL_INK,
        fold: 9,
      },
      setting(lid.place),
      pearl(mood.fallen ?? lid.place(0, LONG + 15, -5), 21, !!mood.fallen),
      ruff(0, mood.rage ? 0.5 : 0),
      {
        name: "head",
        // It ends inside the bowl.
        field: (x, y, z) => Math.max(skull(x, y, z), 64 - y),
        paint: (h) => over(velvet(h, 0.05), GLOW, 0.6 * freckled(h.p, head)),
        ink: VELVET_INK,
      },
      arm("handR", mood.hands[0], head.y),
      arm("handL", mood.hands[1], head.y),
      ...(mood.wave ? WAVE : []),
      ...(mood.fallen ? [ISLE] : []),
    ],
    FRONT,
  );
  const at = (x: number, y: number) => FRONT.at(frontOf(skull, x, head.y + y)),
    pair = [at(-34, 8), at(34, 8)] as [Vec, Vec];
  for (const s of [-1, 1]) blush(ctx, at(58 * s, -16), 14, 9, "#ff6aa0", 0.6);
  if (look === "dizzy")
    for (const p of pair) dizzy(ctx, p, 17, "#0c1640", "#fff4ff");
  else
    eyes(ctx, pair, { w: 23, h: 22 }, look, mood.rage ? RAGE_EYES : SEA_EYES);
  if (mood.brow !== undefined)
    brows(ctx, [at(-36, 34), at(36, 34)], 23, mood.brow, "#0c2060", 8);
  if (mouth === "smirk")
    lips(
      ctx,
      [at(-16, -20), at(6, -31), at(26, -14)],
      "#0c1640",
      4.6,
      at(15, -21),
    );
  else if (mouth === "droop")
    lips(ctx, [at(-14, -26), at(0, -16), at(14, -26)], "#0c1640", 4.4);
  else openMouth(ctx, at(0, -26), mouth);
  if (mood.wave)
    for (const [x, y, r, t] of [
      [-138, -50, 5, 0.5],
      [140, -56, 5.4, -0.5],
      [-116, -78, 3.6, 0.2],
      [112, -86, 4, -0.3],
    ])
      drop(ctx, x, y, r, t);
}
const MOODS: Record<string, Mood> = {
  clam: {
    gape: 76,
    head: { y: 122, z: -8, tall: 52 },
    look: { lid: 0.34, tilt: 0.16, pupil: 1 },
    brow: 3,
    mouth: "smirk",
    hands: [vec(-92, 104, 46), vec(92, 104, 46)],
  },
  "clam-furious": {
    gape: 34,
    head: { y: 104, z: -2, tall: 40 },
    look: { lid: 0.24, tilt: 0.55, lit: true },
    rage: true,
    mouth: { w: 26, h: 9, corners: -4, fangs: 7 },
    hands: [vec(-94, 100, 48), vec(94, 100, 48)],
  },
  "clam-wave": {
    gape: 96,
    head: { y: 138, z: -10, tall: 54 },
    look: { lid: 0.08, tilt: 0.34, pupil: 0.8 },
    brow: 9,
    mouth: { w: 30, h: 20, corners: 6, fangs: 7 },
    hands: [vec(-108, 146, 32), vec(108, 146, 32)],
    wave: true,
  },
  "clam-beaten": {
    gape: 128,
    head: { y: 98, z: 4, tall: 36 },
    look: "dizzy",
    mouth: "droop",
    hands: [vec(-84, 78, 84), vec(84, 78, 84)],
    fallen: vec(124, 26, 84),
  },
};
export const CLAM = Object.fromEntries(
  Object.entries(MOODS).map(([name, mood]) => [
    name,
    (ctx: Ctx) => paintClam(ctx, mood),
  ]),
);
