import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import { contactShadow, cutStar, softPool, stageAt, TAU, type G, type Pt, type Stage } from "../signature/shapes";
import { brokenRound, cameIn, drawShard, goldSeams, PORCELAIN, shardOf, shardPts, type GoldTone, type Shard } from "./porcelain";

const LENGTH = 2;
const PLATE = brokenRound(8, 3);
/** It stands on its rim behind the winner, whatever the champion's height,
 *  and stays there while they jump. */
const PLATE_R = 57;

/** The floor's line on the screen, a little behind the feet. */
const s0y = (y: number, sc: number) => stageAt(x0, y, sc).at({ x: 0, y: 1 }).y;
const x0 = 0;
/** A: the pieces of a great plate fly in behind the halo and gold mends them. */
export const MENDED_PLATE = {
  length: LENGTH,
  still: 1.1,
  draw(under: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: GoldTone, _mid: Pt) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.6, LENGTH, t),
      g = aboveFloor(faded(under, a), s0y(y, sc)),
      r = PLATE_R,
      mid = { x: 0, y: -r },
      whole: Stage = { ...s, at: (p) => s.at({ x: mid.x + p.x * r, y: mid.y + p.y * r }) },
      glow = Math.sin(Math.PI * span(t, 0.42, 1.15));
    softPool(under, s, { x: 0, y: 0, w: 150, flat }, tone.light, 0.5 * glow * a, plain ? 4 : 9);
    contactShadow(under, s, { x: 0, y: 0, w: 46 }, span(t, 0.35, 0.55) * a);
    PLATE.pieces.forEach((p, i) => {
      const k = cameIn(t, i, PLATE.pieces.length, 0, 0.5),
        out = 1 - k,
        way = Math.atan2(p.mid.y, p.mid.x);
      if (k <= 0) return;
      const side = Math.cos(way) >= 0 ? 1 : -1,
        off = { x: side * out * 0.75 + p.mid.x * out * 0.6, y: out * (0.7 - p.mid.y * 0.2) };
      drawShard(faded(g, smoothstep(0, 0.4, k)), whole, shardPts(p, off, out * 2.4 * side, mix(0.7, 1, k)), p.dark, plain);
    });
    const run = easeOut(span(t, 0.42, 0.86));
    // The painted band, in the element's own colour, once it is whole.
    const band = span(t, 0.6, 0.95);
    if (band > 0) {
      for (const [q, w, al] of [[0.86, 2.4, 0.85], [0.78, 1, 0.7]] as const)
        g.lineStyle(w * s.u, tone.light, al * band).strokePoints(Array.from({ length: 48 }, (_, i) => whole.at({ x: Math.cos((i / 48) * TAU) * q, y: Math.sin((i / 48) * TAU) * q })), true, true);
      if (!plain)
        for (let i = 0; i < 12; i++) {
          const an = ((i + 0.5) / 12) * TAU,
            at = (d: number, o: number) => whole.at({ x: Math.cos(an + o) * d, y: Math.sin(an + o) * d });
          g.fillStyle(tone.light, 0.9 * band).fillPoints([at(0.93, 0), at(0.87, 0.07), at(0.79, 0), at(0.87, -0.07)], true);
        }
    }
    goldSeams(g, whole, PLATE.seams, run, glow, tone);
    // The gilded rim closes last.
    const rim = Array.from({ length: 49 }, (_, i) => ({ x: Math.cos((i / 48) * TAU - 1.57), y: Math.sin((i / 48) * TAU - 1.57) }));
    goldSeams(g, whole, [rim, rim.map((p) => ({ x: -p.x, y: p.y }))].map((l) => l.slice(0, 25)), span(t, 0.62, 0.92), glow, tone, 1.1);
    const wink = Math.sin(Math.PI * span(t, 0.88, 1.3)),
      p = whole.at({ x: -0.7, y: -0.72 });
    cutStar(g, p.x, p.y, 15 * wink * s.u, { ink: PORCELAIN.giltDark, lit: 0xffffff, shade: PORCELAIN.gilt }, wink);
  },
};

/** The vase's half width at height `v`. */
const WAIST: [number, number][] = [[0, 13], [5, 14], [12, 12], [26, 21], [44, 27], [58, 23], [68, 12], [76, 9.5], [84, 12], [88, 15.5]];
const halfAt = (v: number) => {
  const i = Math.max(1, WAIST.findIndex(([h]) => h >= v)),
    [h0, w0] = WAIST[i - 1],
    [h1, w1] = WAIST[i];
  const q = (v - h0) / (h1 - h0);
  return mix(w0, w1, q * q * (3 - 2 * q));
};
const ROWS = [0, 14, 33, 52, 70, 88];
const COLS = [-1, -0.35, 0.3, 1];
const knot = (r: number, c: number): Pt => ({
  x: c === 0 || c === 3 ? COLS[c] : COLS[c] + 0.34 * (hash(r * 7 + c) - 0.5),
  y: r === 0 || r === 5 ? ROWS[r] : ROWS[r] + 9 * (hash(r * 5 + c + 2) - 0.5),
});
/** Between two knots, down the vase's own curve. */
const along = (a: Pt, b: Pt) => Array.from({ length: 5 }, (_, i) => {
  const u = mix(a.x, b.x, i / 4), v = mix(a.y, b.y, i / 4);
  return { x: u * halfAt(v), y: -v };
});
const VASE: Shard[] = ROWS.slice(1).flatMap((_, r) =>
  COLS.slice(1).map((_, c) => {
    const [a, b, d, e] = [knot(r, c), knot(r, c + 1), knot(r + 1, c + 1), knot(r + 1, c)];
    return shardOf([...along(a, b), ...along(b, d).slice(1), ...along(d, e).slice(1), ...along(e, a).slice(1, -1)], [0.05, 0.25, 0.85][c]);
  }),
);
const VASE_SEAMS = [
  ...[1, 2, 3, 4].map((r) => [0, 1, 2].flatMap((c) => along(knot(r, c), knot(r, c + 1)))),
  ...[1, 2].flatMap((c) => [0, 1, 2, 3, 4].map((r) => along(knot(r, c), knot(r + 1, c)))),
];
/** B: a tall vase gathers itself up beside the winner and gold mends it. */
export const MENDED_VASE = {
  length: LENGTH,
  still: 1.1,
  draw(under: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: GoldTone, _mid: Pt) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.6, LENGTH, t),
      g = faded(under, a),
      X = 72,
      own: Stage = { ...s, at: (p) => s.at({ x: X + p.x, y: p.y }) },
      whole = span(t, 0.3, 0.55),
      glow = Math.sin(Math.PI * span(t, 0.5, 1.2));
    softPool(under, s, { x: X, y: 2, w: 110, flat }, tone.light, 0.55 * span(t, 0.5, 0.9) * a, plain ? 4 : 9);
    contactShadow(g, s, { x: X, y: 2, w: 34 }, whole);
    VASE.forEach((p, i) => {
      const k = cameIn(t, i, VASE.length, 0, 0.55),
        out = 1 - k,
        way = i % 2 ? 1 : -1;
      if (k <= 0) return;
      const off = { x: way * out * (30 + 26 * hash(i)), y: -p.mid.y * out * 0.96 - Math.sin(Math.PI * k) * 16 * hash(i + 4) };
      drawShard(faded(aboveFloor(g, s.at({ x: 0, y: 3 }).y), smoothstep(0, 0.3, k)), own, shardPts(p, off, out * 3 * way, 1), p.dark, plain);
    });
    // The painted bands and the sprig, in the element's colour.
    const paint = span(t, 0.6, 0.95);
    if (paint > 0) {
      const across = (v: number, dip = 3) => Array.from({ length: 9 }, (_, i) => {
        const u = i / 4 - 1;
        return own.at({ x: u * halfAt(v) * 0.97, y: -v + dip * (1 - u * u) });
      });
      for (const [v, w] of [[62, 2.4], [58.5, 1], [16, 2.2], [81, 1.8]] as const)
        g.lineStyle(w * s.u, tone.light, 0.95 * paint).strokePoints(across(v));
      if (!plain)
        for (let i = 0; i < 5; i++) {
          const an = (i / 5) * TAU - 1.57, c = own.at({ x: -3, y: -38 });
          g.fillStyle(tone.light, 0.95 * paint).fillEllipse(c.x + Math.cos(an) * 6.4 * s.u, c.y + Math.sin(an) * 6.4 * s.u, 8 * s.u, 8 * s.u, 14);
          if (i === 4) g.fillStyle(PORCELAIN.gilt, paint).fillEllipse(c.x, c.y, 6 * s.u, 6 * s.u, 12);
        }
    }
    goldSeams(g, own, VASE_SEAMS, easeOut(span(t, 0.5, 0.9)), glow, tone, 0.9);
    const lip = Array.from({ length: 9 }, (_, i) => ({ x: (i / 4 - 1) * 15.5, y: -88 }));
    goldSeams(g, own, [lip], span(t, 0.75, 0.95), glow, tone, 1.4);
    // Light comes up out of its mouth.
    const breath = span(t, 0.85, 1.2) * (1 - span(t, 1.5, 1.9)),
      m = own.at({ x: 0, y: -88 });
    if (breath > 0)
      for (const [w, h, c, al] of [[34, 27, tone.light, 0.2], [27, 24, tone.light, 0.26], [18, 20, tone.hot, 0.34], [10, 15, 0xffffff, 0.3]] as const)
        g.fillStyle(c, al * breath).fillPoints([
          { x: m.x - 13 * s.u, y: m.y }, { x: m.x - w * s.u, y: m.y - h * 0.7 * s.u }, { x: m.x - w * 0.5 * s.u, y: m.y - h * s.u }, { x: m.x + w * 0.5 * s.u, y: m.y - h * s.u }, { x: m.x + w * s.u, y: m.y - h * 0.7 * s.u }, { x: m.x + 13 * s.u, y: m.y },
        ], true);
  },
};
