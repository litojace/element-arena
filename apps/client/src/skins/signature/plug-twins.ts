import { vec } from "../../boss-redesign/kit/view";
import { jointAt, tipAt } from "../../boss-redesign/twins-plug/cord";
import type { Reach } from "../../boss-redesign/twins-plug/cords/along";
import type { Pre } from "../../boss-redesign/twins/shape";
import { mix } from "../fx-timing";
import { faded } from "./pens";
import {
  curveAt,
  disc,
  limb,
  roundOff,
  solidShape,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { twinFace, type Mood } from "./twin-face";
import {
  bladeOf,
  CAPS,
  domeOf,
  GROUND,
  hemOf,
  METAL,
  notchesOf,
  PRONG_HOLE,
  RING,
  seen,
  SLOTS,
  small,
  type Tones,
  type Twin,
  type TwinPen,
} from "./twin-forms";

/**
 * The Storm Twins small, Fizz the plug and Crackle the outlet, for the feat
 * Twin Spark and the Lightning-strike entrance. Each effect moves them its own
 * way; only the two are shared.
 */
/** How a twin is at one moment. */
export interface Pose {
  /** The middle of its bell. */
  at: Pt;
  size: number;
  lean: number;
  /** 0 to 1: squashed from its head, as by a bump. */
  hit: number;
  mood: Mood;
  /** How strongly it shows, 0 to 1. */
  shown: number;
  /** How far its light reaches round it, of the usual. */
  light?: number;
  /** How much of its prongs is in an outlet, 0 to 1. */
  plugged?: number;
  /** What its inner arm's copper end is on, in the scene's units. */
  holds?: Pt;
}
/** How long a unit is on the screen for its thinnest lines to read. */
const FINE = 0.75;
/** Where a twin's own points are in the scene, and back. */
function bodyOf(o: Twin, { at, size, lean, hit }: Pose, t: number) {
  const swim = Math.sin(t * 7 + o.way),
    wide = (1 + 0.12 * hit + 0.03 * swim) * size,
    tall = (1 - 0.16 * hit - 0.03 * swim) * size,
    c = Math.cos(lean),
    n = Math.sin(lean);
  return {
    out: ({ x, y }: Pt): Pt => ({
      x: at.x + x * wide * c - y * tall * n,
      y: at.y + x * wide * n + y * tall * c,
    }),
    back: ({ x, y }: Pt): Pt => ({
      x: ((x - at.x) * c + (y - at.y) * n) / wide,
      y: ((y - at.y) * c - (x - at.x) * n) / tall,
    }),
  };
}
/** The arm on the other twin's side. */
const inner = (o: Twin) => -o.way as -1 | 1;
/** Where that arm's copper end is in the scene, hanging free. */
export const innerTip = (o: Twin, pose: Pose, t: number): Pt =>
  bodyOf(o, pose, t).out(lineOf(t, o, "arm", inner(o))[3]);

export function plugTwin(
  canvas: G,
  s: Stage,
  o: Twin,
  pose: Pose,
  t: number,
  plain: boolean,
) {
  const { size, shown, light = 1, holds } = pose;
  if (shown <= 0.02) return;
  const body = bodyOf(o, pose, t),
    pen: TwinPen = {
      g: faded(canvas, shown),
      at: (p) => s.at(body.out(p)),
      u: s.u * size,
      t,
      plain,
      fine: !plain && s.u * size > FINE,
    },
    held = holds && body.back(holds),
    heart = pen.at({ x: 0, y: 0 });
  pen.g.fillStyle(o.base, plain ? 0.1 : 0.06);
  for (const r of plain ? [36, 30] : [41, 38, 35, 32, 29])
    disc(pen.g, heart.x, heart.y, r * light * pen.u);
  for (const reach of ["arm", "leg"] as const)
    for (const way of [-1, 1] as const) {
      const holding = reach === "arm" && way === inner(o);
      cord(pen, o, lineOf(t, o, reach, way, holding ? held : undefined));
    }
  bell(pen, o);
  twinFace(pen, o, pose.mood);
  if (o.pre === "fz") plug(pen, o, pose.plugged ?? 0);
  else outlet(pen, o);
}

/** Where its cords leave the bell (twins-plug/arm.ts, ROOTS). */
const rootsOf = (pre: Pre): Record<Reach, Pt> => ({
  arm: seen(pre, vec(43, 111, -8)),
  leg: seen(pre, vec(25, 101, 6)),
});
const ROOTS = { fz: rootsOf("fz"), ck: rootsOf("ck") };
/** Shorter than the boss's: it has less room to wave them in. */
const REACH = 0.8;

/** The line of a cord, from its root to its copper end. */
function lineOf(
  t: number,
  o: Twin,
  reach: Reach,
  way: -1 | 1,
  held?: Pt,
): Pt[] {
  const at = ROOTS[o.pre][reach],
    root = { x: at.x * way, y: at.y };
  if (held)
    return [
      root,
      // Out past the bell first, then up.
      { x: mix(root.x, held.x, 0.75), y: Math.max(root.y, held.y) + 4 },
      held,
    ];
  const joint = small(jointAt(o.pre, reach)),
    tip = small(tipAt(o.pre, reach)),
    bend = {
      x: mix(joint.x, tip.x, 0.3),
      y: Math.max(joint.y, tip.y) + 1,
    },
    // It swings from its root, its end a little later.
    beat = t * 5 + way * 1.3 + (reach === "leg" ? 2 : 0) + o.way;
  return [{ x: 0, y: 0 }, joint, bend, tip].map(({ x, y }, i) => {
    const swing = 0.13 * Math.sin(beat - i * 0.8) * Math.min(1, i),
      [c, s] = [Math.cos(swing), Math.sin(swing)];
    return {
      x: root.x + way * (x * c - y * s) * REACH,
      y: root.y + (x * s + y * c) * REACH,
    };
  });
}
/** Rubber with a ring every so often, a brass cuff and a bare copper end. */
function cord({ g, at, u, plain, fine }: TwinPen, o: Twin, line: Pt[]) {
  const part = (a: number, b: number, w: number, n: number, off = 0) =>
      limb(
        Array.from({ length: 5 }, (_, i) => curveAt(line, mix(a, b, i / 4))),
        (k) => mix(3.6, 2.3, mix(a, b, k)) * w,
        n,
      ).map((p) => at({ x: p.x - off, y: p.y - off })),
    rubber = part(0, 0.84, 1, plain ? 6 : 10),
    copper = part(0.82, 1, 1.05, plain ? 2 : 3),
    end = at(line[line.length - 1]);
  // One dark edge round all of it, its round end too.
  g.fillStyle(o.ink);
  disc(g, end.x, end.y, 3.9 * u);
  solidShape(g, copper, METAL.copper.base, o.ink, 1.4 * u);
  g.fillStyle(METAL.copper.base);
  disc(g, end.x, end.y, 2.5 * u);
  solidShape(g, rubber, o.base, o.ink, 1.4 * u);
  if (plain) return;
  solidShape(g, part(0.79, 0.87, 1.2, 2), METAL.brass.base, o.ink, 1 * u);
  g.fillStyle(METAL.copper.lit, 0.9).fillPoints(
    part(0.88, 0.98, 0.36, 2, 0.7),
    true,
  );
  g.fillStyle(o.lit, 0.75).fillPoints(part(0.12, 0.66, 0.3, 5, 0.9), true);
  if (!fine) return;
  g.lineStyle(1.1 * u, o.shade);
  for (const k of [0.28, 0.42, 0.56]) across(g, at, line, k, 2.7);
}
/** A short mark across a cord, `k` along it. */
function across(g: G, at: (p: Pt) => Pt, line: Pt[], k: number, half: number) {
  const p = curveAt(line, k),
    q = curveAt(line, k + 0.04),
    l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
    [nx, ny] = [((q.y - p.y) / l) * half, (-(q.x - p.x) / l) * half];
  g.strokePoints([
    at({ x: p.x + nx, y: p.y + ny }),
    at({ x: p.x - nx, y: p.y - ny }),
  ]);
}

/** A bell's outline, once for each detail it is drawn in. */
const bells = new Map<string, { dome: Pt[]; hem: Pt[]; notches: Pt[] }>();
function bellForm(pre: Pre, plain: boolean) {
  const key = `${pre} ${plain}`;
  let form = bells.get(key);
  if (!form) {
    form = {
      dome: domeOf(pre, plain ? 8 : 12),
      hem: hemOf(pre, plain ? 3 : 5),
      notches: notchesOf(pre),
    };
    bells.set(key, form);
  }
  return form;
}
/** The lightning in its jelly: each a run of points on the bell. */
const FORKS = [
  [
    [-17, 3],
    [-14, 0],
    [-15.5, -3],
    [-12, -7],
  ],
  [
    [15, 8],
    [17, 4],
    [14.6, 1],
    [16.6, -3],
  ],
];
/** Clear jelly: lit from the upper left, darker to its right and at its hem. */
function bell({ g, at, u, plain, fine, t }: TwinPen, o: Twin) {
  const { dome, hem, notches } = bellForm(o.pre, plain),
    half = Math.floor(dome.length / 2),
    right = dome.slice(half),
    left = dome.slice(0, half + 1),
    band = (side: Pt[], inner: (p: Pt) => Pt) =>
      [...side, ...[...side].reverse().map(inner)].map(at);
  solidShape(g, [...dome, ...hem.slice(1, -1)].map(at), o.base, o.ink, 1.9 * u);
  // The shade comes on in steps, as it does round a dome.
  for (const [inset, strong] of plain
    ? [[0.7, 0.85]]
    : [
        [0.52, 0.3],
        [0.66, 0.42],
        [0.8, 0.6],
      ])
    g.fillStyle(o.shade, strong).fillPoints(
      band(right, (p) => ({ x: p.x * inset - 1, y: p.y * 0.96 + 1.5 })),
      true,
    );
  g.fillStyle(o.lit, 0.9).fillPoints(
    // A wet glint down its lit side, clear of the hem and the crown.
    band(left.slice(plain ? 1 : 3, -1), (p) => ({
      x: p.x * 0.8,
      y: p.y + 1.5,
    })),
    true,
  );
  if (!fine) return;
  // Its folds, up from where two scallops meet.
  g.lineStyle(1.2 * u, o.shade);
  for (const p of notches)
    g.strokePoints([at(p), at({ x: p.x * 0.96, y: p.y - 4.5 })]);
  for (const [i, fork] of FORKS.entries())
    g.lineStyle(
      1.1 * u,
      0xffffff,
      0.62 + 0.3 * Math.sin(t * 5 + i * 2.4),
    ).strokePoints(fork.map(([x, y]) => at({ x, y })));
}

/** A round plate: its edge in shade, its face lit. */
function plate({ g, at, u, plain }: TwinPen, o: Twin, m: Tones) {
  const form = CAPS[o.pre],
    n = plain ? 16 : 30;
  solidShape(g, form.all(n).map(at), m.shade, o.ink, 1.7 * u);
  g.fillStyle(m.base).fillPoints(form.face(n, 0.99).map(at), true);
}
/** Fizz's: a brass collar, and two flat blades with a hole each. */
function plug(pen: TwinPen, o: Twin, sunk: number) {
  const { g, at, u, plain } = pen,
    { brass } = METAL;
  plate(pen, o, brass);
  g.fillStyle(brass.lit, 0.8).fillPoints(
    CAPS.fz.face(plain ? 8 : 14, 0.8).map(at),
    true,
  );
  for (const side of [-1, 1] as const) {
    const blade = bladeOf(side, sunk);
    solidShape(g, blade.map(at), brass.base, o.ink, 1.4 * u);
    // Lit down its left edge.
    g.fillStyle(brass.lit).fillPoints(
      blade
        .map((p) => ({ x: mix(blade[0].x, p.x, 0.36) + 0.3, y: p.y + 0.4 }))
        .map(at),
      true,
    );
    const hole = seen("fz", vec(PRONG_HOLE.x * side, PRONG_HOLE.y, 0));
    if (sunk < 0.2) {
      const p = at(hole);
      g.fillStyle(o.ink);
      disc(g, p.x, p.y, 1.5 * u);
    }
  }
}
/** Crackle's: porcelain with a brass ring let in, two slots, a round hole. */
function outlet(pen: TwinPen, o: Twin) {
  const { g, at, u, plain, fine } = pen,
    { ivory, brass } = METAL,
    { on, face } = CAPS.ck;
  plate(pen, o, ivory);
  g.fillStyle(ivory.lit).fillPoints(
    face(plain ? 10 : 18, 0.86)
      .map((p) => ({ x: p.x - 0.7, y: p.y - 0.6 }))
      .map(at),
    true,
  );
  if (fine)
    g.lineStyle(1.2 * u, brass.base).strokePoints(
      face(22, RING).map(at),
      true,
      true,
    );
  g.fillStyle(o.ink);
  for (const side of [-1, 1]) {
    const { x, up, wide, half } = SLOTS;
    g.fillPoints(
      roundOff(
        [
          [-wide, -half],
          [-wide, half],
          [wide, half],
          [wide, -half],
        ].map(([dx, dy]) => on(x * side + dx, up + dy)),
        2,
      ).map(at),
      true,
    );
  }
  const p = at(on(0, GROUND.up));
  disc(g, p.x, p.y, 2.6 * u);
}
