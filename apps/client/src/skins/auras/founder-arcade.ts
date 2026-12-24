import { lerpColor, mix } from "../fx-timing";
import {
  drawsTriangles,
  flatRing,
  floorShade,
  layerAt,
  line,
  nearness,
  passing,
  shape,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { heart, INDIGO, LAMP, PLATINUM } from "./founder-heart";
import { bead } from "./round";
import { still } from "./still-part";

/**
 * Keystone arcade (Founder): a small ring of cut-stone arches stands round
 * the fighter, each held up by its keystone, the heart in the one in front.
 * Two little
 * hearts of light go round inside it, and each arch glows as one passes.
 */
const BAYS = 10,
  BAY = TAU / BAYS;
/** The wall: how far in and out it stands, how high its arches spring and
 *  close, and its cornice. */
const WALL = {
  in: 53,
  out: 59.5,
  spring: 4,
  crown: 10.6,
  top: 12.4,
  cap: 14.4,
};
/** Half an opening, as an angle. */
const OPEN = 0.23;
/** The middle of the front arch lies nearest the camera. */
const bayAt = (i: number) => TAU / 4 + i * BAY;
const BAY_LIST = Array.from({ length: BAYS }, (_, i) => bayAt(i));

/** How much a wall that faces outward at `a` is in the light, 0 to 1. */
const lightOn = (a: number) =>
  0.5 + 0.5 * (-0.62 * Math.cos(a) + 0.42 * Math.sin(a) + 0.2);
const stone = (a: number, out: boolean) =>
  lerpColor(INDIGO.deep, INDIGO.base, lightOn(out ? a : a + Math.PI));
const trim = (a: number, out: boolean) =>
  lerpColor(PLATINUM.shade, PLATINUM.lit, lightOn(out ? a : a + Math.PI));

/** An arch's edge from pier to pier, grown by `by`. */
const archEdge = (
  s: AuraStage,
  mid: number,
  r: number,
  by: number,
  n: number,
): Pt[] =>
  line(
    (b) =>
      spot(
        s,
        mid - Math.cos(b) * (OPEN + by / r),
        r,
        WALL.spring + Math.sin(b) * (WALL.crown - WALL.spring + by),
      ),
    0,
    Math.PI,
    n,
  );

/** One arch of the wall, its face at `r`; `out` when that is its outside. */
function bay(g: G, s: AuraStage, mid: number, out: boolean) {
  const r = out ? WALL.out : WALL.in,
    back = out ? WALL.in : WALL.out,
    fine = !drawsTriangles(g),
    n = fine ? 16 : 5,
    at = (a: number, h: number) => spot(s, a, r, h),
    [from, to] = [mid - BAY / 2, mid + BAY / 2],
    face = stone(mid, out);
  // The jambs, the arch's thickness, as much of it as is turned here.
  if (fine)
    for (const side of [-1, 1]) {
      const a = mid + side * OPEN;
      if (side * Math.cos(a) * (out ? 1 : -1) >= 0) continue;
      strip(
        g,
        [at(a, 0), at(a, WALL.spring + 1)],
        [spot(s, a, back, 0), spot(s, a, back, WALL.spring + 1)],
        INDIGO.ink,
      );
    }
  // The piers, up to where the arch springs.
  for (const [a, b] of [
    [from, mid - OPEN],
    [mid + OPEN, to],
  ])
    strip(
      g,
      [at(a, 0), at(b, 0)],
      [at(a, WALL.spring), at(b, WALL.spring)],
      face,
    );
  // The wall over the arch: from the arch's edge out to the bay's.
  const edge = archEdge(s, mid, r, 0, n),
    over = edge.map((_, i) => {
      const k = i / n;
      return at(mix(from, to, k), WALL.top);
    });
  shape(g, [at(from, WALL.spring), edge[0], over[0]], face);
  shape(g, [edge[n], at(to, WALL.spring), over[n]], face);
  strip(g, edge, over, face);
  // The arch's own ring of cut stones, in platinum.
  strip(g, edge, archEdge(s, mid, r, 2.4, n), trim(mid, out));
  // A hair's width in a match: its edge, and the joints between its stones.
  if (fine) {
    // The band each side of it springs from.
    for (const [a, b] of [
      [from, mid - OPEN + 0.012],
      [mid + OPEN - 0.012, to],
    ])
      strip(
        g,
        [at(a, WALL.spring - 1.2), at(b, WALL.spring - 1.2)],
        [at(a, WALL.spring + 0.3), at(b, WALL.spring + 0.3)],
        trim(mid, out),
      );
    strip(g, edge, archEdge(s, mid, r, 0.5, n), INDIGO.ink);
    const [inner, outer] = [0.4, 2.4].map((by) => archEdge(s, mid, r, by, 40));
    for (const joint of [5, 11, 28, 34])
      strip(
        g,
        inner.slice(joint, joint + 2),
        outer.slice(joint, joint + 2),
        INDIGO.shade,
      );
  }
  // The band over it, laid a little over the wall: no floor shows between.
  const band = (h: number) => line((a) => at(a, h), from, to, fine ? n : 2);
  strip(g, band(WALL.top - 0.9), band(WALL.cap), trim(mid, out));
}

/** An arch's keystone, wide at the top, standing out of the wall. */
function keystone(g: G, s: AuraStage, mid: number, out: boolean, k: number) {
  const r = out ? WALL.out + 1 : WALL.in - 1,
    stands = Math.abs(Math.sin(mid)),
    p = spot(s, mid, r, WALL.top + (out ? 1.3 : 1)),
    wide = mix(0.35, 1, stands) * k,
    cut = (grow: number) =>
      [
        [-4.3 - grow, -4.6 - grow],
        [4.3 + grow, -4.6 - grow],
        [2.9 + grow * 0.8, 4.8 + grow],
        [-2.9 - grow * 0.8, 4.8 + grow],
      ].map(([x, y]) => ({ x: p.x + x * wide, y: p.y + y * k }));
  shape(g, cut(1), INDIGO.ink);
  shape(g, cut(0), trim(mid, out));
  // Behind the fighter its heart is a speck in a match.
  if (out || !drawsTriangles(g))
    heart(g, { x: p.x, y: p.y - 0.6 * k }, 2.5 * k, INDIGO.base, wide / k);
}

/** A pearl set on the wall over a pier. */
function pearl(g: G, s: AuraStage, a: number) {
  const p = spot(s, a, (WALL.in + WALL.out) / 2, WALL.cap + 1.3);
  bead(g, p, 3.2, INDIGO.ink, { few: 6 });
  bead(g, p, 2.3, PLATINUM.base, { few: 6 });
  bead(g, { x: p.x - 0.5, y: p.y - 0.7 }, 1.3, PLATINUM.gleam, { few: 4 });
}

/** Half of the way round, behind the fighter or in front, in as many steps as
 *  a match or a menu needs. */
const halfRing =
  (g: G, s: AuraStage, near: boolean) =>
  (r0: number, r1: number, h: number, color: number) =>
    flatRing(g, s, [r0, r1], h, color, {
      from: near ? 0 : Math.PI,
      to: near ? Math.PI : TAU,
      n: drawsTriangles(g) ? 10 : 40,
    });
/** The step it all stands on, in the shade under the arches. */
const step = still((g, s) => {
  floorShade(s, WALL.out + 3, 0.3);
  for (const near of [false, true]) {
    const ring = halfRing(g, s, near);
    ring(WALL.in - 3, WALL.out + 4, 0, INDIGO.ink);
    // A match has no room for its own color.
    if (!drawsTriangles(g))
      ring(WALL.in - 1.8, WALL.out + 2.8, 0.8, INDIGO.deep);
    ring(WALL.out + 1.2, WALL.out + 2.8, 0.8, PLATINUM.base);
  }
});
/** Half of the wall, behind the fighter or in front. */
const halfWall = (near: boolean) =>
  still((g, s) => {
    const bays = BAY_LIST.filter((a) => Math.sin(a) > 0 === near).sort(
        (a, b) => nearness(a) - nearness(b),
      ),
      ring = halfRing(g, s, near);
    for (const mid of bays) bay(g, s, mid, near);
    ring(WALL.in - 1, WALL.out + 1, WALL.cap, INDIGO.ink);
    ring(WALL.in, WALL.out, WALL.cap, PLATINUM.lit);
    if (!drawsTriangles(g))
      ring(WALL.in + 2.1, WALL.out - 2.1, WALL.cap, INDIGO.shade);
    // The two at the sides stand in front of both halves.
    for (let i = 0; i <= BAYS / 2; i++) {
      const a = i * BAY + (near ? 0 : Math.PI),
        atSide = i === 0 || i === BAYS / 2;
      if (near || !atSide) pearl(g, s, a);
    }
    for (const mid of bays)
      keystone(g, s, mid, near, Math.abs(mid - TAU / 4) < 0.01 ? 1.2 : 0.85);
  });
const behind = halfWall(false),
  before = halfWall(true);

/** The middle of the wall, where the lights go. */
const MIDDLE = 56;
/** An arch with no light in it. */
const NIGHT = 0x1d2359;
/** How many go round, spread evenly. */
const LIGHTS = 2;
/** How much of its light reaches an arch: gone this part of a turn away. */
const REACH = 0.13;

/** What fills an arch as its light grows: night, dusk, then lamplight. */
const DUSK = [NIGHT, 0x6b4a7c, LAMP.deep, LAMP.base];
function dusk(k: number) {
  const at = Math.min(k, 0.999) * (DUSK.length - 1),
    i = Math.floor(at);
  return lerpColor(DUSK[i], DUSK[i + 1], at - i);
}
/** The dark of an arch at `mid`, and the warmth in it as a light passes, `k`
 *  of its full strength. */
function niche(s: AuraStage, mid: number, k: number) {
  const near = nearness(mid) > 0,
    g = near ? s.front : s.back,
    r = near ? WALL.out : WALL.in,
    n = drawsTriangles(g) ? 5 : 16,
    foot = (a: number) => spot(s, a, r, -0.4),
    filled = (by: number) => [
      foot(mid - OPEN - by / r),
      ...archEdge(s, mid, r, by, n),
      foot(mid + OPEN + by / r),
    ];
  shape(g, filled(0.4), dusk(k));
  // It is brightest in its middle: a hair's width in a match.
  if (!drawsTriangles(g) && k > 0.4)
    shape(g, filled(-2.6), LAMP.core, 0.55 * ((k - 0.4) / 0.6));
}
/** A little heart of light at angle `a`. */
function light(s: AuraStage, a: number) {
  const p = spot(s, a, MIDDLE, 5.2 + 0.4 * swing(s, 1800)),
    g = layerAt(s, a);
  heart(g, p, 4.6, LAMP.ink);
  heart(g, p, 3.5, LAMP.core);
}

export function drawFounderArcade(s: AuraStage) {
  const lights = Array.from(
    { length: LIGHTS },
    (_, i) => turnAt(s) + 2.07 + (i / LIGHTS) * TAU,
  );
  step(s.back, s);
  // All of it shines out through the arches: the wall goes over it.
  for (const near of [false, true]) {
    for (const mid of BAY_LIST)
      if (nearness(mid) > 0 === near)
        niche(
          s,
          mid,
          Math.max(...lights.map((a) => passing((a - mid) / TAU, REACH))),
        );
    for (const a of lights) if (nearness(a) > 0 === near) light(s, a);
    if (near) before(s.front, s);
    else behind(s.back, s);
  }
}
