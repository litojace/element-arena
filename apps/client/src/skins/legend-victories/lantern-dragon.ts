import { smoothstep } from "../../animation/fade-curves";
import { easeOut, mix, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import { curveAt, disc, limb, softPool, solidShape, stageAt, type G, type Pt, type Stage } from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { dragonHead } from "./dragon-head";

/**
 * Hua Yun's victory, the other way: a dragon of paper lanterns arches over
 * the winner from floor to floor. Its lanterns light one after another from
 * the tail, and the last light wakes the head.
 *
 * Seconds: the arch is up by 0.4; lit from 0.35 to 0.95; it sways until 1.55
 * and goes out by 1.95.
 */
const LENGTH = 2;
const PAPER = { ink: 0x4a0b16, dark: 0x8f1a2a, base: 0xe63344, lit: 0xff8a4e, core: 0xffe9a0 };
const GOLD = { ink: 0x6a3606, base: 0xffc63a, lit: 0xfff0a8 };
const ARCH: Pt[] = [
  { x: -98, y: -14 }, { x: -92, y: -48 }, { x: -72, y: -80 }, { x: -36, y: -98 }, { x: 4, y: -101 },
  { x: 42, y: -94 }, { x: 72, y: -74 }, { x: 86, y: -46 },
];
const N = 9;

function lantern(g: G, s: Stage, p: Pt, r: number, lit: number, t: number, i: number, plain: boolean) {
  const q = s.at(p), w = r * s.u, h = w * 0.86,
    oval = (kx: number, ky: number, tone: number, a = 1) => g.fillStyle(tone, a).fillEllipse(q.x, q.y, w * 2 * kx, h * 2 * ky, 20);
  if (lit > 0) for (const k of plain ? [1.5] : [1.8, 1.55, 1.3]) oval(k, k, 0xffb347, 0.13 * lit);
  oval(1.13, 1.14, PAPER.ink);
  oval(1, 1, PAPER.dark);
  oval(1, 1, PAPER.base, lit);
  oval(0.74, 0.86, PAPER.lit, 0.9 * lit);
  oval(0.4, 0.6, PAPER.core, 0.95 * lit);
  if (!plain)
    for (const u of [-0.62, 0, 0.62])
      g.lineStyle(0.9 * s.u, PAPER.ink, 0.5).strokePoints(
        Array.from({ length: 7 }, (_, j) => {
          const v = (j / 6) * 2 - 1;
          return { x: q.x + u * w * Math.sqrt(Math.max(0, 1 - v * v * 0.8)), y: q.y + v * h };
        }),
      );
  for (const y of [-1, 1]) {
    const c = q.y + y * h * 0.96, z = w * 0.46, d = 1.9 * s.u;
    solidShape(g, [{ x: q.x - z, y: c - d }, { x: q.x + z, y: c - d }, { x: q.x + z, y: c + d }, { x: q.x - z, y: c + d }], GOLD.base, GOLD.ink, 0.9 * s.u);
  }
  // A tassel, swinging.
  const swing = 3 * Math.sin(t * 5 + i) * s.u, top = q.y + h + 1.5 * s.u;
  solidShape(g, limb([{ x: q.x, y: top }, { x: q.x + swing * 0.4, y: top + 6 * s.u }, { x: q.x + swing, y: top + 12 * s.u }], (k) => (1 + 1.9 * k) * s.u, 4), PAPER.base, PAPER.ink, 0.8 * s.u);
}

export const LANTERN_DRAGON: DrawnVictory = {
  length: LENGTH,
  still: 1.15,
  reach: { w: 230, h: 118, feet: 0.8 },
  draw(under, x, y, sc, t, flat = 0.42, plain = false) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.55, LENGTH, t),
      g = faded(under, a),
      out = easeOut(span(t, 0, 0.42)),
      at = (k: number): Pt => {
        const p = curveAt(ARCH, k * out);
        return { x: p.x + 1.6 * Math.sin(t * 3 + k * 6), y: p.y + 2.4 * Math.sin(t * 4 - k * 7) };
      };
    softPool(under, s, { x: 0, y: 1, w: 230, flat: flat * 0.7 }, 0xffa63c, 0.5 * smoothstep(0.4, 1, t) * a, plain ? 4 : 8);
    const cord = Array.from({ length: 16 }, (_, i) => s.at(at(i / 15)));
    g.lineStyle(4.6 * s.u, GOLD.ink).strokePoints(cord);
    g.lineStyle(2.4 * s.u, GOLD.base).strokePoints(cord);
    // Tail plume.
    const tail = s.at(at(0));
    for (const d of [-0.5, 0, 0.5])
      solidShape(g, limb([tail, { x: tail.x + (-3 + d * 12) * s.u, y: tail.y + 5 * s.u }, { x: tail.x + (-4 + d * 22) * s.u, y: tail.y + 12 * s.u }], (k) => 4 * (1 - k) * s.u + 0.3, 5), PAPER.base, PAPER.ink, 1 * s.u);
    for (let i = 0; i < N; i++) {
      const k = 0.05 + (i / N) * 0.93, on = pop(span(t, 0.35 + i * 0.06, 0.5 + i * 0.06));
      lantern(g, s, at(k), mix(8.5, 13, Math.min(1, i / 4)), Math.min(1, on), t, i, plain);
    }
    const tip = at(1);
    dragonHead(g, s, { x: tip.x, y: tip.y }, 0.1, 0.95, { gape: 0.2 + 0.6 * smoothstep(0.9, 1.05, t), t, way: -1, plain });
    void disc;
  },
};
