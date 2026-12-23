import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { aboveFloor } from "./pens";
import {
  billow,
  contactShadow,
  softPool,
  solidShape,
  stageAt,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Mountainborn (Cragmuff): a great stone fist punches up through the floor
 * beside the fighter, amber in its joints. It opens and throws the pebbles
 * it held; they bounce and lie round the fighter. It waves its fingers and
 * sinks back down whole.
 *
 * Seconds: up at 0.3, open 0.5–0.72, the pebbles down by 1.3, a wave
 * 0.95–1.55, sinking 1.6–2.05.
 */
const LENGTH = 2.2;
const LINE = -4;
const X = -49;
const OPENS = 0.5;
const STONE = { ink: 0x33261d, shade: 0x7d6a58, base: 0xb39c82, lit: 0xe6d6bb };
const AMBER = { deep: 0xe0701c, base: 0xffb03a, lit: 0xffe9a0 };
const EARTH = { ink: 0x33261d, base: 0x8a7258, lit: 0xc2a985, dust: 0xd8c4a0 };

/**
 * One block of the hand: rough corners round a box `w` × `h` whose foot is
 * at the origin of `at`; lit on its upper left, in shade on its right.
 */
function block(
  g: G,
  s: Stage,
  at: (x: number, y: number) => Pt,
  w: number,
  h: number,
  seed: number,
  plain: boolean,
) {
  const c = Math.min(w, h) * 0.24,
    r = (i: number) => (hash(seed * 13 + i) - 0.5) * c * 0.8,
    pts = [
      at(-w / 2 + r(1), -c),
      at(-w / 2 + r(2), -h + c),
      at(-w / 2 + c, -h + r(3) * 0.5),
      at(w / 2 - c, -h + r(4) * 0.5),
      at(w / 2 + r(5), -h + c),
      at(w / 2 + r(6), -c),
      at(w / 2 - c, r(7) * 0.4),
      at(-w / 2 + c, r(8) * 0.4),
    ];
  solidShape(g, pts.map(s.at), STONE.base, STONE.ink, 1.8 * s.u);
  g.fillStyle(STONE.shade).fillPoints(
    [
      pts[3],
      pts[4],
      pts[5],
      pts[6],
      at(w * 0.16, -c * 0.7),
      at(w * 0.24, -h * 0.55),
    ].map(s.at),
    true,
  );
  g.fillStyle(STONE.lit).fillPoints(
    [
      pts[1],
      pts[2],
      pts[3],
      at(w * 0.16, -h + c * 1.3),
      at(-w / 2 + c * 1.25, -h + c * 1.5),
      at(-w / 2 + c * 0.9, -h * 0.45),
    ].map(s.at),
    true,
  );
  if (plain || Math.min(w, h) < 9) return;
  // A chip and a hairline crack.
  const x = mix(-0.2, 0.16, hash(seed + 3)) * w,
    y = -h * mix(0.3, 0.55, hash(seed + 4));
  g.lineStyle(1 * s.u, STONE.ink, 0.55).strokePoints(
    [
      at(x, y),
      at(x + w * 0.09, y + h * 0.13),
      at(x + w * 0.03, y + h * 0.24),
    ].map(s.at),
  );
}

/** Amber that glows in a joint, `w` wide. */
function seam(
  g: G,
  s: Stage,
  at: (x: number, y: number) => Pt,
  w: number,
  glow: number,
) {
  for (const [k, h, tone] of [
    [1, 3.4, AMBER.deep],
    [0.86, 2, AMBER.base],
    [0.6, 0.9, AMBER.lit],
  ])
    g.fillStyle(tone, tone === AMBER.lit ? glow : 1).fillPoints(
      [
        at((-w / 2) * k, -h),
        at((w / 2) * k, -h),
        at((w / 2) * k, h),
        at((-w / 2) * k, h),
      ].map(s.at),
      true,
    );
}

/** The four fingers from the left: where, their lean and their length. */
const FINGERS = [
  { x: -14.5, w: 9, long: 25, lean: -0.32, y: 1.5 },
  { x: -5, w: 10, long: 31, lean: -0.1, y: 0 },
  { x: 5, w: 10, long: 32, lean: 0.04, y: 0 },
  { x: 14.5, w: 9, long: 26, lean: 0.17, y: 1.5 },
];

function hand(g: G, s: Stage, t: number, up: number, plain: boolean) {
  const open = pop(span(t, OPENS, OPENS + 0.24)),
    waving = span(t, 0.95, 1.05) * (1 - span(t, 1.45, 1.6)),
    glow = 0.7 + 0.3 * Math.sin(t * 7),
    // It rocks from its wrist as it waves.
    tilt = -0.1 + 0.07 * waving * Math.sin((t - 0.95) * 14),
    foot = { x: X, y: LINE + 6 + 92 * (1 - up) },
    arm = turned(foot, 0),
    wrist = turned({ x: X, y: foot.y - 33 }, tilt),
    on = (q: Pt, lean: number) => {
      const o = wrist(q.x, q.y);
      return turned(o, tilt + lean);
    };
  block(g, s, arm, 25, 20, 2, plain);
  block(g, s, turned({ x: X + 0.6, y: foot.y - 19 }, 0.03), 22, 15, 5, plain);
  seam(g, s, turned({ x: X, y: foot.y - 19 }, 0.02), 18, glow);
  // A left hand: its thumb is on the side away from the fighter.
  const thumb = on({ x: -15, y: -9 }, mix(0.5, -0.95, open));
  block(g, s, thumb, 10, 15, 11, plain);
  const nail = turned(thumb(0, -14), tilt + mix(1.5, -0.55, open));
  block(g, s, nail, 9, 12, 12, plain);
  // Open, the fingers stand behind the palm's top edge.
  const finger = (o: (typeof FINGERS)[number], i: number) => {
    const curl = Math.max(0, 1 - open),
      wave = 0.16 * waving * Math.sin((t - 0.95) * 14 - i * 0.8),
      lean = o.lean * Math.min(1.1, open) + wave,
      // Shut, a finger folds toward us over the palm: it looks short and
      // its knuckle leads.
      base = on({ x: o.x, y: -29 + o.y + 13 * curl }, lean),
      low = o.long * mix(0.5, 0.54, open),
      tip = turned(base(0, -low + 0.5), tilt + lean * 1.25),
      high = o.long * mix(0, 0.5, Math.max(0, open));
    if (high > 3) {
      block(g, s, tip, o.w * 0.9, high, 30 + i, plain);
      seam(g, s, tip, o.w * 0.6, glow);
    }
    block(g, s, base, o.w * mix(1.06, 1, open), low, 20 + i, plain);
  };
  const shut = open < 0.45;
  if (!shut) FINGERS.forEach(finger);
  block(g, s, wrist, 38, 31, 8, plain);
  seam(g, s, wrist, 20, glow);
  if (shut) FINGERS.forEach(finger);
  else {
    // The lines of its palm, warm with amber.
    g.lineStyle(1.8 * s.u, STONE.ink, 0.7);
    const lines = [
      [wrist(-13, -21), wrist(-4, -17), wrist(7, -19), wrist(13, -24)],
      [wrist(-8, -7), wrist(-3, -12), wrist(6, -13)],
    ];
    for (const l of lines) g.strokePoints(l.map(s.at));
    g.lineStyle(0.9 * s.u, AMBER.base, glow);
    for (const l of lines) g.strokePoints(l.map(s.at));
  }
}

/** The floor it broke: a dark hole, and pieces of floor tipped up round it. */
function hole(g: G, s: Stage, t: number, flat: number, near: boolean) {
  const k = easeOut(span(t, 0.02, 0.2)),
    a = 1 - smoothstep(1.86, 2.16, t);
  if (k <= 0 || a <= 0) return;
  const deep = 22 * Math.max(0.35, flat * 0.62);
  if (!near) {
    const rim = Array.from({ length: 16 }, (_, i) => {
      const q = (i / 16) * TAU,
        r = k * mix(0.86, 1.14, hash(i + 7));
      return s.at({
        x: X + Math.cos(q) * 22 * r,
        y: LINE + 3 + Math.sin(q) * deep * r,
      });
    });
    g.fillStyle(EARTH.ink, 0.95 * a).fillPoints(rim, true);
  }
  for (let i = 0; i < 9; i++) {
    const q = (i / 9) * TAU + 0.2,
      front = Math.sin(q) > 0.05;
    if (front !== near) continue;
    const o = {
        x: X + Math.cos(q) * 23 * k,
        y: LINE + 3 + Math.sin(q) * (deep + 2) * k,
      },
      w = mix(8, 13, hash(i + 17)),
      // A slab of floor leaning out from the hole.
      // It drops back flat once the hand has gone.
      h = mix(6, 10, hash(i + 27)) * k * (1 - smoothstep(1.88, 2.06, t)),
      out = Math.cos(q) * 4,
      top = [
        { x: o.x - w / 2, y: o.y },
        { x: o.x - w / 2 + out + 1, y: o.y - h * 0.9 },
        { x: o.x + out * 1.2, y: o.y - h },
        { x: o.x + w / 2 + out, y: o.y - h * 0.7 },
        { x: o.x + w / 2, y: o.y + 1.4 },
      ];
    solidShape(g, top.map(s.at), EARTH.base, EARTH.ink, 1.5 * s.u, a);
    g.fillStyle(EARTH.lit, a).fillPoints(
      [top[1], top[2], top[3], { x: o.x + out * 0.6, y: o.y - h * 0.5 }].map(
        s.at,
      ),
      true,
    );
  }
}

/** The pebbles it held: thrown up, they bounce twice and lie. */
const PEBBLES = Array.from({ length: 13 }, (_, i) => ({
  to: {
    x: mix(-68, 54, ((i * 5) % 13) / 12) + mix(-4, 4, hash(i + 1)),
    y: LINE + mix(3, 21, hash(i + 11)),
  },
  high: mix(18, 40, hash(i + 21)),
  r: mix(3, 6.2, hash(i + 31)),
  at: OPENS + 0.04 + 0.012 * i,
  fly: mix(0.42, 0.56, hash(i + 41)),
}));
function pebbles(under: G, front: G, s: Stage, t: number, plain: boolean) {
  const from = { x: X, y: LINE - 62 };
  for (const [i, o] of PEBBLES.entries()) {
    if (plain && i % 2) continue;
    const k = span(t, o.at, o.at + o.fly),
      hop1 = span(t, o.at + o.fly, o.at + o.fly + 0.24),
      hop2 = span(t, o.at + o.fly + 0.24, o.at + o.fly + 0.4),
      a =
        Math.min(1, k * 10) *
        (1 - smoothstep(1.7 + 0.015 * i, 2.0 + 0.012 * i, t));
    if (k <= 0 || a <= 0) continue;
    const x = mix(from.x, o.to.x, k * 0.9 + 0.07 * hop1 + 0.03 * hop2),
      ground = mix(LINE + 4, o.to.y, k),
      y =
        mix(from.y, o.to.y, k * k * 0.75 + 0.25 * k) -
        o.high * Math.sin(Math.PI * k) -
        o.high * 0.09 * Math.sin(Math.PI * hop1) -
        o.high * 0.03 * Math.sin(Math.PI * hop2),
      // In the air it is behind the fighter; what lies, lies in front.
      g = k < 0.95 ? under : front,
      c = { x, y: y - o.r * 0.7 },
      spin = turned(c, (1 - k) * 9 + hop1 * 2 + i),
      out = Array.from({ length: 8 }, (_, j) => {
        const q = (j / 8) * TAU,
          r = o.r * mix(0.84, 1.1, hash(i * 9 + j));
        return s.at(spin(Math.cos(q) * r, Math.sin(q) * r * 0.86));
      }),
      f = s.at({ x: x + 0.8, y: ground }),
      // Its shadow gathers and darkens as it comes down to the floor.
      near = 1 - Math.min(1, Math.max(0, ground - y) / 26),
      hi = s.at({ x: c.x - o.r * 0.26, y: c.y - o.r * 0.3 }),
      amber = i % 4 === 1;
    g.fillStyle(0x17132b, mix(0.14, 0.42, near) * a * k).fillEllipse(
      f.x,
      f.y,
      o.r * mix(1.5, 2.5, near) * s.u,
      o.r * mix(0.75, 1.2, near) * s.u,
      12,
    );
    solidShape(
      g,
      out,
      amber ? AMBER.deep : STONE.shade,
      STONE.ink,
      1.4 * s.u,
      a,
    );
    g.fillStyle(amber ? AMBER.base : STONE.base, a).fillEllipse(
      hi.x,
      hi.y,
      o.r * 1.35 * s.u,
      o.r * 1.1 * s.u,
      11,
    );
    g.fillStyle(amber ? AMBER.lit : STONE.lit, a).fillEllipse(
      hi.x - 0.4 * s.u,
      hi.y - 0.4 * s.u,
      o.r * 0.7 * s.u,
      o.r * 0.5 * s.u,
      9,
    );
  }
}

function dust(g: G, s: Stage, t: number, plain: boolean) {
  for (const [i, o] of [
    { x: -13, at: 0.04, r: 13 },
    { x: 17, at: 0.07, r: 13 },
    { x: -13, at: 1.66, r: 11 },
    { x: 15, at: 1.7, r: 12 },
  ].entries()) {
    const k = span(t, o.at, o.at + 0.5);
    if (k <= 0 || k >= 1 || (plain && i > 1)) continue;
    const r = o.r * easeOut(Math.min(1, k * 1.7));
    g.fillStyle(EARTH.dust, 0.8 * (1 - k)).fillPoints(
      billow(r, r * 0.7, i + 2, { n: 26 }).map((p) =>
        s.at({
          x: X + o.x * (1 + 0.5 * k) + p.x,
          y: Math.min(LINE + 6, LINE - r * 0.4 - 7 * k + p.y),
        }),
      ),
      true,
    );
  }
}

export const STONE_HAND: DrawnEntrance = {
  length: LENGTH,
  still: 1.05,
  reach: { w: 183, h: 125, feet: 0.64 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      rise = pop(span(t, 0.04, 0.32)),
      sink = smoothstep(0, 1, span(t, 1.6, 2.06)),
      up = rise * (1 - sink) - 0.03 * sink;
    softPool(
      under,
      s,
      { x: X, y: LINE + 5, w: 62, flat },
      0x17132b,
      0.36 * Math.min(1, rise) * (1 - sink),
      plain ? 4 : 8,
    );
    contactShadow(
      under,
      s,
      { x: X, y: LINE + 3, w: 42 },
      0.8 * Math.min(1, rise) * (1 - sink),
    );
    hole(under, s, t, flat, false);
    if (up > 0.02)
      hand(aboveFloor(under, s.at({ x: 0, y: LINE + 7 }).y), s, t, up, plain);
    hole(under, s, t, flat, true);
    pebbles(under, front, s, t, plain);
    dust(under, s, t, plain);
  },
};
