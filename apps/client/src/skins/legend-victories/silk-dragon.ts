import { smoothstep } from "../../animation/fade-curves";
import { easeOut, span } from "../fx-timing";
import { faded } from "../signature/pens";
import { curveAt, disc, limb, softPool, solidShape, stageAt, type G, type Pt, type Stage } from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { dragonHead } from "./dragon-head";

/**
 * Hua Yun's victory: a silk dance dragon chases its pearl round the winner,
 * low behind them from one side to the other, and rears up to face it.
 *
 * Seconds: the head is out at once and up by 0.85; it holds, breathing, to
 * 1.5, then the tail follows and it fades by 1.95.
 */
const LENGTH = 2;
const GOLD = { ink: 0x6a3606, base: 0xffc23a, lit: 0xffe89a, shade: 0xe28a1c };
const RED = { ink: 0x4a0b16, base: 0xe02f3f, shade: 0xa51729 };
const PEARL = { ink: 0x8a5a86, base: 0xfff3f6, shade: 0xe9c3dd };

/** The way it takes, tail end first: over the winner's own ring, which stays
 *  seen, and never higher than the bar. */
const WAY: Pt[] = [
  { x: -92, y: -80 }, { x: -73, y: -64 }, { x: -92, y: -42 }, { x: -66, y: -24 }, { x: -26, y: -37 },
  { x: 14, y: -40 }, { x: 54, y: -24 }, { x: 89, y: -36 }, { x: 88, y: -66 }, { x: 74, y: -82 },
];
const line = (from: number, to: number, t: number) =>
  Array.from({ length: 24 }, (_, i) => {
    const k = from + ((to - from) * i) / 23,
      p = curveAt(WAY, k);
    return { x: p.x + 2.2 * Math.cos(t * 5 - k * 12), y: p.y + 2.6 * Math.sin(t * 5 - k * 12) };
  });

function body(g: G, s: Stage, path: Pt[], plain: boolean) {
  const at = path.map(s.at),
    wide = (k: number) => 9.5 * Math.min(1, 0.25 + k * 3.4) * s.u,
    n = plain ? 26 : 40;
  // Its fins, red silk along the back, under the body.
  const fins = plain ? 13 : 22;
  for (let i = 1; i < fins; i++) {
    const k = i / fins, p = curveAt(at, k), q = curveAt(at, Math.min(1, k + 0.03)),
      l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      tx = (q.x - p.x) / l, ty = (q.y - p.y) / l,
      w = wide(k), out = w + 7 * s.u * Math.min(1, k * 4);
    solidShape(g, [
      { x: p.x + tx * 5 * s.u + ty * w * 0.7, y: p.y + ty * 5 * s.u - tx * w * 0.7 },
      { x: p.x - tx * 5 * s.u + ty * out, y: p.y - ty * 5 * s.u - tx * out },
      { x: p.x - tx * 5 * s.u + ty * w * 0.7, y: p.y - ty * 5 * s.u - tx * w * 0.7 },
    ], RED.base, RED.ink, 1.1 * s.u);
  }
  // The tail's plume.
  const tail = at[0], next = at[2], a = Math.atan2(tail.y - next.y, tail.x - next.x);
  for (const d of [-0.6, 0, 0.6])
    solidShape(g, limb([tail, { x: tail.x + Math.cos(a + d) * 9 * s.u, y: tail.y + Math.sin(a + d) * 9 * s.u }, { x: tail.x + Math.cos(a + d * 1.3) * 17 * s.u, y: tail.y + Math.sin(a + d * 1.3) * 17 * s.u }], (k) => 4 * (1 - k) * s.u + 0.3, 5), RED.base, RED.ink, 1.1 * s.u);
  const tube = (out: number, shift = 0) => limb(at, (k) => wide(k) * out, n).map((p) => ({ x: p.x, y: p.y + shift * s.u }));
  solidShape(g, tube(1), GOLD.base, GOLD.ink, 1.8 * s.u);
  // Belly and back: a red hem under, light along the top.
  const half = (side: 0 | 1, a: number, b: number) => {
    const o = limb(at, (k) => wide(k) * a, n), i = limb(at, (k) => wide(k) * b, n), m = n + 1;
    return side ? [...o.slice(m), ...i.slice(m).reverse()] : [...o.slice(0, m), ...i.slice(0, m).reverse()];
  };
  g.fillStyle(GOLD.shade).fillPoints(half(1, 1, 0.45), true);
  g.fillStyle(GOLD.lit).fillPoints(half(0, 0.86, 0.5), true);
  g.fillStyle(RED.base).fillPoints(half(1, 1, 0.74), true);
  if (plain) return;
  // Scales: rows of small arcs across it.
  for (let i = 2; i < 34; i++) {
    const k = i / 34, p = curveAt(at, k), q = curveAt(at, k + 0.02),
      a = Math.atan2(q.y - p.y, q.x - p.x), w = wide(k);
    const arc = Array.from({ length: 6 }, (_, j) => {
      const b = -1.15 + (2.0 * j) / 5;
      return { x: p.x + Math.cos(a) * Math.cos(b) * 3 * s.u - Math.sin(a) * Math.sin(b) * w * 0.8, y: p.y + Math.sin(a) * Math.cos(b) * 3 * s.u + Math.cos(a) * Math.sin(b) * w * 0.8 };
    });
    g.lineStyle(1.1 * s.u, GOLD.ink, 0.55).strokePoints(arc);
  }
}

function pearl(g: G, s: Stage, p: Pt, t: number, plain: boolean) {
  const q = s.at(p), r = 8 * s.u;
  for (let i = 0; i < (plain ? 3 : 5); i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.62, long = (15 + 3 * Math.sin(t * 11 + i * 2)) * s.u;
    solidShape(g, limb([q, { x: q.x + Math.cos(a) * long * 0.6 + 2 * s.u, y: q.y + Math.sin(a) * long * 0.6 }, { x: q.x + Math.cos(a) * long, y: q.y + Math.sin(a) * long }], (k) => 5 * (1 - k) * s.u + 0.2, 5), RED.base, RED.ink, 1 * s.u);
  }
  disc(g.fillStyle(PEARL.ink), q.x, q.y, r + 1.6 * s.u);
  disc(g.fillStyle(PEARL.shade), q.x, q.y, r);
  disc(g.fillStyle(PEARL.base), q.x - 1.2 * s.u, q.y - 1.4 * s.u, r * 0.78);
  disc(g.fillStyle(0xffffff), q.x - 2.6 * s.u, q.y - 3 * s.u, r * 0.3);
}

export const SILK_DRAGON: DrawnVictory = {
  length: LENGTH,
  still: 1.15,
  reach: { w: 220, h: 118, feet: 0.8 },
  draw(under, x, y, sc, t, flat = 0.42, plain = false) {
    const s = stageAt(x, y, sc),
      a = smoothstep(0, 0.12, t) * (1 - smoothstep(1.6, LENGTH, t)),
      g = faded(under, a),
      head = easeOut(span(t, -0.12, 0.85)),
      path = line(0.28 * smoothstep(1.35, 2, t), Math.max(0.12, head), t);
    softPool(under, s, { x: 0, y: 1, w: 190, flat: flat * 0.7 }, 0x17132b, 0.26 * a, plain ? 3 : 6);
    // The pearl flies ahead, over the top, and waits.
    const ahead = span(t, 0, 0.9),
      lead = curveAt([{ x: -40, y: -20 }, { x: 20, y: -20 }, { x: 100, y: -30 }, { x: 60, y: -100 }, { x: -20, y: -99 }, { x: -54, y: -92 }], easeOut(ahead));
    const tip = path[path.length - 1], back = path[path.length - 3],
      dir = Math.atan2(tip.y - back.y, tip.x - back.x),
      rears = smoothstep(0.62, 0.92, head),
      way = tip.x > 60 && rears > 0.4 ? 1 : -1;
    body(g, s, path, plain);
    pearl(g, s, lead, t, plain);
    dragonHead(g, s, { x: tip.x, y: tip.y }, way > 0 ? 0.12 : dir * 0.8, 0.92, { gape: 0.35 + 0.35 * Math.sin(t * 5), t, way: way as 1 | -1, plain });
  },
};
