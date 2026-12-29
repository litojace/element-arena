import { smoothstep } from "../../animation/fade-curves";
import { lerpColor } from "../fx-timing";
import {
  drawsTriangles,
  flatRing,
  floorShade,
  line,
  nearness,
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
import { bead, corners } from "./round";
import { still, stillThing } from "./still-part";

/**
 * Rooftop (Epic, the Spire's 40th floor): you stand on the flagstones on top
 * of a round tower, inside its battlements. A round little bird naps on one of
 * them, a violet pennant flies from another, and small clouds drift past below
 * the wall: it is a long way up.
 */
const STONE = {
  ink: 0x43294a,
  shade: 0xa5859a,
  base: 0xecd6bd,
  lit: 0xfff6e2,
  joint: 0xc4a69c,
};
const FLAG = { ink: 0x2c1a58, shade: 0x6b46b8, base: 0xa98bf0, gold: 0xffd65b };
const POLE = { ink: 0x4a2710, base: 0xd9983a };
const BIRD = {
  ink: 0x1f3a63,
  shade: 0x3f86c9,
  base: 0x6fbaf0,
  lit: 0xb5e2ff,
  belly: 0xfff3dc,
  beak: 0xffb23e,
  cheek: 0xff9fb0,
};
const CLOUD = { ink: 0x9aa6d4, base: 0xe9edff, lit: 0xffffff };

/** The wall: how far in and out it stands, its foot outside, its walk, and the
 *  tops of its merlons. */
const WALL = { in: 50, out: 57.5, foot: -5, walk: 5, top: 12.5 };
const MERLONS = 8,
  /** Half a merlon, as an angle. */
  HALF = 0.21;
/** A gap, not a merlon, lies nearest the camera: the feet show through it. */
const merlonAt = (i: number) => TAU / 4 + ((i + 0.5) / MERLONS) * TAU;
const MERLON_LIST = Array.from({ length: MERLONS }, (_, i) => merlonAt(i)).sort(
  (p, q) => nearness(p) - nearness(q),
);
/** The merlon the bird sleeps on, to the front right, and the
 *  pennant's across from it: behind, it would stand out past a snout. */
const NEST = merlonAt(MERLONS - 2),
  STAFF = merlonAt(1);

/** How much a wall that faces outward at `a` is in the light, 0 to 1. */
const lightOn = (a: number) =>
  0.5 + 0.5 * (-0.62 * Math.cos(a) + 0.42 * Math.sin(a) + 0.2);
const stone = (a: number, out: boolean) =>
  lerpColor(STONE.shade, STONE.base, lightOn(out ? a : a + Math.PI));

/** An upright face `r` out, from `a0` to `a1` and `h0` to `h1`. */
function face(
  g: G,
  s: AuraStage,
  [a0, a1]: readonly [number, number],
  r: number,
  [h0, h1]: readonly [number, number],
  color: number,
  n: number,
) {
  strip(
    g,
    line((a) => spot(s, a, r, h0), a0, a1, n),
    line((a) => spot(s, a, r, h1), a0, a1, n),
    color,
  );
}

/** The outline round some points, one way round. */
function around(pts: Pt[]): Pt[] {
  const sorted = [...pts].sort((p, q) => p.x - q.x || p.y - q.y),
    half = (of: Pt[]) => {
      const kept: Pt[] = [];
      for (const p of of) {
        while (kept.length > 1) {
          const [a, b] = kept.slice(-2);
          if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) > 0.01)
            break;
          kept.pop();
        }
        kept.push(p);
      }
      return kept.slice(0, -1);
    };
  return [...half(sorted), ...half(sorted.reverse())];
}
/** The ink round a block, a rim alone: what it would hide isn't painted. */
function rim(g: G, pts: Pt[], wide: number) {
  const edge = around(pts),
    n = edge.length,
    /** Each corner moved out along the middle of its two sides. */
    out = edge.map((p, i) => {
      const side = (a: Pt, b: Pt) => {
          const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          return { x: (b.y - a.y) / long, y: -(b.x - a.x) / long };
        },
        u = side(edge[(i + n - 1) % n], p),
        v = side(p, edge[(i + 1) % n]),
        k = wide / Math.max(0.5, 1 + u.x * v.x + u.y * v.y);
      return { x: p.x + (u.x + v.x) * k, y: p.y + (u.y + v.y) * k };
    });
  strip(g, [...out, out[0]], [...edge, edge[0]], STONE.ink);
}

/** One merlon: the face you see of it, the end turned to you, its top. */
function merlon(g: G, s: AuraStage, a: number) {
  const out = nearness(a) > 0.01,
    r = out ? WALL.out : WALL.in,
    low = WALL.walk - 0.4,
    /** The end that faces the camera. */
    end = a + (Math.cos(a) > 0 ? HALF : -HALF),
    n = drawsTriangles(g) ? 1 : 4,
    side = [
      spot(s, end, WALL.in, low),
      spot(s, end, WALL.out, low),
      spot(s, end, WALL.out, WALL.top),
      spot(s, end, WALL.in, WALL.top),
    ],
    seen = [-HALF, HALF].flatMap((by) => [
      spot(s, a + by, r, low),
      spot(s, a + by, WALL.in, WALL.top),
      spot(s, a + by, WALL.out, WALL.top),
    ]);
  rim(g, [...side, ...seen], 1.2);
  shape(g, side, lerpColor(STONE.shade, STONE.base, 0.35));
  face(g, s, [a - HALF, a + HALF], r, [low, WALL.top], stone(a, out), n);
  flatRing(g, s, [WALL.in, WALL.out], WALL.top, STONE.lit, {
    from: a - HALF,
    to: a + HALF,
    n,
  });
}

/** The flagstones: a ring of them round one in the middle. */
const floor = still((g, s) => {
  // Dark enough in a match to be the wall's outline at its foot too.
  floorShade(s, WALL.out + 3, drawsTriangles(g) ? 0.75 : 0.42);
  const n = corners(g, 16),
    disc = (r: number, color: number) =>
      shape(
        g,
        Array.from({ length: n }, (_, i) => spot(s, (i / n) * TAU, r)),
        color,
      );
  disc(WALL.in + 1, STONE.base);
  // The joints between them.
  const joints = corners(g, 6);
  flatRing(g, s, [31, 32.4], 0, STONE.joint, { n: corners(g, 9) });
  for (let i = 0; i < joints; i++) {
    const a = ((i + 0.5) / joints) * TAU,
      thin = 0.011;
    shape(
      g,
      [
        spot(s, a - thin * 1.6, 32),
        spot(s, a - thin, WALL.in),
        spot(s, a + thin, WALL.in),
        spot(s, a + thin * 1.6, 32),
      ],
      STONE.joint,
    );
  }
});

/** Half of the wall, behind the fighter or in front, with its merlons. */
const halfWall = (near: boolean) =>
  still((g, s) => {
    const [from, to] = near ? [0, Math.PI] : [Math.PI, TAU],
      r = near ? WALL.out : WALL.in,
      low = near ? WALL.foot : 0,
      n = drawsTriangles(g) ? 7 : 36,
      piece = (to - from) / n;
    if (near && !drawsTriangles(g))
      face(g, s, [from, to], r + 1.2, [low - 1.6, low + 0.2], STONE.ink, n);
    // Its stone, turned from the light to the shade.
    for (let i = 0; i < n; i++) {
      const a = from + i * piece;
      face(
        g,
        s,
        [a, a + piece],
        r,
        [low, WALL.walk],
        stone(a + piece / 2, near),
        1,
      );
    }
    // The joint between its courses: a hair in a match.
    if (!drawsTriangles(g))
      face(
        g,
        s,
        [from, to],
        r,
        near ? [-0.6, 0.6] : [1.6, 2.6],
        STONE.joint,
        n,
      );
    // Its walk, and the ink along it, only in the gaps: a merlon hides the rest.
    const half = MERLON_LIST.filter((a) => nearness(a) > 0.01 === near),
      gaps = drawsTriangles(g) ? 1 : 5;
    for (const a of half) {
      const [b0, b1] = [a + HALF - 0.02, a + TAU / MERLONS - HALF + 0.02],
        ring = (r0: number, r1: number, color: number) =>
          flatRing(g, s, [r0, r1], WALL.walk, color, {
            from: b0,
            to: b1,
            n: gaps,
          });
      ring(WALL.in, WALL.out, near ? STONE.lit : STONE.base);
      // Hairs in a match, and only on the edge over a wall's face.
      if (near || !drawsTriangles(g)) ring(WALL.out, WALL.out + 1, STONE.ink);
      if (!near || !drawsTriangles(g)) ring(WALL.in - 1, WALL.in, STONE.ink);
    }
    for (const a of half) merlon(g, s, a);
  });
const behind = halfWall(false),
  before = halfWall(true);

/** The pennant: its staff stands in a merlon, its cloth runs on the wind. */
function pennant(s: AuraStage) {
  const g = s.front,
    foot = spot(s, STAFF, (WALL.in + WALL.out) / 2, WALL.top),
    high = 27,
    at = (x: number, up: number): Pt => ({ x: foot.x + x, y: foot.y - up }),
    post = (w: number, from: number, to: number, color: number) =>
      shape(g, [at(-w, from), at(-w, to), at(w, to), at(w, from)], color);
  post(1.9, -1, high + 1, POLE.ink);
  post(0.9, 0, high, POLE.base);
  const STEPS = 4,
    long = 15,
    edge = (k: number, grow: number) =>
      Array.from({ length: STEPS + 1 }, (_, i) => {
        const t = i / STEPS,
          wave = swing(s, 2600, -t * 0.7) * 2.2 * t,
          half = 5.6 * (1 - t) + grow;
        return at(
          -0.8 - (long + (grow ? 1.6 : 0)) * t,
          high - 6 + wave + half * k,
        );
      });
  strip(g, edge(1, 1.3), edge(-1, 1.3), FLAG.ink);
  strip(g, edge(1, 0), edge(0, 0), FLAG.base);
  strip(g, edge(0, 0), edge(-1, 0), FLAG.shade);
  strip(g, edge(0.3, 0), edge(-0.3, 0), FLAG.gold);
  bead(g, at(0, high + 1.6), 2.9, POLE.ink);
  bead(g, at(0, high + 1.6), 1.9, FLAG.gold);
}

/** The bird, a ball of feathers with its beak on its chest. It breathes. */
const sleeper = stillThing((g, { x, y }) => {
  const at = (dx: number, up: number): Pt => ({ x: x + dx, y: y - up }),
    tail = (grow: number, color: number) =>
      shape(
        g,
        [
          at(5, 7 + grow),
          at(12.4 + grow, 8.4 + grow),
          at(12.8 + grow, 5.4 - grow),
          at(5, 2.6 - grow),
        ],
        color,
      );
  tail(1.2, BIRD.ink);
  bead(g, at(0, 6.6), 9.1, BIRD.ink, { few: 9, high: 7.9 });
  bead(g, at(-4, 10), 6.7, BIRD.ink, { few: 8, high: 6.1 });
  // A tuft on its head.
  shape(g, [at(-5.6, 14.6), at(-2.6, 20), at(-1, 14.6)], BIRD.ink);
  tail(0, BIRD.shade);
  bead(g, at(0, 6.6), 7.9, BIRD.base, { few: 9, high: 6.7 });
  bead(g, at(-4, 10), 5.5, BIRD.base, { few: 8, high: 4.9 });
  shape(g, [at(-4.6, 14.2), at(-2.7, 18), at(-2, 14.2)], BIRD.lit);
  bead(g, at(-2.6, 3.8), 5, BIRD.belly, { few: 6, high: 3.4 });
  // Its wing, folded.
  bead(g, at(4, 7), 4.6, BIRD.shade, { few: 6, high: 3.5 });
  bead(g, at(3.4, 8), 3.4, BIRD.lit, { few: 5, high: 1.7 });
  // A shut eye, a cheek, a beak.
  for (const dx of [-6.4, -1.9])
    for (const side of [-1, 1])
      shape(g, [at(dx + side * 1.6, 10.6), at(dx, 9), at(dx, 10)], BIRD.ink);
  bead(g, at(-7.6, 7.8), 1.2, BIRD.cheek);
  bead(g, at(-0.8, 7.8), 1.2, BIRD.cheek);
  shape(g, [at(-5.8, 8.6), at(-2.8, 8.6), at(-4.3, 6)], BIRD.beak);
});
/** The bubble at its beak: it swells and goes down again as it breathes. */
function snooze(g: G, p: Pt, k: number) {
  if (k <= 0.02) return;
  const at = { x: p.x - 9.6 - 1.6 * k, y: p.y - 7 - 2.4 * k };
  g.fillStyle(BIRD.ink, 0.75).fillEllipse(at.x, at.y, 9 * k, 9 * k, 12);
  g.fillStyle(0xd8f3ff, 0.95).fillEllipse(at.x, at.y, 7 * k, 7 * k, 12);
  bead(g, { x: at.x - 1.1 * k, y: at.y - 1.2 * k }, 1.1 * k, 0xffffff);
}

/** A little cloud, below the wall. */
const PUFFS = [
  [-6.4, 0, 4.6],
  [6.4, 0.3, 4.2],
  [0, -2.2, 6.2],
] as const;
function cloud(g: G, p: Pt, k: number) {
  if (k <= 0.03) return;
  for (const [grow, color] of [
    [1.1, CLOUD.ink],
    [0, CLOUD.base],
  ])
    for (const [dx, dy, r] of PUFFS)
      bead(g, { x: p.x + dx * k, y: p.y + dy * k }, (r + grow) * k, color, {
        few: 6,
        high: (r * 0.78 + grow) * k,
      });
  bead(g, { x: p.x - 1.4 * k, y: p.y - 4 * k }, 3.4 * k, CLOUD.lit, {
    high: 1.9 * k,
  });
}
const CLOUDS = 4;

export function drawRooftop(s: AuraStage) {
  floor(s.back, s);
  behind(s.back, s);
  before(s.front, s);
  pennant(s);
  const nest = spot(s, NEST, (WALL.in + WALL.out) / 2, WALL.top - 0.2),
    breath = swing(s, 3600);
  sleeper(s.front, s, { x: nest.x, y: nest.y + 0.35 * breath });
  if (s.lavish) snooze(s.front, nest, 0.62 + 0.38 * breath);
  // They come from nothing at one side and are gone at the other: behind, the
  // tower hides them.
  for (let i = 0; i < CLOUDS; i++) {
    const a = turnAt(s) + 0.5 + (i / CLOUDS) * TAU;
    cloud(
      s.front,
      spot(s, a, 56, -5),
      0.8 * smoothstep(0.12, 0.6, nearness(a)),
    );
  }
}
