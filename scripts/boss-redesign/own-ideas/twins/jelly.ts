// What both ideas for the Storm Twins share: a thunder-jelly's bell with
// lightning in it, its tentacles and its colors. Each twin is drawn round a
// bell whose middle is MIDDLE over its floor spot.
import {
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import { rough } from "../../../../apps/client/src/boss-redesign/kit/noise";
import { tones } from "../../../../apps/client/src/boss-redesign/kit/solid";
import {
  vec,
  type Pt,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import {
  ball,
  curve,
  tube,
  type Bead,
  type Field,
} from "../../inkpurr-ideas/field";
import type { Hit } from "../../inkpurr-ideas/march";
import type { EyeColors } from "../shared/face";
import { added, BRASS, finished, metal, type Lit } from "../shared/light";
import { paintPart } from "../shared/paint";

export const MIDDLE = 140;

export interface Twin {
  line: string;
  jelly: (light: number) => Rgb;
  /** The lightning in it, and how much of that it has. */
  spark: Rgb;
  charge: number;
  eyes: EyeColors;
  blush: string;
}
export const FIZZ: Twin = {
  line: "#4a2206",
  jelly: tones([
    "#a34a08",
    "#dd8412",
    "#ffb524",
    "#ffd84a",
    "#fff09a",
    "#fffce0",
  ]),
  spark: [255, 255, 240],
  charge: 1,
  eyes: {
    line: "#4a2206",
    iris: ["#6b2f00", "#e07a00", "#ffe35a"],
    pupil: "#2e1200",
    lid: "#f0a01c",
    crease: "#ffe27a",
  },
  blush: "#ff6a3a",
};
export const CRACKLE: Twin = {
  line: "#141f4d",
  jelly: tones([
    "#1d3684",
    "#2c5cc0",
    "#4a8cec",
    "#7dbaff",
    "#bce2ff",
    "#effaff",
  ]),
  spark: [226, 246, 255],
  charge: 0.35,
  eyes: {
    line: "#141f4d",
    iris: ["#14307e", "#2f7be0", "#9ae6ff"],
    pupil: "#0a1230",
    lid: "#3f7fe0",
    crease: "#a8d8ff",
  },
  blush: "#8a7aff",
};
export const COPPER = tones([
  "#4e1a0c",
  "#96401c",
  "#d8703a",
  "#ffaa72",
  "#ffe6cc",
]);
export const brass = (hit: Hit, lit: Lit) => metal(BRASS, hit, lit);

export interface Bell {
  /** Where its sides start to close, its top, and how wide it is. */
  waist: number;
  crown: number;
  wide: number;
  /** Its hem: how low, in how many scallops, how deep, how far it flares. */
  foot: number;
  lobes: number;
  scallop: number;
  flare: number;
}
/** Where two solids overlap, the edge between them rounded over `k`. */
const rounded = (a: number, b: number, k: number) =>
  Math.max(a, b) + (Math.max(k - Math.abs(a - b), 0) ** 2 / k) * 0.25;
export function bellOf(b: Bell): Field {
  const dome = ball(vec(0, b.waist, 0), vec(b.wide, b.crown - b.waist, b.wide));
  return (x, y, z) => {
    const lobe = Math.abs(Math.cos((Math.atan2(x, z) * b.lobes) / 2)),
      low = clamp((b.waist - y) / (b.waist - b.foot));
    return (
      rounded(
        dome(x, Math.max(y, b.waist), z) -
          b.flare * low * low -
          3.4 * lobe * low,
        b.foot - b.scallop * lobe ** 0.7 - y,
        12,
      ) * 0.8
    );
  };
}
/** Clear jelly: bright at its rim, forked lightning inside, a wet glint. */
export function jellyAt(twin: Twin, { p, seen }: Hit, lit: Lit): Rgb {
  const c = finished(
      twin.jelly,
      { ...lit, light: 0.16 + lit.light * 0.78 },
      { soft: 0.45, hard: 0.85, rim: twin.jelly(0.95), back: 0.42 },
    ),
    fork = Math.abs(
      rough({ x: p.x * 0.026, y: p.y * 0.021, z: p.z * 0.026 }, 11) - 0.5,
    ),
    deep = clamp(seen.z * 1.3 - 0.1);
  return added(
    added(c, twin.spark, smooth(0.045, 0, fork) * 0.3 * twin.charge * deep),
    twin.spark,
    smooth(0.013, 0.004, fork) * 0.9 * twin.charge * deep,
  );
}
/** Straight stretches with sharp corners, as lightning runs. */
export const jagged = (points: Bead[]): Bead[] =>
  points.flatMap((b, i) => {
    if (!i) return [b];
    const a = points[i - 1];
    return Array.from({ length: 12 }, (_, s) => {
      const t = (s + 1) / 12,
        of = (key: "x" | "y" | "z" | "r") => a[key] + (b[key] - a[key]) * t;
      return { ...vec(of("x"), of("y"), of("z")), r: of("r") };
    });
  });
/** A bolt from one point to another, thinning to a sharp tip. */
export function boltBetween(
  from: Pt,
  to: Pt,
  z: number,
  { thick = 10, swing = 9, kinks = 4, way = 1 } = {},
): Bead[] {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    long = Math.hypot(dx, dy);
  return jagged(
    Array.from({ length: kinks + 1 }, (_, i) => {
      const t = i / kinks,
        // Out to one side, back past the middle, and home at the tip.
        off = i && i < kinks ? (i % 2 ? 1 : -0.7) * swing * way : 0;
      return {
        ...vec(
          from.x + dx * t - (dy / long) * off,
          from.y + dy * t + (dx / long) * off,
          z,
        ),
        r: thick * (1 - t) ** 0.8 + 1.6,
      };
    }),
  );
}
export const beads = (points: [number, number, number, number][]): Bead[] =>
  points.map(([x, y, z, r]) => ({ ...vec(x, y, z), r }));
export const smoothly = (points: Bead[]) => curve(points, 40);

/** One tentacle: brighter towards its tip, a thread of current up its middle. */
export function paintTentacle(ctx: Ctx, twin: Twin, run: Bead[]) {
  const { field, place } = tube(run);
  paintPart(
    ctx,
    field,
    ({ p }, lit) => {
      const { way, across } = place(p),
        c = finished(
          twin.jelly,
          { ...lit, light: 0.1 + lit.light * 0.72 + clamp(way) * 0.2 },
          { soft: 0.4, rim: twin.jelly(0.9), back: 0.35 },
        );
      return added(
        c,
        twin.spark,
        smooth(0.34, 0, Math.abs(across)) * 0.55 * twin.charge,
      );
    },
    { line: twin.line },
  );
}
/** A mouth that has given up: one short line, down at both ends. */
export function paintSulk(ctx: Ctx, spot: Pt, twin: Twin, w = 9) {
  const lip = new Path2D();
  lip.moveTo(spot.x - w, spot.y + 2.6);
  lip.quadraticCurveTo(spot.x - 1, spot.y - 5, spot.x + w, spot.y + 1.6);
  line(ctx, lip, twin.line, 3);
}
/** A little fork of static in the air by it. */
export function paintSpark(ctx: Ctx, points: Pt[], twin: Twin) {
  const run = new Path2D();
  points.forEach(({ x, y }, i) => (i ? run.lineTo(x, y) : run.moveTo(x, y)));
  line(ctx, run, twin.line, 5.4);
  line(ctx, run, "#fffbe0", 2.4);
}
