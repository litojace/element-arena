import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, mix, span } from "../fx-timing";
import { drawCloudBank, type CloudBank } from "../signature/cloud-bank";
import { faded } from "../signature/pens";
import {
  curveAt,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { bodyGlow, catchFlare, lightAt, type PearlLight } from "./dragon-glow";
import { dragonHead } from "./dragon-head";
import { arrived, dragonLegs } from "./dragon-legs";

/**
 * Hua Yun's victory: a silk dance dragon chases its pearl round the winner,
 * up at one side, over their head in two humps and down the other, and turns
 * to face it. Then
 * it catches it: the pearl drops into its jaws, and its light runs down the
 * whole dragon, from the throat to the tail, each fin standing up in gold as
 * it passes (dragon-glow.ts).
 *
 * Seconds: the head runs over by 0.85, turns to the pearl by 0.95 and is in
 * its place by 1.2, its tail following all the while; it catches the pearl at
 * 1.5, the light is at its tail by 2.1. Then it looks ahead again and flies
 * on, head first, into a small gold cloud, its tail in by 2.62.
 */
const LENGTH = 2.8;
/** How long the chase takes. */
const CHASE = 1.2;
/** When the pearl leaves its place for the jaws, and when it is in them. */
const CAUGHT = [1.3, 1.5] as const;
/** How long its light takes from the throat to the tail. */
const RUNS = 0.6;
const GOLD = { ink: 0x6a3606, base: 0xffc23a, lit: 0xffe89a, shade: 0xe28a1c };
const RED = { ink: 0x4a0b16, base: 0xe02f3f, shade: 0xa51729 };
/** A fin the light has been through. */
const FLAME = 0xff7a26;
const PEARL = { ink: 0x8a5a86, base: 0xfff3f6, shade: 0xe9c3dd };

/** The way it takes, tail end first: up at one side, over in two humps as a
 *  dance dragon on its poles, the higher one over the winner's head under the
 *  bar, and down the other side. Its body runs through them, so the humps
 *  travel along it as it goes. */
const WAY: Pt[] = [
  { x: -112, y: -34 },
  { x: -118, y: -56 },
  { x: -100, y: -77 },
  { x: -76, y: -70 },
  { x: -54, y: -50 },
  { x: -30, y: -62 },
  { x: 0, y: -80 },
  { x: 30, y: -66 },
  { x: 52, y: -53 },
  { x: 78, y: -70 },
  { x: 104, y: -62 },
  { x: 88, y: -39 },
  // Where it flies on to, once it has its pearl.
  { x: 87, y: -33 },
  { x: 99, y: -34 },
  { x: 113, y: -36 },
];
/** How much of its way it has flown where it faces its pearl. */
const PERCH = 11 / 14;
/** When it leaves, and when all of it is in the cloud, at its way's end. */
const FLIES = [2.12, 2.62] as const;
const CLOUD: CloudBank = {
  puffs: [
    [-17, 5, 15],
    [15, 6, 15],
    [-9, -10, 16],
    [10, -9, 16],
    [0, 0, 18],
  ],
  ink: 0xc98a2c,
  base: 0xffd873,
  lit: 0xfff3c4,
};
/** `dance`: how much stronger than at rest its ripple runs. */
const line = (from: number, to: number, t: number, dance: number) =>
  Array.from({ length: 38 }, (_, i) => {
    const along = from + ((to - from) * i) / 37,
      p = curveAt(WAY, along),
      k = along / PERCH;
    return {
      x: p.x + 2.2 * Math.cos(t * 5 - k * 12),
      y:
        p.y +
        2.6 * Math.sin(t * 5 - k * 12) +
        // Not at the head, which keeps under the winner's bar.
        3 * dance * Math.sin(k * 15 - t * 11) * smoothstep(1, 0.75, k),
    };
  });

/**
 * Its fins, red silk along the back, under the body. Where the pearl's light
 * has been, tongues of gold fire stand on both sides of it, and stay.
 */
function fins(
  g: G,
  s: Stage,
  at: Pt[],
  wide: (k: number) => number,
  t: number,
  light: PearlLight,
  plain: boolean,
) {
  const n = plain ? 15 : 26;
  for (let i = 1; i < n; i++) {
    if (arrived(s, at, i / n)) continue;
    const k = i / n,
      up = light.raised(k),
      p = curveAt(at, k),
      q = curveAt(at, Math.min(1, k + 0.03)),
      l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      tx = (q.x - p.x) / l,
      ty = (q.y - p.y) / l,
      w = wide(k) * 0.7,
      grown = Math.min(1, k * 4),
      /** `along` toward the head and `out` off one side, in effect units. */
      on = (side: number, along: number, out: number): Pt => ({
        x: p.x + tx * along * s.u + side * ty * (w + out * s.u),
        y: p.y + ty * along * s.u - side * tx * (w + out * s.u),
      });
    if (up < 1)
      solidShape(
        g,
        [on(1, 5, 0), on(1, -5, 9 * grown), on(1, -5, 0)],
        RED.base,
        RED.ink,
        1.1 * s.u,
      );
    // Fire at every other one: a broad foot, and a tip that streams back.
    if (up <= 0.02 || i % 2) continue;
    const lick = Math.sin(t * 9 + i * 1.7);
    // Along the belly it is shorter: it stays off the floor.
    for (const [side, far] of [
      [1, 17 + 2 * lick],
      [-1, 11 - 2 * lick],
    ]) {
      const high = far * up * grown,
        tongue = (size: number) =>
          limb(
            [
              on(side, 2, -2),
              on(side, 1, high * 0.42 * size),
              on(side, -5 - 1.5 * lick, high * 0.76 * size),
              on(side, -13 - 2 * lick, high * size),
            ],
            (f) => 6.4 * size * Math.min(1, 1.5 * (1 - f)) * up * s.u + 0.1,
            plain ? 6 : 9,
          );
      solidShape(g, tongue(1), FLAME, RED.ink, 1.1 * s.u);
      if (!plain) g.fillStyle(GOLD.lit).fillPoints(tongue(0.6), true);
    }
  }
}

function body(
  g: G,
  s: Stage,
  path: Pt[],
  t: number,
  light: PearlLight,
  plain: boolean,
) {
  const at = path.map(s.at),
    /** The light bulges it a little where it is. */
    wide = (k: number) =>
      (12 * Math.min(1, 0.25 + k * 3.4) + 2.6 * light.glow(k)) * s.u,
    n = plain ? 28 : 44;
  dragonLegs(g, s, at, wide, t);
  fins(g, s, at, wide, t, light, plain);
  // The tail's plume.
  const tail = at[0],
    next = at[2],
    a = Math.atan2(tail.y - next.y, tail.x - next.x);
  for (const d of [-0.6, 0, 0.6])
    solidShape(
      g,
      limb(
        [
          tail,
          {
            x: tail.x + Math.cos(a + d) * 12 * s.u,
            y: tail.y + Math.sin(a + d) * 12 * s.u,
          },
          {
            x: tail.x + Math.cos(a + d * 1.3) * 23 * s.u,
            y: tail.y + Math.sin(a + d * 1.3) * 23 * s.u,
          },
        ],
        (k) => 6.4 * (1 - k) * s.u + 0.3,
        5,
      ),
      RED.base,
      RED.ink,
      1.1 * s.u,
    );
  const tube = (out: number, shift = 0) =>
    limb(at, (k) => wide(k) * out, n).map((p) => ({
      x: p.x,
      y: p.y + shift * s.u,
    }));
  solidShape(g, tube(1), GOLD.base, GOLD.ink, 1.8 * s.u);
  // Belly and back: a red hem under, light along the top.
  const half = (side: 0 | 1, a: number, b: number) => {
    const o = limb(at, (k) => wide(k) * a, n),
      i = limb(at, (k) => wide(k) * b, n),
      m = n + 1;
    return side
      ? [...o.slice(m), ...i.slice(m).reverse()]
      : [...o.slice(0, m), ...i.slice(0, m).reverse()];
  };
  g.fillStyle(GOLD.shade).fillPoints(half(1, 1, 0.45), true);
  g.fillStyle(GOLD.lit).fillPoints(half(0, 0.86, 0.5), true);
  g.fillStyle(RED.base).fillPoints(half(1, 1, 0.74), true);
  bodyGlow(g, s, at, wide, light.glow, plain);
  if (plain) return;
  // Scales: rows of small arcs across it.
  for (let i = 2; i < 34; i++) {
    const k = i / 34,
      p = curveAt(at, k),
      q = curveAt(at, k + 0.02),
      a = Math.atan2(q.y - p.y, q.x - p.x),
      w = wide(k);
    const arc = Array.from({ length: 6 }, (_, j) => {
      const b = -1.15 + (2.0 * j) / 5;
      return {
        x:
          p.x +
          Math.cos(a) * Math.cos(b) * 3 * s.u -
          Math.sin(a) * Math.sin(b) * w * 0.8,
        y:
          p.y +
          Math.sin(a) * Math.cos(b) * 3 * s.u +
          Math.cos(a) * Math.sin(b) * w * 0.8,
      };
    });
    g.lineStyle(1.1 * s.u, GOLD.ink, 0.55).strokePoints(arc);
  }
}

function pearl(g: G, s: Stage, p: Pt, t: number, plain: boolean) {
  const q = s.at(p),
    r = 9.5 * s.u;
  for (let i = 0; i < (plain ? 3 : 5); i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.62,
      long = (15 + 3 * Math.sin(t * 11 + i * 2)) * s.u;
    solidShape(
      g,
      limb(
        [
          q,
          {
            x: q.x + Math.cos(a) * long * 0.6 + 2 * s.u,
            y: q.y + Math.sin(a) * long * 0.6,
          },
          { x: q.x + Math.cos(a) * long, y: q.y + Math.sin(a) * long },
        ],
        (k) => 5 * (1 - k) * s.u + 0.2,
        5,
      ),
      RED.base,
      RED.ink,
      1 * s.u,
    );
  }
  disc(g.fillStyle(PEARL.ink), q.x, q.y, r + 1.6 * s.u);
  disc(g.fillStyle(PEARL.shade), q.x, q.y, r);
  disc(g.fillStyle(PEARL.base), q.x - 1.2 * s.u, q.y - 1.4 * s.u, r * 0.78);
  disc(g.fillStyle(0xffffff), q.x - 2.6 * s.u, q.y - 3 * s.u, r * 0.3);
}

/** The pearl's way: ahead of the dragon, then over the top, where it waits. */
const FLIGHT: Pt[] = [
  { x: -96, y: -84 },
  { x: -20, y: -87 },
  { x: 92, y: -84 },
  { x: 116, y: -52 },
  { x: 78, y: -26 },
  { x: 42, y: -51 },
];
/** When the head turns back to face the pearl. */
const TURNS = [0.76, 0.94] as const;

/** How wide its jaws are: panting, open for the pearl, then shut on it. */
function gapeAt(t: number) {
  const opens = smoothstep(CAUGHT[0] - 0.2, CAUGHT[1] - 0.06, t),
    shuts = smoothstep(CAUGHT[1], CAUGHT[1] + 0.1, t),
    pants = 0.35 + 0.35 * Math.sin(t * 5);
  return mix(mix(pants, 1.05, opens), 0.12, shuts);
}
/** Where its mouth is once it has turned, off the end of its neck. */
const MOUTH: Pt = { x: -31, y: -1 };

/** The dragon's head at the end of its body, looking where it goes, then,
 *  once it is down, back at its pearl. */
function headOf(g: G, s: Stage, path: Pt[], t: number, plain: boolean) {
  const tip = path[path.length - 1],
    neck = path[path.length - 3],
    heading = Math.atan2(tip.y - neck.y, tip.x - neck.x),
    // Back at its pearl, then ahead again as it leaves.
    turned =
      smoothstep(...TURNS, t) *
      (1 - smoothstep(FLIES[0] - 0.12, FLIES[0] + 0.02, t)),
    side = mix(-1, 1, turned);
  dragonHead(
    g,
    s,
    tip,
    mix(
      // Held up, however steep it goes: never beak down at the floor.
      Math.max(-0.55, Math.min(0.5, -0.6 * heading)),
      0.12,
      turned,
    ),
    // Its horns pass under the winner's bar; past it, it comes nearer. It
    // gets smaller again as it flies off.
    mix(1, 1.18, turned) *
      mix(1, 0.72, smoothstep(FLIES[0], FLIES[0] + 0.2, t)),
    {
      gape: gapeAt(t),
      t,
      // Seen nearly from the front as it turns, never edge on.
      way: Math.sign(side || 1) * Math.max(0.45, Math.abs(side)),
      plain,
    },
  );
}

export const SILK_DRAGON: DrawnVictory = {
  length: LENGTH,
  still: 1.95,
  reach: { w: 306, h: 160, feet: 0.7 },
  draw(under, x, y, sc, t, flat = 0.42, plain = false) {
    const s = stageAt(x, y, sc),
      a = smoothstep(0, 0.12, t) * (1 - smoothstep(2.35, 2.7, t)),
      g = faded(under, smoothstep(0, 0.12, t)),
      // How much further on it is as it flies off: what is past its way's end
      // is in the cloud (curveAt holds it there).
      on = easeIn(span(t, ...FLIES)) ** 0.8,
      head = PERCH * mix(0.14, 1, smoothstep(-0.15, CHASE, t)),
      run = (t - CAUGHT[1]) / RUNS,
      path = line(
        PERCH * 0.045 * smoothstep(0.4, CHASE, t) + on,
        head + on,
        t,
        smoothstep(0, 0.5, run),
      ),
      tip = path[path.length - 1];
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 150, flat: flat * 0.7 },
      0x17132b,
      0.26 * a,
      plain ? 3 : 6,
    );
    if (t < FLIES[1]) body(g, s, path, t, lightAt(run), plain);
    // Down into its open jaws, behind the teeth, and gone as they shut.
    const drop = easeIn(span(t, ...CAUGHT)),
      waits = curveAt(FLIGHT, smoothstep(-0.25, CHASE - 0.1, t)),
      seen = 1 - smoothstep(CAUGHT[1] - 0.02, CAUGHT[1] + 0.06, t);
    if (seen > 0)
      pearl(
        faded(g, seen),
        s,
        {
          x: mix(waits.x, tip.x + MOUTH.x, drop),
          y: mix(waits.y, tip.y + MOUTH.y, drop),
        },
        t,
        plain,
      );
    // Gone into the cloud, it is not drawn behind it.
    if (head + on < 1) headOf(g, s, path, t, plain);
    catchFlare(g, s, { x: tip.x + MOUTH.x, y: tip.y + MOUTH.y }, run, plain);
    drawCloudBank(
      faded(under, 1 - smoothstep(FLIES[1], LENGTH, t)),
      s,
      CLOUD,
      WAY[WAY.length - 1]!,
      easeOut(span(t, FLIES[0] - 0.06, FLIES[0] + 0.12)),
      t * 3,
      plain,
    );
  },
};
