import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  curveAt,
  cutStar,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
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
    lift: mix(0.6, -0.04, k / (SIDE - 1)),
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

/** Half as wide as it is `k` of the way along: a slim stem, a broad end. */
const breadth = (k: number) =>
  (0.2 + 0.8 * smoothstep(0.42, 0.78, k)) *
  Math.sqrt(Math.max(0, 1 - Math.max(0, (k - 0.78) / 0.22) ** 2)) *
  Math.min(1, 0.3 + k * 5);

/**
 * One feather, its line's points put on the screen by `at`: `long` and half
 * `wide`, its stem burnt away as far as `from`.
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
  const n = plain ? 11 : 17,
    cut = Array.from({ length: n + 1 }, (_, i) => {
      const k = mix(from, 1, i / n),
        p = curveAt(LINE, k),
        q = curveAt(LINE, k + 0.02),
        b = curveAt(LINE, k - 0.02),
        l = Math.hypot(q.x - b.x, q.y - b.y) || 1,
        // Its barbs: every other point stands out, swept to the tip.
        barb = i % 2 && k > 0.1 && k < 0.95 ? 1.28 : 0.92;
      return {
        k,
        p,
        nx: (q.y - b.y) / l,
        ny: -(q.x - b.x) / l,
        w: (breadth(k) * barb * wide) / long,
      };
    }),
    edge = (w: number, start = 0, end = 1) =>
      cut
        .filter((c) => c.k >= start && c.k <= end)
        .map((c) =>
          at({
            x: (c.p.x + c.nx * c.w * w) * long,
            y: (c.p.y + c.ny * c.w * w) * long,
          }),
        ),
    strip = (up: number, down: number, start = 0, end = 1) => [
      ...edge(up, start, end),
      ...edge(down, start, end).reverse(),
    ];
  solidShape(g, strip(1, -1), FIRE.base, INK, 1.7 * u, a);
  if (from < 0.34)
    g.fillStyle(FIRE.root, a).fillPoints(strip(1, -1, 0, 0.4), true);
  // The side turned to the light, above its quill.
  g.fillStyle(FIRE.lit, a).fillPoints(strip(0.92, 0.1, 0.3), true);
  g.lineStyle(1.5 * u, FIRE.gold, a).strokePoints(edge(0, 0, 0.72));
  // The eye, a small flame of its own, breathing.
  const glow = 0.94 + 0.06 * Math.sin(t * 6 + long),
    drop = (r: number) =>
      Array.from({ length: plain ? 9 : 13 }, (_, i) => {
        const b = (i / (plain ? 9 : 13)) * TAU,
          point = 1 + 0.55 * Math.max(0, Math.cos(b)) ** 4;
        return at({
          x: EYE_AT.x * long + Math.cos(b) * r * point * glow,
          y: EYE_AT.y * long + Math.sin(b) * r * 0.74 - Math.cos(b) * r * 0.2,
        });
      });
  for (const [r, tone] of [
    [0.86, FIRE.eye],
    [0.62, FIRE.gold],
    [0.32, FIRE.core],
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
      { long: p.long, wide: 13 * (1 - 0.75 * burn), from: p.from },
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
