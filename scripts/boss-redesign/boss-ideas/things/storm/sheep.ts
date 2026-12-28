// Storm Twins A: two thundercloud lambs. The wool is the cloud: Fizz a puffball
// on end with static, Crackle a wide thunderhead that rains under himself.

import {
  add,
  unit,
  vec,
  type Vec,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../../floor";
import { over, plain, rgb, smooth, type Rgb } from "../../materials";
import { paintScene, type Lit, type Part } from "../../scene";
import {
  any,
  ball,
  curve,
  flow,
  limb,
  lumps,
  near,
  posed,
  spread,
  tube,
  type Field,
  type Lump,
} from "../../shapes";

import { leaning, placed } from "../../snoozaku/vacuum/placed";
import { paintFace, skinOf, VIEW_OF, type FacePlan } from "./face";
import { arc, bolt, puddle, rain } from "./marks";
import {
  FACES,
  pairPictures,
  shownAt,
  type Mood,
  type PaintTwin,
} from "./pair";
import { TWINS, type TwinName } from "./palette";

interface Fleece {
  middle: Vec;
  /** Half its size, before its puffs. */
  size: Vec;
  puffs: number;
  puff: [least: number, most: number];
}
interface Lamb {
  fleece: Fleece;
  head: Vec;
  /** Where its feet are, and how thick its legs. */
  stance: Vec;
  leg: number;
  plan: FacePlan;
  skin: (h: Lit, lift?: number) => Rgb;
  horns(head: Vec): Part[];
}
const HORN_INK: Rgb = [44, 34, 70];
const ivory = plain({
  ramp: ["#5c4a6c", "#a898b4", "#e4dce8", "#fffaf4", "#ffffff"],
  sheen: 0.4,
  wet: 0.5,
});
const HEAD = vec(45, 38, 34);
const PLAN: FacePlan = {
  eyes: { around: 31, y: 89, w: 16.5, h: 17.5 },
  mouth: 65,
  cheeks: 73,
  size: 0.8,
};
/** Where their horns meet: the tip of his right one, the bend of his left. */
const FIZZ_TIP = vec(51, 164, 44),
  CRACKLE_BEND = vec(-64, 126, 40);
const LAMBS: Record<TwinName, Lamb> = {
  fizz: {
    fleece: {
      middle: vec(0, 98, -6),
      size: vec(48, 44, 46),
      puffs: 40,
      puff: [15, 21],
    },
    head: vec(0, 82, 40),
    stance: vec(25, 0, 24),
    leg: 10,
    plan: PLAN,
    skin: plain({
      ramp: ["#a8623c", "#f0b87c", "#ffe6b8", "#fff8e4", "#ffffff"],
      sheen: 0.2,
      rim: 0.2,
    }),
    // Two budding bolts: they are where its static goes.
    horns: ({ x, y, z }) =>
      [-1, 1].map((s) => ({
        name: `bolt${s}`,
        field: tube(
          [
            { x: 24, y: 26, r: 7 },
            { x: 41, y: 43, r: 6.8 },
            { x: 31, y: 51, r: 6.2 },
            { x: FIZZ_TIP.x, y: FIZZ_TIP.y - 82, r: 1.8 },
          ].map((p) => ({ x: x + p.x * s, y: y + p.y, z: z + 4, r: p.r })),
        ).field,
        paint: (h) => ivory(h, 0.08),
        ink: HORN_INK,
      })),
  },
  crackle: {
    fleece: {
      middle: vec(0, 102, -10),
      size: vec(70, 40, 50),
      puffs: 40,
      puff: [20, 29],
    },
    head: vec(0, 76, 44),
    stance: vec(38, 0, 28),
    leg: 13,
    plan: { ...PLAN, eyes: { ...PLAN.eyes, y: 83 }, mouth: 59, cheeks: 67 },
    skin: plain({
      ramp: ["#1c2456", "#48609c", "#8ca8d8", "#c4d8f4", "#ffffff"],
      sheen: 0.2,
      rim: 0.25,
    }),
    horns: ({ x, y, z }) => [-1, 1].map((s) => curl(s, vec(x, y, z))),
  },
};
/** A ram's horn: from the crown out, down, and round to its own middle. */
function curl(s: number, head: Vec): Part {
  const n = 30,
    horn = tube(
      Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n,
          a = 2.5 - t * 7.4,
          r = 27 * (1 - t * 0.74);
        return {
          x: head.x + s * (59 + Math.cos(a) * r),
          y: head.y + 14 + Math.sin(a) * r,
          z: head.z + t * 18,
          r: 12.5 * (1 - t * 0.68),
        };
      }),
    );
  return {
    name: `horn${s}`,
    field: near(vec(head.x + s * 59, head.y + 14, head.z), 52, horn.field),
    paint: (h) => {
      const { way } = horn.place(h.p);
      return ivory(h, -0.14 * smooth(0.35, 0.95, Math.sin(way * 62)));
    },
    ink: HORN_INK,
    fold: 3,
  };
}

const GLOW: Record<TwinName, Rgb> = {
  fizz: rgb("#fff8c8"),
  crackle: rgb("#9cecff"),
};
/** Heaped puffs, flat below as a cloud is; `grown` past its calm size. */
function heap(
  { middle, size, puffs, puff: [least, most] }: Fleece,
  grown: number,
) {
  const list = spread(puffs).map((d, id): Lump => {
    const r = least + (most - least) * ((id * 0.618) % 1);
    return {
      at: vec(
        middle.x + d.x * size.x * grown,
        // It grows up and back: its foot, face and horns stay where they were.
        middle.y + (Math.max(d.y, -0.62) * grown + 0.62 * (grown - 1)) * size.y,
        middle.z + (d.z * grown - 2.1 * (grown - 1)) * size.z,
      ),
      r: r * grown,
      id,
    };
  });
  return lumps(list, 5);
}
function cloudWool(who: TwinName, mood: Mood): Part[] {
  const { fleece } = LAMBS[who],
    colors = TWINS[who],
    angry = mood === "furious",
    puffs = heap(fleece, angry ? 1.13 : 1),
    core = ball(fleece.middle, fleece.size),
    fine = plain({
      ramp: angry ? colors.stormy : colors.ramp,
      rim: 0.35,
      sky: who === "fizz" ? "#fffbe0" : "#d4e4ff",
    }),
    low = fleece.middle.y - fleece.size.y;
  const heaped: Field = (x, y, z) =>
    Math.min(puffs.field(x, y, z), core(x, y, z));
  return [
    {
      name: "wool",
      field:
        who === "fizz"
          ? flow([
              [heaped, 1],
              [onEnd(fleece, angry), 16],
            ])
          : heaped,
      paint: (h) => {
        const c = fine(h, 0.07 - 0.16 * smooth(low + 34, low - 8, h.p.y));
        // The lightning in it shows where its puffs meet.
        if (!angry) return c;
        // Out on a tuft there is no second puff to meet.
        const gap = puffs.between(h.p);
        return Number.isFinite(gap)
          ? over(c, GLOW[who], 0.95 * smooth(5.5, 0.6, gap))
          : c;
      },
      ink: colors.ink,
      fold: 5,
    },
  ];
}
/** Wool on end with static: a tuft on every side but its face's. */
function onEnd({ middle, size }: Fleece, angry: boolean): Field {
  const long = angry ? 48 : 38,
    tufts = spread(46)
      .filter((d) => d.y > -0.55 && !(d.z > 0.35 && d.y < 0.6))
      .map((d) => {
        const from = add(
          middle,
          vec(d.x * size.x, d.y * size.y, d.z * size.z),
          0.75,
        );
        return limb(from, add(from, unit(add(d, vec(0, 0.2, 0))), long), 21, 8);
      });
  return near(middle, 122, any(...tufts));
}
/** Soaked: it hangs off the lamb in heavy locks, flat on top. */
function soaked(who: TwinName): Part[] {
  const { fleece } = LAMBS[who],
    colors = TWINS[who],
    { middle: m, size } = fleece,
    n = 17,
    locks = Array.from({ length: n }, (_, i): Field => {
      const a = (i / n) * Math.PI * 2,
        x = Math.sin(a),
        z = Math.cos(a),
        long = 38 + ((i * 0.618) % 1) * 24;
      return tube(
        curve(
          [
            {
              x: m.x + x * size.x * 0.14,
              y: m.y + 17,
              z: m.z + z * size.z * 0.14,
              r: 13,
            },
            {
              x: m.x + x * size.x * 0.98,
              y: m.y - 6,
              z: m.z + z * size.z * 0.98,
              r: 13,
            },
            {
              x: m.x + x * size.x * 1.06,
              y: m.y - long,
              z: m.z + z * size.z * 1.06,
              r: 3,
            },
          ],
          5,
        ),
      ).field;
    }),
    hair = plain({ ramp: colors.wet, sheen: 0.7, wet: 0.95, rim: 0.2 });
  return [
    {
      name: "wool",
      field: flow([
        [
          ball(
            add(m, vec(0, 2, 0)),
            vec(size.x * 0.92, size.y * 0.56, size.z * 0.92),
          ),
          1,
        ],
        ...locks.map((f): [Field, number] => [f, 7]),
      ]),
      paint: (h) =>
        hair(h, 0.03 + 0.05 * Math.sin(Math.atan2(h.p.x, h.p.z - m.z) * 34)),
      ink: colors.ink,
      fold: 5,
    },
  ];
}
/** Shorn: a thin pink body, and the one tuft the shears left. */
function shorn(who: TwinName): Part[] {
  const { head, skin } = LAMBS[who],
    colors = TWINS[who],
    top = vec(head.x, head.y + 40, head.z - 8),
    tuft = lumps(
      [
        [0, 6, 15],
        [-14, 0, 11],
        [14, 0, 11],
        [3, 19, 10],
      ].map(([x, y, r], id) => ({ at: add(top, vec(x, y, 0)), r, id })),
      4,
    ),
    fine = plain({ ramp: colors.ramp, rim: 0.3 });
  return [
    {
      name: "bare",
      field: flow([
        [ball(vec(0, 47, -4), vec(25, 21, 36)), 1],
        [limb(vec(0, 50, 12), vec(0, head.y - 14, head.z - 12), 15, 17), 12],
      ]),
      // Goose bumps.
      paint: (h) =>
        skin(h, -0.02 + 0.03 * Math.sin(h.p.x * 1.1) * Math.sin(h.p.y * 1.1)),
      ink: colors.ink,
      fold: 5,
    },
    {
      name: "tuft",
      field: tuft.field,
      paint: (h) => fine(h, 0.08),
      ink: colors.ink,
      fold: 4,
    },
  ];
}
function legs(who: TwinName, bare: boolean): Part[] {
  const { stance, leg, skin } = LAMBS[who],
    k = bare ? 0.62 : 1,
    hoof = plain({
      ramp:
        who === "fizz"
          ? ["#4a2214", "#8a4a22", "#c88440", "#f4cc88"]
          : ["#0e1234", "#28305c", "#50609c", "#a0b4e0"],
      wet: 0.7,
    });
  return [-1, 1].flatMap((s) =>
    [1, -1].map((fore): Part => {
      const x = s * stance.x * (bare ? 0.72 : fore > 0 ? 1 : 1.12),
        z = fore * stance.z - 4,
        r = leg * k;
      return {
        name: `leg${s}${fore}`,
        field: near(
          vec(x, 30, z),
          48,
          flow([
            [limb(vec(x * 0.9, 46, z), vec(x, 12, z), r, r * 0.86), 1],
            [ball(vec(x, 8, z + 3), vec(r * 1.12, 8.4, r * 1.3)), 2],
          ]),
        ),
        paint: (h) => (h.p.y < 11 ? hoof(h) : skin(h, -0.05)),
        ink: TWINS[who].ink,
      };
    }),
  );
}
function headOf(who: TwinName, mood: Mood): Part[] {
  const { head, skin, horns } = LAMBS[who],
    { ink } = TWINS[who],
    flat = mood === "exposed" || mood === "beaten";
  return [
    { name: "head", field: ball(head, HEAD), paint: (h) => skin(h, 0.06), ink },
    ...[-1, 1].map((s): Part => {
      const at = add(
          head,
          vec(s * (who === "fizz" ? 53 : 43), flat ? -10 : 2, 2),
        ),
        own = posed(at, {
          roll: s * (flat ? -0.95 : who === "fizz" ? 0.2 : -0.55),
          yaw: s * 0.3,
        });
      return {
        name: `ear${s}`,
        field: near(at, 24, own.field(ball(vec(0, 0, 0), vec(20, 10, 6)))),
        paint: (h) => skin(h, h.n.z > 0.75 ? -0.12 : 0),
        ink,
      };
    }),
    ...horns(head),
  ];
}
const paintLamb =
  (who: TwinName): PaintTwin =>
  (ctx, { mood, turn, roll }) => {
    const lamb = LAMBS[who],
      view = VIEW_OF[turn],
      { own, on } = leaning(FOOT, roll, view),
      bare = mood === "beaten",
      coat = bare
        ? shorn(who)
        : mood === "exposed"
          ? soaked(who)
          : cloudWool(who, mood),
      wide = bare ? 52 : lamb.fleece.size.x + 34;
    floorShade(ctx, 0, 4, wide, 25, "#20264a", 0.62);
    if (mood === "exposed") puddle(ctx, 0, 8, wide * 0.98, 24);
    if (who === "crackle" && !bare && mood !== "exposed") {
      puddle(ctx, 0, 6, 74, 17);
      rain(ctx, { left: -66, right: 66, top: -42, foot: -4, n: 9 });
    }
    paintScene(
      ctx,
      placed([...coat, ...legs(who, bare), ...headOf(who, mood)], own),
      view,
    );
    const skin = skinOf(ball(lamb.head, HEAD), lamb.head.x, lamb.head.z);
    paintFace(
      ctx,
      turn,
      (a, y) => on(skin(a, y)),
      lamb.plan,
      FACES[who][mood],
      TWINS[who],
    );
    if (mood === "exposed")
      rain(
        ctx,
        { left: -wide * 0.8, right: wide * 0.8, top: -66, foot: -12, n: 7 },
        9,
      );
    if (mood === "furious")
      for (const s of [-1, 1]) bolt(ctx, s * (wide - 26) - 2, -58, 1.15);
  };

const FOOT = vec(0, 0, 0);
const LINKED = {
  fizz: { x: -114, k: 0.94, roll: -0.08 },
  crackle: { x: 100, k: 0.94, roll: 0.05 },
};
export const SHEEP = pairPictures(
  "sheep",
  { fizz: paintLamb("fizz"), crackle: paintLamb("crackle") },
  {
    calm: { fizz: { x: -106, k: 0.94 }, crackle: { x: 98, k: 0.94 } },
    linked: {
      ...LINKED,
      over: (ctx) =>
        arc(
          ctx,
          shownAt(LINKED.fizz, FOOT, FIZZ_TIP),
          shownAt(LINKED.crackle, FOOT, CRACKLE_BEND),
          5.5,
        ),
    },
    furious: { fizz: { x: -108, k: 0.88 }, crackle: { x: 98, k: 0.88 } },
    exposed: { fizz: { x: -100, k: 0.94 }, crackle: { x: 96, k: 0.94 } },
    beaten: {
      fizz: { x: -50, k: 1.12, roll: 0.1 },
      crackle: { x: 54, k: 1.12, roll: -0.05 },
      nearer: "fizz",
    },
  },
);
