import { smoothstep } from "../../../animation/fade-curves";
import { easeOut, hash, mix, pop, span } from "../../fx-timing";
import { faded } from "../../signature/pens";
import { cutStar, curveAt, stageAt, type Pt } from "../../signature/shapes";
import { PIECES } from "../moon-jar";
import { drawShard, PORCELAIN, shardPts, type GoldTone } from "../porcelain";
import type { MythicScene } from "../scene";
import {
  blossom,
  closing,
  giltEdge,
  goldBranch,
  jarSeen,
  lerp,
  OPENS,
} from "./gold-kit";

/**
 * Moon jar, direction A: the golden plum tree. The jar breaks, but its gold
 * stays: it grows out of the floor behind the champion as a great branching
 * plum, taller than the champion's own name (which fades), catches the jar's
 * pieces for leaves, and porcelain blossoms open on it.
 */
const LENGTH = 2.6;
/** Its boughs: the line, how thick at the root, when each starts to grow
 *  (0 to 1 of the growing). */
const BOUGHS: { line: Pt[]; wide: number; from: number }[] = [
  {
    line: [
      { x: 3, y: -3 },
      { x: -5, y: -40 },
      { x: 6, y: -84 },
      { x: -5, y: -124 },
      { x: 5, y: -158 },
      { x: -4, y: -180 },
    ],
    wide: 13,
    from: 0,
  },
  {
    line: [
      { x: -2, y: -32 },
      { x: -30, y: -58 },
      { x: -66, y: -70 },
      { x: -100, y: -90 },
      { x: -132, y: -90 },
      { x: -160, y: -74 },
    ],
    wide: 9.5,
    from: 0.18,
  },
  {
    line: [
      { x: 2, y: -38 },
      { x: 34, y: -56 },
      { x: 66, y: -78 },
      { x: 102, y: -84 },
      { x: 134, y: -98 },
      { x: 162, y: -86 },
    ],
    wide: 9.5,
    from: 0.22,
  },
  {
    line: [
      { x: 4, y: -88 },
      { x: -22, y: -112 },
      { x: -44, y: -122 },
      { x: -60, y: -148 },
      { x: -54, y: -164 },
    ],
    wide: 7.5,
    from: 0.34,
  },
  {
    line: [
      { x: 0, y: -100 },
      { x: 24, y: -120 },
      { x: 46, y: -130 },
      { x: 64, y: -150 },
      { x: 58, y: -168 },
    ],
    wide: 7.5,
    from: 0.38,
  },
  {
    line: [
      { x: -70, y: -72 },
      { x: -96, y: -62 },
      { x: -122, y: -60 },
      { x: -146, y: -44 },
    ],
    wide: 5.5,
    from: 0.44,
  },
  {
    line: [
      { x: 70, y: -79 },
      { x: 96, y: -64 },
      { x: 124, y: -62 },
      { x: 148, y: -46 },
    ],
    wide: 5.5,
    from: 0.46,
  },
  {
    line: [
      { x: -2, y: -128 },
      { x: -20, y: -146 },
      { x: -26, y: -170 },
    ],
    wide: 4.6,
    from: 0.52,
  },
  {
    line: [
      { x: 4, y: -140 },
      { x: 20, y: -156 },
      { x: 28, y: -178 },
    ],
    wide: 4.6,
    from: 0.54,
  },
  {
    line: [
      { x: -96, y: -88 },
      { x: -112, y: -104 },
      { x: -130, y: -108 },
    ],
    wide: 4.2,
    from: 0.56,
  },
  {
    line: [
      { x: 96, y: -84 },
      { x: 100, y: -102 },
      { x: 118, y: -110 },
    ],
    wide: 4.2,
    from: 0.58,
  },
];
/** Where each piece of the jar comes to rest: a bough and how far along. */
const LEAVES = PIECES.map((_, i) => ({
  bough: i % BOUGHS.length,
  k: i < BOUGHS.length ? 0.98 : 0.6 + 0.1 * hash(i),
}));
const FLOWERS = Array.from({ length: 34 }, (_, i) => ({
  bough: (i * 3) % BOUGHS.length,
  k: 0.4 + 0.58 * hash(i + 20),
  r: 9 + 5.5 * hash(i + 60),
  dy: (hash(i + 90) - 0.5) * 12,
}));

export const JAR_A: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 1.75,
  picture: 0.8,
  reach: { w: 340, h: 210, feet: 0.92 },
  plate: (t) => 1 - smoothstep(0.86, 1.05, t) * (1 - smoothstep(2.15, 2.5, t)),
  seen: jarSeen,
  draw(under, front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc);
    closing(under, front, s, t, flat, tone, plain);
    const left = 1 - smoothstep(2.15, LENGTH, t),
      g = faded(under, left),
      grow = span(t, OPENS - 0.02, 1.5);
    if (grow <= 0) return;
    const glow = 1 - smoothstep(1.3, 1.9, t),
      grown = (b: (typeof BOUGHS)[number]) =>
        easeOut(span(grow, b.from, Math.min(1, b.from + 0.62)));
    for (const b of [...BOUGHS].reverse())
      goldBranch(g, s, b.line, grown(b), b.wide, tone, glow);
    // The jar's pieces fly out to the boughs and hang there.
    for (const [i, p] of PIECES.entries()) {
      const leaf = LEAVES[i],
        b = BOUGHS[leaf.bough],
        end = curveAt(b.line, leaf.k),
        k = easeOut(span(t, OPENS + 0.02 * (i % 5), 1.36 + 0.05 * (i % 6))),
        at = lerp(p.mid, { x: end.x, y: end.y + 5 }, k),
        rock = 0.1 * Math.sin(t * 3 + i),
        pts = shardPts(
          p,
          { x: at.x - p.mid.x, y: at.y - p.mid.y - 16 * Math.sin(Math.PI * k) },
          k * (end.x < 0 ? -1 : 1) * (0.5 + 1.2 * hash(i + 3)) + rock,
          mix(1, 0.62, k),
        ),
        // Over the champion for the first moment only, while they part.
        pen = k < 0.16 ? faded(front, left) : g;
      drawShard(pen, s, pts, p.dark, plain);
      if (k > 0.5)
        giltEdge(faded(pen, smoothstep(0.5, 0.9, k)), pts.map(s.at), s, 1.5);
    }
    for (const [i, f] of FLOWERS.entries()) {
      if (plain && i % 2) continue;
      const c = curveAt(BOUGHS[f.bough].line, f.k),
        out = Math.abs(c.x) / 160,
        k = pop(span(t, 1.3 + out * 0.35, 1.52 + out * 0.35));
      blossom(
        g,
        s,
        { x: c.x, y: Math.max(Math.abs(c.x) > 66 ? -101 : -176, c.y + f.dy) },
        f.r * k,
        i,
        tone,
        plain,
      );
    }
    // Two glints run out along it.
    const run = span(t, 1.5, 1.95);
    if (run > 0 && run < 1)
      for (const b of BOUGHS.slice(1, 3)) {
        const p = s.at(curveAt(b.line, run));
        cutStar(
          g,
          p.x,
          p.y,
          13 * Math.sin(Math.PI * run) * s.u,
          { ink: PORCELAIN.giltDark, lit: 0xffffff, shade: PORCELAIN.gilt },
          Math.sin(Math.PI * run),
        );
      }
  },
};
