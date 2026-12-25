import { lerpColor, mix } from "../fx-timing";
import {
  drawsTriangles,
  flatRing,
  floorShade,
  line,
  nearness,
  passing,
  shape,
  spot,
  strip,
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
 * the fighter, open to the floor behind, each held up by its keystone, the
 * heart in the one in front. Lamplight goes round it: arch after arch fills
 * with warm light, and a heart shines in it.
 */
const BAYS = 10,
  BAY = TAU / BAYS;
/** The wall: how far in and out it stands, how high its arches spring and
 *  close, and its cornice. */
const WALL = {
  in: 54,
  out: 59.5,
  spring: 4,
  crown: 10.6,
  top: 12.4,
  cap: 14.4,
};
/** Half an opening, as an angle. */
const OPEN = 0.245;
/** The middle of the front arch lies nearest the camera. */
const bayAt = (i: number) => TAU / 4 + i * BAY;
const BAY_LIST = Array.from({ length: BAYS }, (_, i) => bayAt(i));
const isFront = (mid: number) => mid === bayAt(0);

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

/** Stone behind the pier at `a` and the wall over it, cut in level courses.
 *  A canvas leaves a hair of floor along every edge its pieces share; these
 *  edges lie across the wall's own, so stone shows there instead. */
function backing(g: G, s: AuraStage, a: number, out: boolean) {
  const r = out ? WALL.out : WALL.in,
    pier = BAY / 2 - OPEN,
    rise = WALL.crown - WALL.spring,
    side = (way: number) => [
      spot(s, a + way * pier, r, 0),
      ...line(
        (b) =>
          spot(
            s,
            a + way * (BAY / 2 - Math.cos(b) * OPEN),
            r,
            WALL.spring + Math.sin(b) * rise,
          ),
        0,
        Math.PI / 2,
        8,
      ),
      spot(s, a + (way * BAY) / 2, r, WALL.top),
    ];
  strip(g, side(-1), side(1), stone(a, out));
}

/** An opening's whole edge, from the floor round to the floor. */
const openingEdge = (
  s: AuraStage,
  mid: number,
  r: number,
  by: number,
  n: number,
): Pt[] => [
  spot(s, mid - OPEN - by / r, r, 0),
  ...archEdge(s, mid, r, by, n),
  spot(s, mid + OPEN + by / r, r, 0),
];
/** The piers of one arch, up to where it springs. */
function piers(g: G, s: AuraStage, mid: number, out: boolean) {
  const at = (a: number, h: number) => spot(s, a, out ? WALL.out : WALL.in, h);
  for (const [a, b] of [
    [mid - BAY / 2, mid - OPEN],
    [mid + OPEN, mid + BAY / 2],
  ])
    strip(
      g,
      [at(a, 0), at(b, 0)],
      [at(a, WALL.spring), at(b, WALL.spring)],
      stone(mid, out),
    );
}

/** One arch of the wall in a match, a few pixels wide: only what shows there,
 *  laid side by side. `out` when it is seen from outside. */
function plainBay(g: G, s: AuraStage, mid: number, out: boolean) {
  const r = out ? WALL.out : WALL.in,
    n = 4,
    at = (a: number, h: number) => spot(s, a, r, h),
    face = stone(mid, out);
  piers(g, s, mid, out);
  // The stone in the two corners over the arch, up to its platinum ring.
  const edge = archEdge(s, mid, r, 3, n);
  for (const way of [-1, 1]) {
    const side = mid + (way * BAY) / 2,
      [low, high, crown] = way < 0 ? edge : [...edge].reverse();
    strip(g, [at(side, WALL.spring), at(side, WALL.top)], [low, high], face);
    shape(g, [at(side, WALL.top), high, crown], face);
  }
  strip(
    g,
    archEdge(s, mid, r, 1, n),
    archEdge(s, mid, r, 3.6, n),
    trim(mid, out),
  );
  // A dark line round the opening: it stands out on a floor of its own tone.
  strip(
    g,
    openingEdge(s, mid, r, 0, n),
    openingEdge(s, mid, r, 1.3, n),
    INDIGO.ink,
  );
  const band = (h: number) =>
    line((a) => at(a, h), mid - BAY / 2, mid + BAY / 2, 2);
  strip(g, band(WALL.top - 0.9), band(WALL.cap), face);
}

/** One arch of the wall in the menus, cut stone by stone; `out` when it is
 *  seen from outside. */
function fineBay(g: G, s: AuraStage, mid: number, out: boolean) {
  const r = out ? WALL.out : WALL.in,
    back = out ? WALL.in : WALL.out,
    n = 16,
    at = (a: number, h: number) => spot(s, a, r, h),
    [from, to] = [mid - BAY / 2, mid + BAY / 2],
    face = stone(mid, out);
  // Through the opening: how thick the wall is, on the side turned here.
  const [near, far] = [r, back].map((to) => openingEdge(s, mid, to, 0, n)),
    half = near.length / 2,
    // The side whose stone faces the middle of the picture.
    [a, b] = Math.cos(mid) * (out ? 1 : -1) > 0 ? [half, 2 * half] : [0, half];
  if (Math.abs(Math.cos(mid)) > 0.01)
    strip(g, near.slice(a, b), far.slice(a, b), INDIGO.deep);
  piers(g, s, mid, out);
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
  // Its edge, and the joints between its stones.
  strip(g, edge, archEdge(s, mid, r, 0.5, n), INDIGO.ink);
  const [inner, outer] = [0.4, 2.4].map((by) => archEdge(s, mid, r, by, 40));
  for (const joint of [5, 11, 28, 34])
    strip(
      g,
      inner.slice(joint, joint + 2),
      outer.slice(joint, joint + 2),
      INDIGO.shade,
    );
  // The band over it, laid a little over the wall: no floor shows between.
  const band = (h: number) => line((a) => at(a, h), from, to, n);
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
  // A match shows the front one's heart: the others' are specks there.
  if (k > 1 || !drawsTriangles(g))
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
/** The step it all stands on, that you see through the arches. */
const step = still((g, s) => {
  floorShade(s, WALL.out + 3, 0.3);
  for (const near of [false, true]) {
    const ring = halfRing(g, s, near);
    ring(WALL.in - 2.4, WALL.out + 4, 0, INDIGO.ink);
    // Pale, so the arches over it are open to the eye: paler in a match, where
    // they are a few pixels wide, on a floor that may be as dark as the stone.
    const match = drawsTriangles(g);
    ring(
      WALL.in - 1.2,
      WALL.out + 2.8,
      0.8,
      match ? PLATINUM.base : PLATINUM.shade,
    );
    if (!match) ring(WALL.out + 1.2, WALL.out + 2.8, 0.8, PLATINUM.base);
  }
});
/** Half of the wall, behind the fighter or in front. */
const halfWall = (near: boolean) =>
  still((g, s) => {
    const bays = BAY_LIST.filter((a) => Math.sin(a) > 0 === near).sort(
        (a, b) => nearness(a) - nearness(b),
      ),
      ring = halfRing(g, s, near),
      bay = drawsTriangles(g) ? plainBay : fineBay;
    if (!drawsTriangles(g))
      for (const mid of bays)
        for (const way of [-1, 1]) backing(g, s, mid + (way * BAY) / 2, near);
    for (const mid of bays) bay(g, s, mid, near);
    ring(WALL.in - 1, WALL.out + 1, WALL.cap, INDIGO.ink);
    ring(WALL.in, WALL.out, WALL.cap, PLATINUM.lit);
    if (!drawsTriangles(g))
      ring(WALL.in + 2.1, WALL.out - 2.1, WALL.cap, INDIGO.shade);
    // Specks in a match. The two at the sides stand in front of both halves.
    if (!drawsTriangles(g))
      for (let i = near ? 0 : 1; i <= BAYS / 2 - (near ? 0 : 1); i++)
        pearl(g, s, i * BAY + (near ? 0 : Math.PI));
    for (const mid of bays)
      keystone(g, s, mid, near, isFront(mid) ? 1.2 : 0.85);
  });
const behind = halfWall(false),
  before = halfWall(true);

/** How many go round, spread evenly. */
const LIGHTS = 2;
/** How much of its light reaches an arch: gone this part of a turn away. */
const REACH = 0.13;

/** The lamplight in the arch at `mid`, `k` of its full strength: laid over the
 *  floor you see through it, so it only ever warms what is there. */
function lamplight(s: AuraStage, mid: number, k: number) {
  if (k < 0.01) return;
  const near = nearness(mid) > 0,
    g = near ? s.front : s.back,
    r = near ? WALL.out : WALL.in,
    foot = (a: number) => spot(s, a, r, -0.4),
    // It reaches a little under the stone round it.
    under = 0.4;
  shape(
    g,
    [
      foot(mid - OPEN - under / r),
      ...archEdge(s, mid, r, under, drawsTriangles(g) ? 4 : 16),
      foot(mid + OPEN + under / r),
    ],
    lerpColor(LAMP.deep, LAMP.base, k),
    Math.min(1, k * 1.15),
  );
  // A heart grows in the light, and is gone with it.
  const glows = Math.min(1, Math.max(0, (k - 0.25) / 0.4));
  if (glows < 0.05) return;
  const wide = Math.max(0.3, Math.abs(Math.sin(mid))),
    // The front arch's is smaller, clear of its large keystone.
    [high, size] = isFront(mid) ? [3, 0.72] : [4.3, 1],
    at = spot(s, mid, r, high);
  if (s.lavish) heart(g, at, 4.3 * size * glows, LAMP.ink, wide);
  heart(g, at, 3.3 * size * glows, LAMP.core, wide);
}

export function drawFounder(s: AuraStage) {
  const lights = Array.from(
    { length: LIGHTS },
    (_, i) => turnAt(s) + 2.07 + (i / LIGHTS) * TAU,
  );
  step(s.back, s);
  // The wall goes over the light in its arches.
  for (const near of [false, true]) {
    for (const mid of BAY_LIST)
      if (nearness(mid) > 0 === near)
        lamplight(
          s,
          mid,
          Math.max(...lights.map((a) => passing((a - mid) / TAU, REACH))),
        );
    if (near) before(s.front, s);
    else behind(s.back, s);
  }
}
