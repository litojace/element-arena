import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "./pens";
import {
  arc,
  contactShadow,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Cake (Candy's finale): a glass stand comes up beside the winner and three
 * tiers drop onto it, one after another. Icing runs down them, the candles
 * light in turn, and the top tier's lid flips up on a shower of sugar
 * sprinkles and ribbon curls that lie on the floor.
 *
 * Seconds: stand up 0.22, tiers down 0.34 / 0.5 / 0.66, icing to 1.05,
 * candles 0.95–1.2, the lid at 1.3, all sinks whole 2.42–2.9.
 */
const LENGTH = 3;
/** Drawn a little larger than it shows, to keep to an Epic's room. */
const SIZE = 0.88;
/** The cake's middle, to the winner's right. */
const AT = 92;
const POP = 1.3;

const INK = 0x5c1d3d;
const STAND = { ink: 0x2f5470, base: 0xbfe6f2, shade: 0x78b4d0, lit: 0xffffff };
const CREAM = { base: 0xfff6e2, shade: 0xe9cfae, lit: 0xffffff };
const FLAME = { rim: 0xff7a1f, base: 0xffc533, core: 0xfff7cf };
const SUGAR = [0xff5fa2, 0x3fcbe0, 0xffd447, 0x8a6bf2, 0x5fd68a];

interface Tier {
  /** Its foot over the floor, half its width, its height. */
  up: number;
  w: number;
  h: number;
  lands: number;
  base: number;
  shade: number;
  lit: number;
}
const TIERS: Tier[] = [
  {
    up: 21,
    w: 37,
    h: 24,
    lands: 0.34,
    base: 0xff8fbd,
    shade: 0xd9588f,
    lit: 0xffd0e2,
  },
  {
    up: 45,
    w: 27,
    h: 21,
    lands: 0.5,
    base: 0x8fe3cf,
    shade: 0x4fb5a4,
    lit: 0xdcfff5,
  },
  {
    up: 66,
    w: 17.5,
    h: 18,
    lands: 0.66,
    base: 0xffe07a,
    shade: 0xe0a93c,
    lit: 0xfff7cd,
  },
];
/** How flat a round seen from here is. */
const TILT = 0.21;
/** An ellipse's near half, from its right end to its left, and back. */
const near = (c: Pt, w: number) => arc(c, w, w * TILT, 0, Math.PI, 14);
const nearBack = (c: Pt, w: number) => arc(c, w, w * TILT, Math.PI, 0, 14);
const oval = (g: G, s: Stage, c: Pt, w: number) => {
  const p = s.at(c);
  g.fillEllipse(p.x, p.y, w * 2 * s.u, w * 2 * TILT * s.u, 26);
};

/** The stand: a foot, a stem and a plate with a scalloped edge. */
function stand(g: G, s: Stage) {
  const at = (x: number, up: number) => s.at({ x: AT + x, y: -up });
  g.fillStyle(STAND.ink);
  oval(g, s, { x: AT, y: -3 }, 23.6);
  g.fillStyle(STAND.shade);
  oval(g, s, { x: AT, y: -3.6 }, 21.6);
  g.fillStyle(STAND.base);
  oval(g, s, { x: AT - 1, y: -4.8 }, 18);
  solidShape(
    g,
    [at(-4, 17), at(-3, 10), at(-9, 4), at(9, 4), at(3, 10), at(4, 17)],
    STAND.base,
    STAND.ink,
    1.7 * s.u,
  );
  g.fillStyle(STAND.shade).fillPoints(
    [at(1, 17), at(1, 10), at(4, 4), at(9, 4), at(3, 10), at(4, 17)],
    true,
  );
  g.fillStyle(STAND.ink);
  oval(g, s, { x: AT, y: -17.2 }, 45.6);
  g.fillStyle(STAND.shade);
  oval(g, s, { x: AT, y: -17.4 }, 43.8);
  g.fillStyle(STAND.base);
  oval(g, s, { x: AT, y: -19 }, 43.6);
  g.fillStyle(STAND.lit, 0.85).fillPoints(
    [
      ...arc({ x: AT, y: -19 }, 42, 42 * TILT, 2.1, 2.95, 7),
      ...arc({ x: AT, y: -19 }, 38.5, 38.5 * TILT, 2.95, 2.1, 7),
    ].map(s.at),
    true,
  );
}

/** The icing's lower edge round a tier: drops of their own length, run by `k`. */
function drips(o: Tier, c: Pt, k: number, seed: number, n: number): Pt[] {
  const per = 5;
  return Array.from({ length: n * per + 1 }, (_, i) => {
    const drop = Math.min(n - 1, Math.floor(i / per)),
      f = i / per - drop,
      a = (i / (n * per)) * Math.PI,
      long = mix(3.6, o.h * 0.62, hash(seed + drop * 3)) * k,
      // A round-ended tongue, a shallow bay between two.
      tongue = Math.max(0, 1 - (2 * f - 1) ** 4);
    return {
      x: c.x + Math.cos(a) * (o.w + 0.8),
      y: c.y + Math.sin(a) * o.w * TILT + 2.2 + long * tongue,
    };
  });
}

/** One tier, `lift` over its place and pressed by `press` as it lands. */
function tier(g: G, s: Stage, i: number, t: number, plain: boolean) {
  const o = TIERS[i],
    fall = span(t, o.lands - 0.19, o.lands);
  if (fall <= 0) return;
  const lift = 62 * (1 - fall * fall),
    after = span(t, o.lands, o.lands + 0.3),
    press = 0.13 * Math.sin(after * Math.PI * 2.5) * (1 - after),
    h = o.h * (1 - press),
    wide = o.w * (1 + press * 0.55),
    low = { x: AT, y: -o.up - lift },
    top = { x: AT, y: -o.up - lift - h },
    shown = { ...o, w: wide },
    run = easeOut(span(t, o.lands + 0.06, o.lands + 0.45)),
    icing = [
      ...drips(shown, top, run, i * 17 + 2, [9, 7, 5][i]),
      ...arc(top, wide + 0.8, (wide + 0.8) * TILT, Math.PI, Math.PI * 2, 14),
    ];
  solidShape(
    g,
    [...near(low, wide), ...nearBack(top, wide)].map(s.at),
    o.base,
    INK,
    1.9 * s.u,
  );
  // Round: a light band at its left, shade at its right.
  const side = (a0: number, a1: number, tone: number, a = 1) =>
    g
      .fillStyle(tone, a)
      .fillPoints(
        [
          ...arc(low, wide, wide * TILT, a0, a1, 5),
          ...arc(top, wide, wide * TILT, a1, a0, 5),
        ].map(s.at),
        true,
      );
  side(2.2, 2.75, o.lit, 0.9);
  side(0, 0.62, o.shade);
  side(0.62, 1.0, o.shade, 0.45);
  solidShape(g, icing.map(s.at), CREAM.base, INK, 1.5 * s.u);
  g.fillStyle(CREAM.shade, 0.9).fillPoints(
    [
      ...drips(shown, top, run, i * 17 + 2, [9, 7, 5][i])
        .slice(0, [16, 12, 9][i])
        .map((p) => ({ x: p.x - 0.6, y: p.y - 0.5 })),
      { x: AT + wide * 0.36, y: top.y + wide * TILT * 0.7 },
      { x: AT + wide * 0.8, y: top.y + 1.6 },
    ].map(s.at),
    true,
  );
  // The flat of its top, paler.
  g.fillStyle(CREAM.lit);
  oval(g, s, { x: top.x - 1, y: top.y - 0.4 }, wide * 0.9);
  // Piped beads round its foot.
  const beads = plain ? 7 : [15, 11, 8][i];
  for (let b = 0; b <= beads; b++) {
    const a = (b / beads) * Math.PI,
      p = s.at({
        x: AT + Math.cos(a) * wide,
        y: low.y + Math.sin(a) * wide * TILT - 0.6,
      }),
      r = [3, 2.7, 2.3][i] * (plain ? 1.5 : 1) * s.u;
    disc(g.fillStyle(INK), p.x, p.y, r + 1.1 * s.u);
    disc(g.fillStyle(CREAM.base), p.x, p.y, r);
    if (!plain)
      disc(g.fillStyle(CREAM.lit), p.x - r * 0.25, p.y - r * 0.3, r * 0.45);
  }
  if (plain) return;
  // Sugar pearls and dots on its side.
  for (let b = 0; b < [6, 5, 3][i]; b++) {
    const a = mix(0.5, 2.7, (b + 0.5) / [6, 5, 3][i]),
      p = s.at({
        x: AT + Math.cos(a) * wide * 0.97,
        y: low.y + Math.sin(a) * wide * TILT - h * 0.3,
      });
    disc(
      g.fillStyle(i === 1 ? SUGAR[(b * 2) % 5] : o.lit),
      p.x,
      p.y,
      1.7 * s.u,
    );
  }
}

/** The candles stand on the two ledges, toward us; each lights in turn. */
const CANDLES = [
  { x: -31, tier: 0 },
  { x: 31, tier: 0 },
  { x: -21.5, tier: 1 },
  { x: 21.5, tier: 1 },
];
function candle(g: G, s: Stage, i: number, t: number, plain: boolean) {
  const o = CANDLES[i],
    up = easeOut(span(t, 0.72 + 0.05 * i, 0.9 + 0.05 * i)),
    lit = span(t, 0.95 + 0.07 * i, 1.12 + 0.07 * i),
    from = TIERS[o.tier],
    y = -(from.up + from.h) + 2.4,
    h = 14 * up,
    at = (x: number, k: number) => s.at({ x: AT + o.x + x, y: y - k });
  if (up <= 0) return;
  solidShape(
    g,
    [at(-2.2, 0), at(-2.2, h), at(2.2, h), at(2.2, 0)],
    SUGAR[i],
    INK,
    1.3 * s.u,
  );
  g.fillStyle(CREAM.lit);
  for (const k of [0.22, 0.6])
    g.fillPoints(
      [
        at(-2.2, h * k),
        at(2.2, h * (k + 0.16)),
        at(2.2, h * (k + 0.34)),
        at(-2.2, h * (k + 0.18)),
      ],
      true,
    );
  if (lit <= 0) return;
  // The flame breathes and leans; it never blinks.
  const big = easeOut(lit) * (1 + 0.08 * Math.sin(t * 9 + i * 2)),
    sway = 0.9 * Math.sin(t * 6 + i),
    c = at(sway * 0.3, h + 6),
    flame = (k: number) =>
      [
        [0, 0],
        [-2.7, 2.6],
        [-2.3, 5.4],
        [0, 10.5],
        [2.3, 5.4],
        [2.7, 2.6],
      ].map(([x, u]) => at(x * k * big + (sway * u) / 7, h + 1 + u * k * big));
  if (!plain)
    for (const r of [13, 9, 5.5])
      disc(g.fillStyle(FLAME.base, 0.11 * lit), c.x, c.y, r * s.u);
  g.fillStyle(FLAME.rim, lit).fillPoints(flame(1), true);
  g.fillStyle(FLAME.base, lit).fillPoints(flame(0.74), true);
  g.fillStyle(FLAME.core, lit).fillPoints(flame(0.42), true);
}

const TOP = TIERS[2],
  TOP_Y = -(TOP.up + TOP.h);
/** A strawberry on the lid, `turn` placing it there: it tips with it. */
function strawberry(g: G, s: Stage, turn: (x: number, up: number) => Pt) {
  const put = (pts: number[][]) => pts.map(([x, up]) => s.at(turn(x, up)));
  solidShape(
    g,
    put([
      [0, 4],
      [-5, 7],
      [-8, 12],
      [-7.4, 16.4],
      [-3.4, 18.6],
      [0, 17.8],
      [3.4, 18.6],
      [7.4, 16.4],
      [8, 12],
      [5, 7],
    ]),
    0xf5344f,
    INK,
    1.6 * s.u,
  );
  g.fillStyle(0xb81c44).fillPoints(
    put([
      [0, 4],
      [5, 7],
      [8, 12],
      [7.4, 16.4],
      [4.4, 18.2],
      [4.8, 12],
      [2.6, 7.4],
    ]),
    true,
  );
  g.fillStyle(0xff97a0).fillPoints(
    put([
      [-6.2, 12],
      [-5.6, 15.6],
      [-3.4, 16.8],
      [-4, 13],
    ]),
    true,
  );
  for (const [x, up] of [
    [-2, 8.6],
    [1.6, 11],
    [-1.4, 13.4],
    [4.6, 13.6],
  ]) {
    const p = s.at(turn(x, up));
    disc(g.fillStyle(0xffe08a), p.x, p.y, 0.95 * s.u);
  }
  solidShape(
    g,
    put([
      [0, 16.2],
      [-3.4, 14.8],
      [-3, 17.4],
      [-7.6, 17.6],
      [-3.4, 20.2],
      [0, 23],
      [3.4, 20.2],
      [7.6, 17.6],
      [3, 17.4],
      [3.4, 14.8],
    ]),
    0x55c065,
    0x17502c,
    1.2 * s.u,
  );
}

/** The lid: the top tier's crown, on a hinge. */
function lid(g: G, s: Stage, t: number) {
  const set = span(t, 0.7, 0.86);
  if (set <= 0) return;
  const k = span(t, POP, POP + 0.5),
    open =
      1.12 * (1 - Math.cos(Math.min(1, k * 2.2) * Math.PI) * 0.5 - 0.5) +
      0.16 * Math.sin(k * Math.PI * 3) * (1 - k) * (k > 0.45 ? 1 : 0),
    drop = 34 * (1 - set * set),
    // It turns up about its right end.
    hinge = { x: AT + TOP.w, y: TOP_Y - drop },
    turn = (x: number, up: number): Pt => {
      const dx = x - TOP.w,
        c = Math.cos(open),
        d = Math.sin(open);
      return { x: hinge.x + dx * c + up * d, y: hinge.y + dx * d - up * c };
    },
    ring = (w: number, up: number, a0: number, a1: number, n: number) =>
      arc({ x: 0, y: 0 }, w, w * TILT, a0, a1, n).map((p) =>
        turn(p.x, up - p.y),
      ),
    w = TOP.w + 1.4;
  if (open > 0.05) {
    // Inside it is dark and full of sugar.
    g.fillStyle(INK);
    oval(g, s, { x: AT, y: TOP_Y }, TOP.w * 0.94);
    g.fillStyle(0xffb52e);
    oval(g, s, { x: AT, y: TOP_Y + 0.8 }, TOP.w * 0.74);
  }
  solidShape(
    g,
    [
      ...ring(w, 0, 0, Math.PI, 12),
      ...ring(w, 4.6, Math.PI, Math.PI * 2, 12),
    ].map(s.at),
    0xff8fbd,
    INK,
    1.7 * s.u,
  );
  g.fillStyle(0xd9588f).fillPoints(
    [...ring(w, 0, 0, 0.9, 5), ...ring(w, 4.6, 0.9, 0, 5)].map(s.at),
    true,
  );
  g.fillStyle(0xffd0e2).fillPoints(
    ring(w * 0.93, 4.8, 0, Math.PI * 2, 20).map(s.at),
    true,
  );
  strawberry(g, s, turn);
}

/** Sugar sprinkles: thrown out of the top, they turn, bounce once and lie. */
function sprinkles(g: G, s: Stage, t: number, n: number) {
  for (let i = 0; i < n; i++) {
    const born = POP + 0.05 + 0.24 * (i / n),
      since = t - born;
    if (since <= 0) continue;
    const left = i % 2 === 0,
      vx = left ? -mix(20, 186, hash(i + 3)) : mix(-14, 62, hash(i + 3)),
      vy = -mix(52, 205, hash(i + 9)) * (left && vx < -60 ? 0.62 : 1),
      pull = 420,
      ground = mix(-6, 17, hash(i + 21)),
      y0 = TOP_Y - 4,
      lands = (-vy + Math.sqrt(vy * vy + 2 * pull * (ground - y0))) / pull,
      hop = span(since, lands, lands + 0.2),
      flew = Math.min(since, lands),
      p = {
        x: AT + (i % 5) * 3 - 6 + vx * flew + vx * 0.05 * easeOut(hop),
        y:
          since < lands
            ? y0 + vy * since + (pull / 2) * since * since
            : ground - 5 * Math.sin(Math.PI * hop),
      },
      turn =
        hash(i + 31) * 6 +
        (since < lands
          ? since * mix(5, 11, hash(i + 5)) * (left ? -1 : 1)
          : lands * mix(5, 11, hash(i + 5)) * (left ? -1 : 1)),
      a = Math.min(1, since * 14) * (1 - smoothstep(2.35, 2.75, t)),
      c = Math.cos(turn) * 3.3,
      d = Math.sin(turn) * 3.3 * (since < lands ? 1 : 0.45),
      q = s.at({ x: p.x - c, y: p.y - d }),
      r = s.at({ x: p.x + c, y: p.y + d }),
      tone = SUGAR[i % 5];
    if (a <= 0) continue;
    // A rod with round ends: one thick line and its two ends.
    for (const [w, colour] of [
      [4.6, INK],
      [3, tone],
    ]) {
      g.lineStyle(w * s.u, colour, a).strokePoints([q, r]);
      disc(g.fillStyle(colour, a), q.x, q.y, (w / 2) * s.u);
      disc(g.fillStyle(colour, a), r.x, r.y, (w / 2) * s.u);
    }
  }
}
/** Ribbon curls: they spring out, unroll as they fall, and lie in loops. */
const CURLS = [
  { vx: -74, vy: -96, tone: 1, long: 30 },
  { vx: -132, vy: -66, tone: 0, long: 26 },
  { vx: 44, vy: -128, tone: 3, long: 26 },
  { vx: -20, vy: -150, tone: 2, long: 28 },
];
function curls(g: G, s: Stage, t: number, n: number, per: number) {
  for (const [i, o] of CURLS.slice(0, n).entries()) {
    const since = t - POP - 0.06 - i * 0.03;
    if (since <= 0) continue;
    const pull = 370,
      ground = 4 + i * 4,
      y0 = TOP_Y - 6,
      lands = (-o.vy + Math.sqrt(o.vy ** 2 + 2 * pull * (ground - y0))) / pull,
      k = Math.min(since, lands),
      rest = smoothstep(lands - 0.12, lands + 0.1, since),
      a = Math.min(1, since * 10) * (1 - smoothstep(2.35, 2.75, t)),
      c = { x: AT + o.vx * k, y: y0 + o.vy * k + (pull / 2) * k * k },
      out = easeOut(span(since, 0, 0.35)),
      line = Array.from({ length: per + 1 }, (_, j) => {
        const f = j / per - 0.5,
          turn = f * 13 + since * 5 * (1 - rest);
        return s.at({
          x: c.x + f * o.long * out + 5 * Math.cos(turn),
          y: c.y + mix(5 * Math.sin(turn) + f * 9, 1.6 * Math.sin(turn), rest),
        });
      }),
      tone = SUGAR[o.tone];
    if (a <= 0) continue;
    g.fillStyle(INK, a).fillPoints(
      limb(line, () => 2.7 * s.u, per),
      true,
    );
    g.fillStyle(tone, a).fillPoints(
      limb(line, () => 1.6 * s.u, per),
      true,
    );
  }
}

export const CAKE: DrawnVictory = {
  length: LENGTH,
  still: 1.62,
  reach: { w: 296, h: 190, feet: 0.68 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      up = easeOut(span(t, 0, 0.22)),
      sink = smoothstep(0, 1, span(t, 2.42, 2.9)) ** 1.15,
      deep = 40 * (1 - up) + 132 * sink,
      there = up * (1 - smoothstep(0.55, 1, sink)),
      down: Stage = { ...s, at: (p) => s.at({ x: p.x, y: p.y + deep }) },
      floor = s.at({ x: 0, y: 3 }).y,
      // The last of it fades as it goes under: no strip is left.
      last = 1 - smoothstep(2.64, 2.82, t),
      pen = deep > 0.01 ? faded(aboveFloor(under, floor), last) : under,
      glow = span(t, 0.95, 1.3) * (1 - sink);
    softPool(
      under,
      s,
      { x: AT, y: 3, w: 108, flat },
      0x17132b,
      0.42 * there,
      plain ? 4 : 8,
    );
    softPool(
      under,
      s,
      { x: AT, y: 5, w: 150, flat },
      0xffc56b,
      0.26 * glow,
      plain ? 4 : 8,
    );
    contactShadow(under, s, { x: AT, y: 2, w: 48 }, there);
    stand(pen, down);
    tier(pen, down, 0, t, plain);
    candle(pen, down, 0, t, plain);
    candle(pen, down, 1, t, plain);
    tier(pen, down, 1, t, plain);
    candle(pen, down, 2, t, plain);
    candle(pen, down, 3, t, plain);
    tier(pen, down, 2, t, plain);
    lid(pen, down, t);
    curls(under, s, t, plain ? 2 : 4, plain ? 14 : 26);
    sprinkles(under, s, t, plain ? 16 : 44);
  },
};
