/**
 * Void Howler's form, `void-mane` (docs/pets/mythic.md): shards of void
 * crystal burst from its quills; crescent horns of its own grow from its
 * crown (not Dragonling's, a Legendary's); its moon, the one it howls at,
 * floats clear over its head as its ornament (pet-rig.ts, "moon": it rocks
 * and bobs). The moon hangs in the sky: on its right from the front, on its
 * left from behind.
 */
import type { PetView } from "../pet-art";
import { dark, light } from "../pet-colour";
import { f, star4, type FormPaint, type FormPieces, type Pt } from "./kit";

/** Where its shards grow by view: the quills' middle, their radius, and each shard's angle (degrees, 0 right, -90 up) and length. */
const SHARDS: Record<PetView, { c: Pt; r: number; at: [number, number][] }> = {
  front: {
    c: [50, 47],
    r: 21,
    at: [
      [-172, 10],
      [-150, 12],
      [-30, 12],
      [-8, 10],
      [160, 8],
      [20, 8],
    ],
  },
  front3q: {
    c: [55, 46],
    r: 20,
    at: [
      [-150, 9],
      [-40, 12],
      [-15, 12],
      [10, 10],
      [35, 8],
    ],
  },
  side: {
    c: [62, 46],
    r: 19,
    at: [
      [-75, 10],
      [-45, 12],
      [-15, 12],
      [12, 11],
      [38, 9],
    ],
  },
  back3q: {
    c: [50, 47],
    r: 21,
    at: [
      [-165, 10],
      [-130, 12],
      [-55, 12],
      [-20, 11],
      [8, 9],
    ],
  },
  back: {
    c: [50, 48],
    r: 22,
    at: [
      [-170, 10],
      [-140, 12],
      [-40, 12],
      [-10, 10],
      [165, 8],
      [15, 8],
    ],
  },
};

/** A crystal shard from (x, y) toward `deg`, `len` long. */
function shard(p: FormPaint, x: number, y: number, deg: number, len: number) {
  const { c, line } = p;
  const a = (deg * Math.PI) / 180;
  const dx = Math.cos(a),
    dy = Math.sin(a);
  const nx = -dy,
    ny = dx;
  const w = len * 0.24;
  const pt = (along: number, across: number): string =>
    `${f(x + dx * along + nx * across)} ${f(y + dy * along + ny * across)}`;
  const body = `M${pt(0, -w)} L ${pt(len * 0.72, -w)} L ${pt(len, 0)} L ${pt(len * 0.72, w)} L ${pt(0, w)} Z`;
  const facet = `M${pt(0, 0)} L ${pt(len * 0.72, 0)} L ${pt(len, 0)} L ${pt(len * 0.72, w)} L ${pt(0, w)} Z`;
  return (
    `<path d="${body}" fill="${c.body2 ?? c.accent}" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="${facet}" fill="${light(c.accent, 0.25)}" opacity=".85"/>` +
    `<path d="M${pt(len * 0.1, -w * 0.55)} L ${pt(len * 0.7, -w * 0.55)}" stroke="${c.trim}" stroke-width=".8" stroke-linecap="round" opacity=".9"/>`
  );
}

/** A crescent horn from its crown at (x, y), curving up and out (`dir`), `s` its size. */
function horn(p: FormPaint, x: number, y: number, dir: 1 | -1, s = 1) {
  const { c, line, id } = p;
  const tip: Pt = [x + dir * 10 * s, y - 19 * s];
  const d =
    `M${f(x - dir * 2.6 * s)} ${y} ` +
    `C ${f(x - dir * 2.4 * s)} ${f(y - 10 * s)} ${f(x + dir * 2 * s)} ${f(y - 17 * s)} ${f(tip[0])} ${f(tip[1])} ` +
    `C ${f(x + dir * 5.6 * s)} ${f(y - 12 * s)} ${f(x + dir * 4.4 * s)} ${f(y - 5 * s)} ${f(x + dir * 4 * s)} ${y} Z`;
  return (
    `<defs><linearGradient id="${id(`horn${dir}`)}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${light(c.body2 ?? c.accent, 0.15)}"/><stop offset=".55" stop-color="${light(c.accent, 0.3)}"/><stop offset="1" stop-color="${c.trim}"/></linearGradient></defs>` +
    `<path d="${d}" fill="url(#${id(`horn${dir}`)})" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`
  );
}

/** Its moon in the sky over it, by view (from behind, on the other side). */
export const VOID_MOON: Record<PetView, Pt> = {
  front: [79, 9],
  front3q: [80, 9],
  side: [82, 9],
  back3q: [21, 9],
  back: [21, 9],
};

/**
 * Its moon: a crescent lit from its outer rim, shaded toward its inner
 * edge, with three craters in its thick part, a lit rim and two stars
 * beside it (owner, 15 Dec: drawn rich, not simple). The crescent is the
 * circle of radius 8 round (cx + 2, cy) less one of radius 11 (its light
 * runs on that rim: mythic-fx.ts "moonlight").
 */
function moon(p: FormPaint, [cx, cy]: Pt) {
  const { c, id } = p;
  const m = c.trim;
  const crescent = `M${cx + 2} ${cy - 8} A 8 8 0 1 0 ${cx + 2} ${cy + 8} A 11 11 0 0 1 ${cx + 2} ${cy - 8} Z`;
  const crater = (x: number, y: number, r: number) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${dark(m, 0.22)}" opacity=".55"/>` +
    `<path d="M${f(x - r * 0.8)} ${f(y + r * 0.4)} A ${r} ${r} 0 0 0 ${f(x + r * 0.7)} ${f(y + r * 0.6)}" fill="none" stroke="${light(m, 0.55)}" stroke-width=".45" opacity=".8"/>`;
  return (
    `<defs><radialGradient id="${id("moonGlow")}"><stop offset="0" stop-color="${m}" stop-opacity=".55"/><stop offset="1" stop-color="${m}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${id("moonFace")}" gradientUnits="userSpaceOnUse" cx="${cx - 4}" cy="${cy - 3}" r="11"><stop offset="0" stop-color="${light(m, 0.45)}"/><stop offset=".6" stop-color="${light(m, 0.15)}"/><stop offset="1" stop-color="${dark(m, 0.15)}"/></radialGradient></defs>` +
    `<circle cx="${cx}" cy="${cy}" r="12" fill="url(#${id("moonGlow")})"/>` +
    `<path d="${crescent}" fill="url(#${id("moonFace")})" stroke="${dark(m, 0.45)}" stroke-width="1.4" stroke-linejoin="round"/>` +
    crater(cx - 3.6, cy - 2.4, 1.3) +
    crater(cx - 2.6, cy + 3.6, 0.95) +
    crater(cx - 5.4, cy + 1.2, 0.6) +
    // Its lit outer rim.
    `<path d="M${f(cx - 1.2)} ${f(cy - 7)} A 7.4 7.4 0 0 0 ${f(cx - 1.6)} ${f(cy + 6.6)}" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".6" transform="translate(-1.5 0)"/>` +
    star4(cx + 9, cy - 5, 1.8, "#fff") +
    star4(cx + 7, cy + 8, 1.2, light(m, 0.5)) +
    `<circle cx="${cx + 11.5}" cy="${cy + 2}" r=".5" fill="#fff" opacity=".8"/>`
  );
}

/** Its horns' roots on its crown by view, and which show (far: behind its head). */
const HORNS: Record<
  PetView,
  { near: [number, 1 | -1][]; far: [number, 1 | -1][]; y: number }
> = {
  front: {
    near: [
      [41, -1],
      [59, 1],
    ],
    far: [],
    y: 33,
  },
  front3q: { near: [[57, 1]], far: [[43, -1]], y: 33 },
  side: { near: [[55, 1]], far: [[48, 1]], y: 33.5 },
  back3q: {
    near: [
      [44, -1],
      [60, 1],
    ],
    far: [],
    y: 33,
  },
  back: {
    near: [
      [41, -1],
      [59, 1],
    ],
    far: [],
    y: 33,
  },
};

export function voidMane(p: FormPaint, view: PetView): FormPieces {
  const { c: mid, r, at } = SHARDS[view];
  const shards = at
    .map(([deg, len]) => {
      const a = (deg * Math.PI) / 180;
      return shard(
        p,
        mid[0] + Math.cos(a) * r,
        mid[1] + Math.sin(a) * r,
        deg,
        len,
      );
    })
    .join("");
  const hn = HORNS[view];
  const near = hn.near.map(([x, dir]) => horn(p, x, hn.y, dir)).join("");
  const far = hn.far.map(([x, dir]) => horn(p, x, hn.y, dir, 0.85)).join("");
  return {
    quills: { over: shards },
    ...(far ? { accBack: { under: far } } : {}),
    // From behind its horns go under its quills, with its head (only their
    // tips rising past them); from the front, over its head.
    ...(view === "back" || view === "back3q"
      ? { head: { over: near } }
      : { accFront: { over: near } }),
    accTop: { over: moon(p, VOID_MOON[view]) },
  };
}
