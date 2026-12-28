// The castle on its back, out of a bucket: a mound, a keep with a turret on
// it, and two towers. The tide takes them one by one.
import { smooth } from "../kit/color";
import { vec, type Vec } from "../kit/view";
import { ball, flow, limb, type Field } from "../solids/field";
import { any, bounded, box } from "../solids/placed";
import type { Part } from "../solids/scene";
import { sandOf, stuff } from "./materials";
import type { Materials } from "./palette";
import { GATE_AT, KEEP_AT, SIDES, signOf } from "./shape";

/** Eight notches a tower: it is alike from all eight facings. */
const NOTCHES = 8;
interface Bucketful {
  at: Vec;
  /** Thick at its foot, and at its top. */
  foot: number;
  top: number;
  high: number;
  /** How far the water has eaten it: 0 whole, 1 a stump. */
  melted?: number;
}
export interface SandState {
  wet?: boolean;
  dry?: boolean;
}
const KEEP: Bucketful = { at: KEEP_AT, foot: 58, top: 50, high: 104 },
  TURRET: Bucketful = { at: vec(0, 163, -20), foot: 32, top: 27, high: 46 };
/** A tower stands about its own foot. */
const TOWER: Bucketful = { at: vec(0, 0, 0), foot: 34, top: 28, high: 90 };

const heightOf = ({ high, melted = 0 }: Bucketful) =>
  high * (1 - 0.55 * melted);
function bucketful(t: Bucketful, crumbled: number): Field {
  const { at, foot, top, melted = 0 } = t,
    high = heightOf(t),
    lip = high * 0.8;
  return bounded(
    vec(at.x, at.y + high / 2, at.z),
    Math.hypot(foot + 22, high / 2 + 16),
    (x, y, z) => {
      const a = x - at.x,
        b = y - at.y,
        c = z - at.z,
        turn = Math.atan2(a, c),
        far = Math.hypot(a, c),
        wide =
          foot +
          (top - foot) * Math.min(1, Math.max(0, b / high)) +
          5 * melted * smooth(high * 0.7, 0, b) +
          5 * smooth(lip - 3, lip + 2, b) * (1 - melted) +
          melted * 4 * Math.sin(turn * NOTCHES + b * 0.12),
        merlon =
          11 * (1 - crumbled) * smooth(-0.25, 0.25, Math.cos(turn * NOTCHES)),
        roof =
          far < wide - 11
            ? high - 3 + melted * 8 * smooth(wide, 0, far)
            : high + merlon * (1 - melted) - melted * 6,
        side = far - wide,
        up = Math.max(b - roof, -b);
      return (
        (Math.hypot(Math.max(side + 3, 0), Math.max(up + 3, 0)) +
          Math.min(0, Math.max(side + 3, up + 3)) -
          3) *
        0.62
      );
    },
  );
}
/** One tower's sand: its courses, damp at its foot, wet where water runs down it. */
function built(
  name: string,
  t: Bucketful,
  field: Field,
  m: Materials,
  { wet = false, dry = false }: SandState,
): Part {
  const sand = sandOf(m),
    { at, melted = 0 } = t,
    high = heightOf(t);
  return {
    name,
    field,
    ink: m.ink.sand,
    fold: 8,
    feel: 1,
    paint(hit, lit) {
      const b = hit.p.y - at.y,
        turn = Math.atan2(hit.p.x - at.x, hit.p.z - at.z),
        course = smooth(0.9, 1, Math.cos((b / high) * 21)) * (1 - melted),
        /** A dark run of water, thinner as it goes, under every other notch. */
        run =
          wet || melted
            ? smooth(
                0.74,
                0.9,
                Math.cos(turn * NOTCHES + Math.sin(b * 0.16) * 0.5 + 0.7),
              ) * smooth(high * 0.12, high * 0.4, b)
            : 0,
        soaked = smooth(0.42, 0.1, b / high);
      return sand(hit, lit, {
        dry,
        wet: dry ? 0 : Math.max(run, soaked * 0.75, melted * 0.6),
        lift: 0.03 - 0.12 * course,
      });
    },
  };
}

// ── the mound ──
/** Its underside is flat, clear of the floor: the legs show under it. */
const UNDER = 13;
const HEAP = flow([
  [ball(vec(0, 44, -22), vec(108, 42, 64)), 0.1],
  [ball(vec(-66, 40, -8), vec(50, 38, 46)), 12],
  [ball(vec(66, 40, -8), vec(50, 38, 46)), 12],
]);
export const MOUND: Field = (x, y, z) => {
  const a = HEAP(x, y, z) + 5,
    b = UNDER - y + 5;
  return (
    Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - 5
  );
};
export function mound(m: Materials, { dry }: SandState): Part {
  const sand = sandOf(m);
  return {
    name: "mound",
    field: MOUND,
    ink: m.ink.sand,
    paint(hit, lit) {
      const { x, y, z } = hit.p,
        /** How high the last wave reached, never the same twice round. */
        tide =
          43 + 5 * Math.sin(x * 0.07 + z * 0.05) + 2.5 * Math.sin(x * 0.19);
      return sand(hit, lit, {
        dry,
        wet: dry ? 0 : 0.95 * smooth(tide + 3, tide - 3, y),
        lift: dry ? 0 : -0.1 * smooth(3, 0, Math.abs(y - tide)),
      });
    },
  };
}
/** What stands on it, for the shade they throw on each other. */
export const STANDING = any(bucketful(KEEP, 0), bucketful(TURRET, 0), MOUND);

// ── what stands on it ──
export type KeepState = "whole" | "worn";
export const keep = (
  m: Materials,
  state: KeepState,
  sand: SandState,
): Part[] => {
  const crumbled = sand.dry ? 0.55 : 0,
    eaten = { ...KEEP, melted: state === "worn" ? 0.22 : 0 },
    parts = [built("keep", eaten, bucketful(eaten, crumbled), m, sand)];
  if (state === "whole")
    parts.push(built("turret", TURRET, bucketful(TURRET, crumbled), m, sand));
  return parts;
};
export type TowerState = "whole" | "chipped" | "stump";
/** Where one fell, its sand has slid down the mound, outward and to the front. */
const SLID = flow([
  [ball(vec(-12, -4, 14), vec(36, 16, 26)), 0.1],
  [ball(vec(-26, -20, 22), vec(20, 22, 20)), 12],
]);
/** The bite out of a dried one: its corner by the keep. */
const BITE = { at: vec(24, 88, 14), r: 23 };
/** One of its two side towers, about its foot. */
export function tower(
  m: Materials,
  state: TowerState,
  sand: SandState,
): Part[] {
  const t = { ...TOWER, melted: state === "stump" ? 1 : 0 },
    whole = bucketful(t, sand.dry ? 0.55 : 0),
    { at, r } = BITE,
    bitten: Field = (x, y, z) =>
      Math.max(
        whole(x, y, z),
        r -
          Math.hypot(x - at.x, y - at.y, z - at.z) +
          1.6 * Math.sin(x * 0.5 + y * 0.7 + z * 0.6),
      ) * 0.9,
    fields: Record<TowerState, Field> = {
      whole,
      chipped: bitten,
      stump: flow([
        [whole, 0.1],
        [SLID, 6],
      ]),
    },
    parts = [built("tower", t, fields[state], m, sand)];
  if (state !== "stump")
    for (const turn of [0, 1, 2, 3])
      parts.push(windowAt(m, (turn * Math.PI) / 2));
  return parts;
}
/** An arched slit pressed in the wall, `turn` round from the front. */
function windowAt(m: Materials, turn: number): Part {
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    slit = arch(6, 8);
  return {
    name: "window",
    field: (x, y, z) => slit(x * c - z * s, y - 50, x * s + z * c - 26.6),
    ink: m.ink.sand,
    paint: (_, lit) => hole(m, lit.light),
  };
}
const arch = (wide: number, tall: number): Field =>
  flow([
    [box(vec(wide, tall, 5), 3), 0.1],
    [ball(vec(0, tall, 0), vec(wide, wide, 5)), 1],
  ]);
const hole = (m: Materials, light: number) => {
  const [r, g, b] = [1, 3, 5].map((i) =>
    parseInt(m.hole[light > 0.55 ? 1 : 0].slice(i, i + 2), 16),
  );
  return [r, g, b] as [number, number, number];
};
/** The gate over its head, with a cockle on either side of the pearl. */
export function gate(m: Materials): Part {
  const opening = arch(22, 12);
  return {
    name: "gate",
    field: (x, y, z) => opening(x - GATE_AT.x, y - GATE_AT.y, z - GATE_AT.z),
    ink: m.ink.sand,
    paint: (_, lit) => hole(m, lit.light),
  };
}
/** Coral on the shoulders of its keep: an Ascendant's. */
export function reef(m: Materials): Part[] {
  if (!m.reef) return [];
  const glow = stuff(m.reef, { hard: 0.4, soft: 0.4 }),
    branch = flow([
      [limb(vec(40, 128, -16), vec(66, 164, -14), 7, 5.6), 0.1],
      [limb(vec(66, 164, -14), vec(74, 204, -16), 5.6, 4.4), 3],
      [limb(vec(58, 152, -14), vec(94, 176, -10), 5, 4), 3],
      [limb(vec(68, 174, -14), vec(52, 194, -8), 4.4, 3.6), 3],
    ]);
  return SIDES.map((side) => ({
    name: `reef${side}`,
    field: (x, y, z) => branch(x * signOf(side), y, z),
    ink: m.ink.cloth,
    paint: ({ p }, lit) => glow(lit, 0.45 * smooth(150, 200, p.y)),
  }));
}
/** A lump off a tower, falling. */
export const crumb = (m: Materials, { wet = false }: SandState): Part => {
  const sand = sandOf(m);
  return {
    name: "crumb",
    field: flow([
      [ball(vec(-1, 0, 0), vec(7, 5.6, 6)), 0.1],
      [ball(vec(4, 2.4, 1), vec(4.6, 4.4, 4.4)), 2],
    ]),
    ink: m.ink.sand,
    paint: (hit, lit) => sand(hit, lit, { wet: wet ? 0.9 : 0 }),
  };
};
/** What hides the gate's far edge once it is turned: the keep's own wall. */
export const KEEP_WALL = bucketful(KEEP, 0);

/** All of it down: one low heap over its back, with a lump of tower in it. */
export function rubble(m: Materials): Part[] {
  const sand = sandOf(m),
    chunk = bucketful(
      { at: vec(-58, 34, -10), foot: 32, top: 28, high: 40, melted: 0.35 },
      0.4,
    );
  return [
    {
      name: "heap",
      field: flow([
        [ball(vec(0, 26, -24), vec(114, 40, 66)), 0.1],
        [ball(vec(62, 34, -14), vec(44, 32, 40)), 14],
        [chunk, 5],
      ]),
      ink: m.ink.sand,
      fold: 7,
      feel: 1,
      paint: (hit, lit) =>
        sand(hit, lit, { wet: 0.35 + 0.6 * smooth(30, 18, hit.p.y) }),
    },
  ];
}
