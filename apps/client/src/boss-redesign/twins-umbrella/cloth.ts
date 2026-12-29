// An umbrella's cloth as a lit solid, in each way it is held: the panels, the
// seams its wires run under, its hem; torn and mended once it rages; edged in
// gold for a gilded one; strapped shut when it has given up.
import { line, type Ctx } from "../kit/brush";
import { alpha, seeded, smooth } from "../kit/color";
import { DEG, vec, type Pt, type View } from "../kit/view";
import type { Part } from "../sculpt/scene";
import { plain } from "../sculpt/materials";
import { ball, near } from "../sculpt/shapes";
import type { Pre } from "../twins/shape";
import { COLORS, GOLD_INK, type Mood } from "./palette";
import { rodParts } from "./pole";
import {
  between,
  CANOPIES,
  clothField,
  CROWN,
  hemAt,
  onCloth,
  reach,
  RIBS,
  tornUp,
  type Canopy,
  type Hold,
} from "./shape";
import { gold, lining, silk } from "./stuff";

/** The cloth as it is held: only spread out does the storm's damage show. */
export const canopyOf = (pre: Pre, hold: Hold, mood: Mood): Canopy => {
  const c = CANOPIES[pre][hold];
  return mood === "storm" && (hold === "own" || hold === "open")
    ? tornUp(c)
    : c;
};
/** How wide a gilded one's gold is: along its hem, and down its seams. */
const TRIM = { hem: 8, seam: 0.13 };

export function clothParts(
  pre: Pre,
  hold: Hold,
  mood: Mood,
  gilt = false,
): Part[] {
  const c = canopyOf(pre, hold, mood),
    colors = COLORS[pre],
    cloth = silk(pre, c.blown ? "wet" : mood),
    inside = lining(pre),
    lift = c.blown ? 0.17 : 0.05,
    parts: Part[] = [
      {
        name: "cloth",
        field: clothField(c),
        paint: (h) => {
          const a = Math.atan2(h.p.x, h.p.z);
          if (c.blown && h.n.x * h.p.x + h.n.z * h.p.z < 0)
            return inside(h, 0.02);
          const seam = between(a),
            up = Math.abs(h.p.y - hemAt(c, a));
          if (gilt && (up < TRIM.hem || seam < TRIM.seam)) return gold(h, 0.04);
          const panel = Math.round((a / (Math.PI * 2)) * RIBS) & 1;
          return cloth(
            h,
            lift -
              0.07 * panel -
              0.13 * smooth(0.16, 0.05, seam) +
              0.16 * smooth(7, 4, up),
          );
        },
        ink: colors.ink,
        fold: 7,
        feel: 1.2,
      },
    ];
  // Inside out, the rod stands in the bowl: behind its near side.
  return c.blown ? [...parts, ...rodParts(CROWN[pre])] : parts;
}
/** Folded for good, a strap holds it shut, with one gold button in front: the half of it we see. */
export function strap(pre: Pre): Part[] {
  const c = CANOPIES[pre].folded,
    y = c.hem + 19,
    r = reach(c, y, 0),
    button = vec(0, y, r + 4);
  return [
    {
      name: "strap",
      field: near(vec(0, y, 0), r + 12, (x, h, z) =>
        Math.max(
          Math.abs(Math.hypot(x, z) - r - 1) - 2.6,
          Math.abs(h - y) - 5,
          -z,
        ),
      ),
      paint: plain({ ramp: COLORS[pre].cloth.storm, sheen: 0.4, wet: 0.4 }),
      ink: COLORS[pre].ink,
    },
    {
      name: "button",
      field: near(button, 10, ball(button, vec(7, 7, 4))),
      paint: (h) => gold(h, 0.08),
      ink: GOLD_INK,
    },
  ];
}

/** Where it has been mended: degrees round, how high, and the only drawing it
 *  is in, if not all: a turned face's near eye would cover the one beside it. */
const PATCHES: Record<
  Pre,
  [around: number, y: number, only?: "front" | "turned"][]
> = {
  fz: [
    [-60, 158, "front"],
    [-86, 158, "turned"],
    [62, 154],
    [172, 150],
  ],
  ck: [
    [-8, 178],
    [168, 150],
  ],
};
const CORNERS: Pt[] = [
  { x: -9, y: 11 },
  { x: 8, y: 13 },
  { x: 10, y: -9 },
  { x: -8, y: -11 },
];
/** The patches a view shows. */
const patchesIn = (pre: Pre, view: View) =>
  PATCHES[pre].filter(
    ([around, , only]) =>
      Math.cos(around * DEG + view.yaw) >= 0.25 &&
      (!only || (only === "front") === (view.yaw === 0)),
  );
/** The patches over its tears, sewn on with big stitches. */
export function paintPatches(ctx: Ctx, pre: Pre, view: View) {
  const c = canopyOf(pre, "own", "storm"),
    { pen, patch } = COLORS[pre];
  for (const [around, y] of patchesIn(pre, view)) {
    // As wide on a narrow canopy as on a broad one.
    const wide = 1 / reach(c, y, around * DEG),
      at = ({ x, y: up }: Pt, k = 1) =>
        view.at(onCloth(c, around * DEG + x * wide * k, y + up * k)),
      cloth = new Path2D();
    for (const corner of CORNERS) {
      const q = at(corner);
      cloth.lineTo(q.x, q.y);
    }
    cloth.closePath();
    line(ctx, cloth, pen, 4);
    ctx.fillStyle = patch;
    ctx.fill(cloth);
    CORNERS.forEach((from, i) => {
      const to = CORNERS[(i + 1) % 4];
      for (const t of [0.25, 0.75]) {
        const m = {
            x: from.x + (to.x - from.x) * t,
            y: from.y + (to.y - from.y) * t,
          },
          [p, q] = [at(m, 0.72), at(m, 1.3)],
          stitch = new Path2D();
        stitch.moveTo(p.x, p.y);
        stitch.lineTo(q.x, q.y);
        line(ctx, stitch, pen, 2.4);
      }
    });
  }
}

/** Two drawings of the light in its cloth: one fades into the other. */
export const VEINS = [0, 1];
/** A bolt this near a patch (degrees round, and over it) ends there. */
const MENDED = { around: 12, over: 15 };
/** Lightning down the panels, clear of its face, its patches and its torn hem. */
export function paintVeins(ctx: Ctx, pre: Pre, view: View, n: number) {
  const c = CANOPIES[pre].own,
    rand = seeded(17 + n * 31),
    { bolt } = COLORS[pre];
  for (let panel = 1; panel < RIBS; panel++) {
    const middle = (panel / RIBS) * Math.PI * 2 + (rand() - 0.5) * 0.24,
      path = new Path2D();
    let seen = 0;
    for (let i = 0; i <= 7; i++) {
      const y = c.crown - 12 - ((c.crown - c.hem - 50) * i) / 7,
        a = middle + (i % 2 ? 1 : -1) * (0.09 + rand() * 0.13),
        p = view.at(onCloth(c, a, y)),
        facing = view.turn(vec(Math.sin(a), 0, Math.cos(a))).z;
      if (facing < 0.12) continue;
      if (
        patchesIn(pre, view).some(
          ([around, at]) =>
            Math.cos((panel / RIBS) * Math.PI * 2 - around * DEG) >
              Math.cos(MENDED.around * DEG) && y < at + MENDED.over,
        )
      )
        break;
      if (seen++) path.lineTo(p.x, p.y);
      else path.moveTo(p.x, p.y);
    }
    if (seen < 2) continue;
    line(ctx, path, alpha(bolt, 0.3), 7);
    line(ctx, path, bolt, 2.2);
  }
}

/** How dark her inside is, from the hem up into the canopy. */
const INSIDE = { hem: "#b06a14", deep: "#5e2c0c" };
/** How far round it is drawn, each way of the middle, and how far in it lies. */
const FAR = { round: 82 * DEG, in: 0.95 };
/**
 * The far side of an open canopy, seen under the near hem: its edge hangs a
 * little higher, its wires where the near ones' gaps are.
 */
export function paintInside(ctx: Ctx, pre: Pre, hold: Hold, view: View) {
  const c = CANOPIES[pre][hold],
    { pen } = COLORS[pre],
    edge = Array.from({ length: 61 }, (_, i): Pt => {
      const a = (i / 30 - 1) * FAR.round,
        lift = c.scallop * (0.12 + 0.42 * (1 - between(a - view.yaw)));
      const p = view.at(onCloth(c, a - view.yaw, c.hem + 14));
      return { x: p.x * FAR.in, y: p.y + 14 - lift };
    }),
    path = new Path2D();
  for (const p of edge) path.lineTo(p.x, p.y);
  for (const p of [...edge].reverse()) path.lineTo(p.x * 0.96, p.y - 26);
  path.closePath();
  line(ctx, path, pen, 4);
  const [top, low] = [
      Math.min(...edge.map((p) => p.y)) - 14,
      Math.max(...edge.map((p) => p.y)),
    ],
    shade = ctx.createLinearGradient(0, top, 0, low);
  shade.addColorStop(0, INSIDE.deep);
  shade.addColorStop(1, INSIDE.hem);
  ctx.fillStyle = shade;
  ctx.fill(path);
}
