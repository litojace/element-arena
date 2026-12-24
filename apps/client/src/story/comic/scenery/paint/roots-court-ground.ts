/** The root court's ground: earth, what is left of its paving, moss, crumbs. */
import { ROOTS } from "./roots-palette";
import { lit } from "./roots-light";
import { bedded } from "./roots-hall";
import { cushion, moss } from "./roots-burrow";
import { type Point } from "./roots-wood";
import {
  COURT,
  WORLD,
  OFF,
  TOP,
  light,
  FLAT,
  near1,
  solid,
  outside,
  away,
} from "./roots-court-place";
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  mix,
  rng,
  trace,
  type Ctx,
} from "./brush";

/** Trodden earth, worn in rings about the light, dark away from it. */
export function earth(c: Ctx) {
  c.beginPath();
  c.rect(0, WORLD.y + OFF.y, WORLD.w, WORLD.h);
  // (A texel a px: a fight's camera comes this close.)
  grain(c, { x: 0, y: WORLD.y + OFF.y, w: WORLD.w, h: WORLD.h }, 1, (x, y) => {
    const out = away(x, y),
      far = out || 1;
    // Along a ring by its direction: no seam runs out from the middle.
    const east = (x - light.x) / far,
      south = (y - light.y) / FLAT / far;
    const worn = fbm(out / 62 + east * 2.6 + 9, south * 2.6 + 9, 223, 3) - 0.5;
    const ring = worn * clamp01(out / 260);
    const clods = fbm(x / 26, y / 19, 229, 4) - 0.5;
    const grit = fbm(x / 5.5, y / 4, 233, 3) - 0.5;
    const patch = fbm(x / 250, y / 170, 231, 3) - 0.5;
    const trodden = clamp01(1 - out / 620) * 0.2;
    const k = ring * 0.6 + clods * 0.5 + patch * 0.6 + grit * 0.5 + trodden;
    return solid(
      lit(ROOTS.earth, ROOTS.earthLit, ROOTS.earthDeep, near1(k), x, y),
    );
  });
}

/**
 * What is left of a paved floor: rings of big sand slabs about the middle,
 * sunk in the earth, which lies over most of them. The middle stays bare.
 */
/** How far its slabs have taken the earth's colour: darker than any warning on them. */
const SUNK = 0.72;
const PAVING = { from: 300, to: 760, courses: 4 };
/** How much earth lies over the paving at a point, 0 to 1. */
const buried = (x: number, y: number) => {
  const out = away(x, y);
  const patch = fbm(x / 210, y / 150, 241, 4);
  const thins =
    clamp01((PAVING.from + 70 - out) / 90) +
    clamp01((out - PAVING.to + 130) / 160);
  return clamp01((patch - 0.5 + thins * 0.5) * 7 + 0.35);
};
export function paving(c: Ctx) {
  const deep = (PAVING.to - PAVING.from) / PAVING.courses;
  for (let row = 0; row < PAVING.courses; row++) {
    const r0 = PAVING.from + row * deep + 3,
      r1 = PAVING.from + (row + 1) * deep - 3;
    const many = Math.round((Math.PI * 2 * r1) / 150);
    for (let i = 0; i < many; i++) {
      const own = row * 97 + i;
      const turn = (n: number) => ((n + (row % 2) * 0.5) / many) * Math.PI * 2;
      const gap = 3 / r1;
      const at = (a: number, r: number): Point => [
        light.x + Math.cos(a) * r,
        light.y + Math.sin(a) * r * FLAT,
      ];
      const a = turn(i) + gap,
        b = turn(i + 1) - gap;
      // A corner has gone here and there.
      const chip = 0.03 + hash01(own, 7) * 0.14;
      const steps = [0, 0.25, 0.5, 0.75, 1];
      const pts: Point[] = [
        ...steps.map((t) => at(a + (b - a) * (chip + t * (1 - chip)), r0)),
        ...[...steps].reverse().map((t) => at(a + (b - a) * t, r1)),
        at(a, r0 + (r1 - r0) * chip * 2),
      ];
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const x0 = Math.min(...xs),
        y0 = Math.min(...ys);
      slab(
        c,
        pts,
        {
          x: x0,
          y: y0,
          w: Math.max(...xs) - x0,
          h: Math.max(...ys) - y0,
        },
        own,
      );
    }
  }
}
/** One slab, seen only where the earth has worn off it. */
function slab(
  c: Ctx,
  pts: readonly Point[],
  box: { x: number; y: number; w: number; h: number },
  seed: number,
) {
  const own = hash01(seed, 11) * 0.5 - 0.25;
  const shows = (x: number, y: number) => 1 - buried(x, y);
  // Its lip: dark on the light's far side, where it stands out of the earth.
  c.save();
  c.translate(0, 3);
  trace(c, pts);
  grain(c, { ...box, y: box.y - 2, h: box.h + 6 }, 2, (x, y) => [
    ...ROOTS.earthDeep,
    shows(x, y) ** 3 * 190,
  ]);
  c.restore();
  trace(c, pts);
  grain(c, box, 1.5, (x, y) => {
    const pits = fbm(x / 13, y / 10, 251 + (seed % 7), 4) - 0.5;
    const stain = fbm(x / 80, y / 60, 257, 3) - 0.5;
    const col = lit(
      mix(ROOTS.sand, ROOTS.earth, SUNK),
      mix(ROOTS.sand, ROOTS.earth, SUNK - 0.2),
      mix(ROOTS.sandDeep, ROOTS.earthDeep, 0.35),
      near1(own + pits * 0.8 + stain * 0.9),
      x,
      y,
    );
    return [...col, shows(x, y) * 255];
  });
}

/** Moss where nobody treads: along the court's edge, thick in its corners. */
export function mossPatches(c: Ctx) {
  const r = rng(271);
  const tufts: Tuft[] = [];
  for (let i = 0; i < 110000; i++) {
    const x = 200 + r() * (WORLD.w - 400),
      y = TOP - 60 + r() * (COURT.h + 480);
    const corner = clamp01((away(x, y) - 760) / 420);
    if (fbm(x / 150, y / 100, 277, 3) + corner * 0.2 < 0.79) continue;
    // Nobody's footing: the middle, where they fight, is trodden bare.
    if (away(x, y) < 640) continue;
    tufts.push({ x, y, s: 4 + r() * 6, k: r() });
  }
  mossOf(c, tufts);
}
/** One cushion of moss: how big, and how lit (`k`, 0 to 1). */
export interface Tuft {
  x: number;
  y: number;
  s: number;
  k: number;
}
/** Cushions grown together: one dark edge round them all, each with its light. */
export function mossOf(c: Ctx, tufts: Tuft[]) {
  tufts.sort((p, q) => p.y - q.y);
  c.fillStyle = css([52, 44, 30], 0.6);
  for (const t of tufts) cushion(c, t.x, t.y, t.s + 1.4);
  for (const t of tufts) {
    const k = (t.k - 0.5) * 1.2 - 0.15;
    c.fillStyle = css(moss(k, t.x, t.y));
    cushion(c, t.x, t.y, t.s);
    c.fillStyle = css(moss(k + 0.5, t.x, t.y), 0.7);
    cushion(c, t.x - t.s * 0.1, t.y - t.s * 0.24, t.s * 0.55);
  }
}

/** Pebbles, crumbs and a few lumps of amber lying about. */
export function crumbs(c: Ctx) {
  const r = rng(281);
  for (let i = 0; i < 620; i++) {
    const x = r() * WORLD.w,
      y = WORLD.y + OFF.y + r() * WORLD.h;
    const on = outside(x, y) === 0;
    const s = on ? 1.3 + r() ** 2 * 4 : 2 + r() ** 5 * 16;
    bedded(c, x, y, s, 300 + i, !on && i % 9 === 0);
  }
}
