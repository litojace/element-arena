import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, mix, span } from "../fx-timing";
import { faded } from "../signature/pens";
import { softPool, stageAt, TAU, type G, type Pt, type Stage } from "../signature/shapes";
import { brokenRing, cameIn, drawShard, goldSeams, PORCELAIN, shardPts, type GoldTone } from "./porcelain";

const LENGTH = 1.7;
/** The tiles lie round the player's own ring and Aura, never over them. */
const HOLE = 0.68;
const FLOOR = brokenRing(11, 11, HOLE);
/** A: broken tiles slide in over the floor and mend under the feet; the
 *  gold runs from the middle out, and the halo rises from it. */
export const MENDED_FLOOR = {
  length: LENGTH,
  still: 0.9,
  draw(under: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: GoldTone, _mid: Pt) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.25, LENGTH, t),
      g = faded(under, a),
      R = 88,
      lie = (lift: number): Stage => ({ ...s, at: (p) => s.at({ x: p.x * R, y: p.y * R * flat - lift }) }),
      glow = Math.sin(Math.PI * span(t, 0.36, 1.1));
    softPool(under, s, { x: 0, y: 0, w: 230, flat }, tone.light, 0.7 * glow * a, plain ? 4 : 9);
    const order = FLOOR.pieces.map((p, i) => ({ p, i })).sort((q, r) => q.p.mid.y - r.p.mid.y);
    for (const { p, i } of order) {
      const k = cameIn(t, i, FLOOR.pieces.length, 0, 0.42),
        out = 1 - k,
        l = Math.hypot(p.mid.x, p.mid.y) || 1;
      if (k <= 0) continue;
      const lift = 34 * Math.sin(Math.PI * Math.min(1, k * 1.04)) * (1 - k),
        pts = shardPts(p, { x: (p.mid.x / l) * out * 0.9, y: (p.mid.y / l) * out * 0.9 }, out * 1.8 * (i % 2 ? 1 : -1));
      // The tile's own thickness, then its face.
      const pen = faded(g, smoothstep(0, 0.3, k));
      drawShard(pen, lie(lift - 3.4), pts, 1, true);
      drawShard(pen, lie(lift), pts, p.dark * 0.5, plain, 1.2);
    }
    const run = easeOut(span(t, 0.36, 0.72));
    const band = span(t, 0.5, 0.8), on = lie(0);
    if (band > 0)
      for (const [q, w] of [[0.93, 2.2], [0.76, 1.6]] as const)
        g.lineStyle(w * s.u, tone.light, 0.95 * band).strokePoints(Array.from({ length: 48 }, (_, i) => on.at({ x: Math.cos((i / 48) * TAU) * q, y: Math.sin((i / 48) * TAU) * q })), true, true);
    goldSeams(g, on, FLOOR.seams, run, glow, tone);
    const round = (q: number) => Array.from({ length: 49 }, (_, i) => ({ x: Math.cos((i / 48) * TAU + 1.57) * q, y: Math.sin((i / 48) * TAU + 1.57) * q }));
    goldSeams(g, on, [round(HOLE), round(1)], easeOut(span(t, 0.46, 0.86)), glow, tone);
    void hash; void easeIn;
  },
};

/** The jar: half width at height v from its foot, about a fighter tall. */
const JAR_H = 92;
const jarHalf = (v: number) => 14 + 32 * Math.sin(Math.PI * Math.min(1, 0.1 + (v / JAR_H) * 0.86)) ** 0.8;
const JAR = (() => {
  const rows = 5, cols = 4,
    knot = (r: number, c: number): Pt => ({
      x: (c / cols) * 2 - 1 + (c === 0 || c === cols ? 0 : 0.3 * (hash(r * 9 + c) - 0.5)),
      y: (r / rows) * JAR_H + (r === 0 || r === rows ? 0 : 10 * (hash(r * 4 + c + 3) - 0.5)),
    }),
    along = (a: Pt, b: Pt) => Array.from({ length: 5 }, (_, i) => {
      const u = mix(a.x, b.x, i / 4), v = mix(a.y, b.y, i / 4);
      return { x: Math.sin((u * Math.PI) / 2) * jarHalf(v), y: -v };
    }),
    pieces = Array.from({ length: rows * cols }, (_, n) => {
      const r = Math.floor(n / cols), c = n % cols,
        [a, b, d, e] = [knot(r, c), knot(r, c + 1), knot(r + 1, c + 1), knot(r + 1, c)],
        pts = [...along(a, b), ...along(b, d).slice(1), ...along(d, e).slice(1), ...along(e, a).slice(1, -1)];
      return { pts, mid: { x: pts.reduce((q, p) => q + p.x, 0) / pts.length, y: pts.reduce((q, p) => q + p.y, 0) / pts.length }, dark: [0, 0.15, 0.4, 0.95][c] };
    }),
    seams = [
      ...[1, 2, 3, 4].map((r) => [0, 1, 2, 3].flatMap((c) => along(knot(r, c), knot(r, c + 1)))),
      ...[1, 2, 3].flatMap((c) => [0, 1, 2, 3, 4].map((r) => along(knot(r, c), knot(r + 1, c)))),
    ];
  return { pieces, seams };
})();
/** B: the pieces of a moon jar close round the champion, gold mends it, and
 *  it breaks open again on them. In front of its own fighter only. */
export const MOON_JAR = {
  length: 1.5,
  still: 1.0,
  front: true,
  draw(g: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: GoldTone, _mid: Pt) {
    const s = stageAt(x, y, sc),
      OPEN = 0.72,
      glow = Math.sin(Math.PI * span(t, 0.36, 0.86)),
      apart = easeOut(span(t, OPEN, 1.3)),
      gone = smoothstep(OPEN + 0.18, 1.4, t);
    softPool(g, s, { x: 0, y: 2, w: 170, flat }, tone.light, 0.4 * glow, plain ? 3 : 7);
    JAR.pieces.forEach((p, i) => {
      const k = cameIn(t, i, JAR.pieces.length, 0, 0.42),
        out = 1 - k,
        way = p.mid.x >= 0 ? 1 : -1;
      if (k <= 0 || gone >= 1) return;
      const far = apart * (30 + 18 * hash(i)),
        off = t < OPEN
          ? { x: way * out * 60 + p.mid.x * out, y: -out * 14 + (p.mid.y + JAR_H / 2) * out * 0.5 }
          : { x: way * far + (p.mid.x / 46) * far * 0.9, y: apart * apart * 16 * (hash(i + 6) + 0.2) };
      drawShard(faded(g, smoothstep(0, 0.35, k) * (1 - gone)), s, shardPts(p, off, (out * 2.6 + apart * (0.5 + hash(i))) * way, 1 - 0.25 * apart), p.dark, plain);
    });
    if (t < OPEN + 0.04) {
      const mouth = s.at({ x: 0, y: -JAR_H }), up = span(t, 0.36, 0.5);
      g.fillStyle(PORCELAIN.giltDark, up).fillEllipse(mouth.x, mouth.y, 56 * s.u, 13 * s.u, 28);
      g.fillStyle(PORCELAIN.gilt, up).fillEllipse(mouth.x, mouth.y, 53 * s.u, 10 * s.u, 28);
      g.fillStyle(PORCELAIN.ink, up).fillEllipse(mouth.x, mouth.y + 0.6 * s.u, 45 * s.u, 6.4 * s.u, 28);
      g.fillStyle(tone.light, 0.6 * up).fillEllipse(mouth.x, mouth.y + 1.6 * s.u, 34 * s.u, 3.6 * s.u, 28);
      goldSeams(g, s, JAR.seams, easeOut(span(t, 0.36, 0.62)), glow, tone, 1);
      if (!plain) for (const v of [70, 65.5])
        g.lineStyle((v > 68 ? 2.8 : 1.2) * s.u, tone.light, span(t, 0.45, 0.6)).strokePoints(Array.from({ length: 11 }, (_, i) => {
          const u = i / 5 - 1;
          return s.at({ x: u * jarHalf(v) * 0.97, y: -v + 5 * (1 - u * u) });
        }));
    }
  },
};
