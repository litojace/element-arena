import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  curveAt,
  cutStar,
  fewer,
  type G,
  type Pt,
  softPool,
  solidShape,
  type Stage,
  stageAt,
  TAU,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Feather Fall (Lumiwick's feat): a train of long burning feathers snaps
 * out from behind the winner, low and wide, each ending in an eye of light.
 * They come loose one by one, rock down through the air and lie glowing on
 * the floor until they burn out.
 *
 * Seconds: open at 0.5, loose from 0.95, the last one down at 2.3, burnt
 * out by 3.
 */
const LENGTH = 3;

const INK = 0x47120f;
const FIRE = {
  root: 0xa82a1c,
  base: 0xe8551f,
  lit: 0xff9a35,
  eye: 0xb5231d,
  gold: 0xffd45e,
  core: 0xfffbe0,
};

/** One feather's own line, a unit long: straight, then its end curls up. */
const LINE: Pt[] = [
  { x: 0, y: 0 },
  { x: 0.3, y: 0.02 },
  { x: 0.62, y: 0.02 },
  { x: 0.86, y: -0.05 },
  { x: 1, y: -0.17 },
];
/** Where its eye sits along it. */
const EYE = 0.79;
const EYE_AT = curveAt(LINE, EYE);

interface Plume {
  way: 1 | -1;
  /** How far over the floor it points while the train is open, in radians. */
  lift: number;
  long: number;
  /** When it comes loose, and where it comes to lie, at what slant. */
  loose: number;
  land: Pt;
  slant: number;
  seed: number;
}
const SIDE = 6;
/** Every other one falls at the other side first: the highest stay longest. */
const PLUMES: Plume[] = Array.from({ length: SIDE * 2 }, (_, i) => {
  const way = i % 2 ? 1 : -1,
    k = Math.floor(i / 2),
    seed = i + 1;
  return {
    way,
    lift: mix(0.66, 0, k / (SIDE - 1)),
    long: [90, 102, 112, 118, 115, 104][k],
    loose: 0.95 + (SIDE - 1 - k) * 0.075 + (way > 0 ? 0.04 : 0),
    land: {
      x: way * [58, 90, 48, 76, 96, 64][k],
      y: [-21, -15, -9, -4, 2, 6][k],
    },
    slant: (hash(seed * 3) - 0.5) * 0.5,
    seed,
  };
});
const FALL = 0.95;

/** The bare quill at its foot, before the vane. */
const QUILL = 0.2;
/** Half as wide as its vane is `k` of the way along: slim, none at the quill. */
const vane = (k: number) => Math.sin(Math.PI * span(k, QUILL, 1) ** 1.35);

/** Where the vane has split, as worn feathers do: each side its own places. */
const SPLITS = [
  [0.42, 0.63, 0.86],
  [0.5, 0.74],
];
/** How deep the edge dips at `k`: a narrow slit, its lower lip the longer. */
const split = (side: number, k: number) =>
  1 -
  0.5 *
    Math.max(
      0,
      ...SPLITS[side].filter((c) => k < c).map((c) => 1 - (c - k) / 0.035),
    );

/**
 * The feather's measurements all along it, taken once: every feather has the
 * same line, and a frame reads it at some three thousand places. Where the
 * line is, which way is up from it, and how wide the vane is on each side.
 */
const STEPS = 400;
const SHAPE = Array.from({ length: STEPS + 1 }, (_, i) => {
  const k = i / STEPS,
    p = curveAt(LINE, k),
    a = curveAt(LINE, Math.max(0, k - 0.02)),
    b = curveAt(LINE, Math.min(1, k + 0.02)),
    l = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    x: p.x,
    y: p.y,
    upX: (b.y - a.y) / l,
    upY: (a.x - b.x) / l,
    vane: vane(k),
    worn: [split(0, k), split(1, k)],
  };
});

/** Its colours from the quill's foot to the tip: ember, flame, gold. */
const ALONG: [from: number, shade: number, lit: number][] = [
  [0, FIRE.root, FIRE.base],
  [0.44, 0xd4401d, 0xf97a28],
  [0.62, 0xee6a22, FIRE.lit],
  [0.8, FIRE.lit, 0xffc04a],
];

/**
 * One feather, its line's points put on the screen by `at`: `long` and half
 * `wide`, its quill burnt away as far as `from`.
 */
function plume(
  g: G,
  at: (p: Pt) => Pt,
  { long, wide, from }: { long: number; wide: number; from: number },
  u: number,
  a: number,
  t: number,
  plain: boolean,
) {
  const n = plain ? 14 : 30,
    /** A point `off` the quill (−1 to 1 is edge to edge), `k` along it. */
    across = (k: number, off: number) => {
      const p = SHAPE[Math.round(Math.min(1, k) * STEPS)],
        // The vane starts further up once the fire has eaten its foot.
        left = from > 0 ? smoothstep(from + 0.03, from + 0.27, k) : 1,
        w =
          off *
          (0.13 + 0.87 * p.vane * left) *
          wide *
          (plain ? 1 : p.worn[off > 0 ? 0 : 1]);
      return at({ x: p.x * long + p.upX * w, y: p.y * long + p.upY * w });
    },
    edge = (off: number, start: number, end: number) => {
      const m = Math.max(3, Math.ceil(n * (end - start)));
      return fewer(
        Array.from({ length: m + 1 }, (_, i) =>
          across(mix(start, end, i / m), off),
        ),
        0.1 * u,
      );
    },
    strip = (up: number, down: number, start: number, end: number) => [
      ...edge(up, start, end),
      ...edge(down, start, end).reverse(),
    ];
  solidShape(g, strip(1, -1, from, 1), FIRE.root, INK, 1.25 * u, a);
  // The half above the quill catches the light, the half below is in shade.
  ALONG.forEach(([start, shade, lit], i) => {
    const s0 = Math.max(from, start),
      s1 = ALONG[i + 1]?.[0] ?? 0.985;
    if (s0 >= s1) return;
    g.fillStyle(shade, a).fillPoints(strip(0.94, -0.94, s0, s1), true);
    g.fillStyle(lit, a).fillPoints(strip(0.9, 0.06, s0, s1), true);
  });
  if (!plain) {
    // Its barbs, swept from the quill toward the tip.
    g.lineStyle(0.7 * u, FIRE.eye, 0.5 * a);
    for (let k = Math.max(from, QUILL) + 0.08; k < 0.9; k += 0.055)
      for (const off of [0.86, -0.86])
        g.strokePoints([across(k, 0), across(k + 0.055, off)]);
  }
  g.lineStyle(1.4 * u, FIRE.gold, a).strokePoints(edge(0, from, 0.9));
  // The eye near its tip, a small flame of its own, breathing.
  const glow = 0.94 + 0.06 * Math.sin(t * 6 + long),
    m = plain ? 10 : 12,
    drop = (r: number) =>
      Array.from({ length: m }, (_, i) => {
        const b = (i / m) * TAU,
          point = 1 + 0.9 * Math.max(0, Math.cos(b)) ** 3;
        return at({
          x: EYE_AT.x * long + Math.cos(b) * r * point * glow,
          y: EYE_AT.y * long + Math.sin(b) * r * 0.62 - Math.cos(b) * r * 0.32,
        });
      });
  for (const [r, tone] of [
    [0.68, FIRE.eye],
    [0.52, FIRE.gold],
    [0.3, FIRE.core],
  ])
    g.fillStyle(tone, a).fillPoints(drop(wide * r), true);
}

/** Open with a small jerk past its place and back. */
const snap = (k: number) => easeOut(k) + 0.06 * Math.sin(k * TAU) * k;

/** Where a feather is at `t`: its middle, its slant, how flat it lies. */
function pose(o: Plume, t: number) {
  const open = snap(span(t, 0.05 + 0.012 * o.seed, 0.42 + 0.012 * o.seed)),
    lift = mix(-1.15, o.lift, open) + 0.02 * Math.sin(t * 9 + o.seed),
    long = o.long * mix(0.4, 1, Math.min(1, open)),
    mid = EYE_AT.x * long,
    held: Pt = {
      x: o.way * (6 + Math.cos(lift) * mid),
      y: -30 - Math.sin(lift) * mid,
    },
    k = span(t, o.loose, o.loose + FALL),
    air = Math.min(1, k * 5) * (1 - k),
    rock = Math.sin(k * TAU * 1.25 + o.seed);
  return {
    long,
    mid,
    middle: {
      x:
        mix(held.x, o.land.x + o.way * o.long * 0.1, easeOut(k)) +
        15 * air * rock,
      y: mix(held.y, o.land.y, k ** 1.25) - 13 * Math.sin(Math.PI * k) ** 2,
    },
    lift: mix(lift, o.slant, smoothstep(0, 0.8, k)) + 0.5 * air * rock,
    down: smoothstep(0.82, 1, k),
    // The fire eats its stem once it is loose.
    from: 0.46 * smoothstep(0, 0.75, k),
  };
}

function train(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  for (const o of PLUMES) {
    const p = pose(o, t),
      burn = smoothstep(2.35 + 0.03 * o.seed, LENGTH - 0.05, t),
      a = Math.min(1, t * 9) * (1 - burn ** 2),
      squash = mix(1, flat * 1.25, p.down),
      c = Math.cos(p.lift),
      n = Math.sin(p.lift);
    if (a <= 0) continue;
    const at = (q: Pt) => {
      const x = q.x - p.mid,
        y = q.y;
      return s.at({
        x: p.middle.x + o.way * (x * c + y * n),
        y: p.middle.y + (y * c - x * n) * squash,
      });
    };
    if (p.down > 0)
      softPool(
        g,
        s,
        { x: p.middle.x, y: p.middle.y + 1, w: 62, flat },
        mixColour(FIRE.lit, FIRE.root, burn),
        0.55 * p.down * a,
        plain ? 3 : 6,
      );
    plume(
      g,
      at,
      { long: p.long, wide: 9.5 * (1 - 0.75 * burn), from: p.from },
      s.u,
      a,
      t,
      plain,
    );
  }
}

/** Sparks shaken off as the train snaps open, floating up. */
function sparks(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 6 : 12;
  for (let i = 0; i < n; i++) {
    const way = i % 2 ? 1 : -1,
      at = 0.3 + 0.05 * i,
      k = span(t, at, at + 0.9 + 0.4 * hash(i));
    if (k <= 0 || k >= 1) continue;
    const p = s.at({
      x: way * (mix(44, 118, hash(i + 5)) + 6 * Math.sin(k * 7 + i)),
      y: -mix(24, 62, hash(i + 9)) - 34 * easeOut(k),
    });
    cutStar(
      g,
      p.x,
      p.y,
      mix(3.4, 5.4, hash(i + 2)) * s.u,
      { ink: INK, lit: FIRE.core, shade: FIRE.gold },
      Math.min(1, k * 6, (1 - k) * 3),
      t * 2 + i,
    );
  }
}

export const FEATHER_FALL: DrawnVictory = {
  length: LENGTH,
  still: 0.62,
  reach: { w: 286, h: 156, feet: 0.53 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc);
    softPool(
      under,
      s,
      { x: 0, y: 2, w: 236, flat },
      FIRE.lit,
      0.42 * smoothstep(0.1, 0.4, t) * (1 - smoothstep(2.2, 2.95, t)),
      plain ? 5 : 11,
    );
    train(under, s, t, flat, plain);
    sparks(under, s, t, plain);
  },
};
