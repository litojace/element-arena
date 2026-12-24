import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, lerpColor, mix, pop, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import { contactShadow, cutStar, disc, limb, softPool, solidShape, stageAt, TAU, type G, type Pt, type Stage } from "../signature/shapes";
import type { VoidTone } from "./tone";

const STONE = { ink: 0x0b0a12, base: 0x3f3d54, lit: 0x7b7897, shade: 0x25233a };
const LENGTH = 1.7;

/** The light on the other side, brightest behind the knight, swirling in. */
function beyond(g: G, s: Stage, mid: Pt, w: number, h: number, tone: VoidTone, t: number, a: number, plain: boolean) {
  const c = s.at(mid),
    deep = lerpColor(tone.rune, 0x08060f, 0.82),
    oval = (k: number, color: number, al = 1) => g.fillStyle(color, al * a).fillEllipse(c.x, c.y, w * 2 * k * s.u, h * 2 * k * s.u, 36);
  oval(1, deep);
  for (const [k, m] of plain ? [[0.8, 0.5], [0.5, 0.1]] : [[0.88, 0.66], [0.74, 0.46], [0.6, 0.26], [0.46, 0.08]])
    oval(k, lerpColor(tone.rune, 0x08060f, m));
  oval(0.3, lerpColor(tone.rune, tone.hot, 0.6));
  const arms = plain ? 3 : 6;
  for (let i = 0; i < arms; i++) {
    const line = Array.from({ length: 6 }, (_, j) => {
      const q = j / 5, an = (i / arms) * TAU + q * 2.1 - t * 2.6, r = mix(0.95, 0.24, q);
      return { x: c.x + Math.cos(an) * w * r * s.u, y: c.y + Math.sin(an) * h * r * s.u };
    });
    g.fillStyle(tone.hot, 0.75 * a).fillPoints(limb(line, (k) => 2.6 * Math.sin(Math.PI * Math.min(1, k + 0.08)) * s.u, 9), true);
  }
}

/** A: a gate of black stone rises behind the knight, its runes light, and it
 *  opens on the light of the other side; it shuts and goes down again. */
export const VOID_GATE = {
  length: LENGTH,
  still: 0.8,
  draw(under: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: VoidTone) {
    const s = stageAt(x, y, sc),
      up = easeOut(span(t, 0, 0.3)) * (1 - easeIn(span(t, 1.28, LENGTH))),
      a = smoothstep(0, 0.1, t) * (1 - smoothstep(1.4, LENGTH, t)),
      g = faded(under, a),
      open = pop(span(t, 0.28, 0.55)) * (1 - easeIn(span(t, 1.05, 1.28))),
      lit = span(t, 0.12, 0.42),
      down = (1 - up) * 122,
      at = (u: number, v: number): Pt => s.at({ x: u, y: -v + down }),
      pen = aboveFloor(g, s.at({ x: 0, y: 2 }).y),
      line = 1.8 * s.u;
    softPool(under, s, { x: 0, y: 4, w: 210 * open, flat }, tone.rune, 0.7 * open * a, plain ? 4 : 9);
    if (open > 0.03) beyond(aboveFloor(g, s.at({ x: 0, y: 0 }).y), s, { x: 0, y: -46 + down }, 47 * Math.min(1, open), 50 * open, tone, t, 1, plain);
    for (const w of [-1, 1] as const) {
      contactShadow(g, s, { x: w * 58, y: 2, w: 30 * up }, up);
      const p = (l: number[][]) => l.map(([u, v]) => at(w * u, v));
      // The pillar, its horn, and the half of the arch it carries.
      solidShape(pen, p([[46, 0], [48, 60], [40, 78], [22, 90], [0, 95], [0, 107], [26, 103], [44, 96], [58, 106], [76, 111], [68, 98], [70, 74], [66, 60], [70, 0]]), STONE.base, STONE.ink, line);
      pen.fillStyle(w < 0 ? STONE.lit : STONE.shade).fillPoints(p(w < 0 ? [[69, 1], [65, 60], [69, 74], [67, 97], [75, 110], [60, 102], [60, 60], [62, 1]] : [[69, 1], [65, 60], [69, 74], [67, 97], [75, 110], [58, 88], [56, 60], [58, 1]]), true);
      pen.fillStyle(STONE.lit).fillPoints(p([[0, 106], [26, 102], [44, 95], [44, 91], [25, 98], [0, 102]]), true);
      solidShape(pen, p([[42, 0], [43, 10], [73, 10], [75, 0]]), STONE.base, STONE.ink, line);
      if (!plain)
        for (const v of [27, 45, 62]) pen.lineStyle(1.1 * s.u, STONE.ink, 0.8).strokePoints(p([[47, v], [67, v]]));
      // Runes climb it.
      for (const [i, r] of [[[54, 14], [60, 18], [54, 23]], [[60, 31], [54, 35], [60, 40]], [[54, 49], [60, 53], [54, 57]], [[47, 80], [52, 85], [56, 80]], [[26, 95], [32, 98], [36, 93]]].entries()) {
        const on = smoothstep(i * 0.17, i * 0.17 + 0.3, lit);
        if (on <= 0) continue;
        pen.lineStyle(4 * s.u, tone.rune, 0.6 * on).strokePoints(p(r));
        pen.lineStyle(1.7 * s.u, tone.hot, on).strokePoints(p(r));
      }
      // Its edge of light round the way through.
      pen.lineStyle(2.4 * s.u, tone.rune, Math.min(1, open)).strokePoints(p([[45.5, 1], [47, 60], [39, 77], [21, 88.6], [0, 93.6]]));
    }
    // The keystone.
    const c = at(0, 101);
    solidShape(pen, [at(-9, 101), at(0, 112), at(9, 101), at(0, 90)], tone.rune, STONE.ink, line);
    pen.fillStyle(tone.hot).fillPoints([at(-6, 101), at(0, 109), at(0, 101)], true);
    const wink = Math.sin(Math.PI * span(t, 0.36, 0.72));
    cutStar(g, c.x, c.y, 15 * wink * s.u, { ink: tone.rune, lit: 0xffffff, shade: tone.hot }, wink);
    void disc; void hash;
  },
};

/** The rim of the tear: corners round (0, 0), in turn order. */
const TEAR: Pt[] = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * TAU - Math.PI / 2,
    out = i % 2 ? 0.66 + 0.2 * hash(i + 9) : 0.92 + 0.2 * hash(i + 5),
    turn = a + 0.24 * (hash(i + 21) - 0.5);
  return { x: Math.cos(turn) * 74 * out, y: Math.sin(turn) * 50 * out };
});
/** B: the air behind the knight cracks like glass and falls open on the
 *  void; its shards hang round the hole, then snap back into place. */
export const VOID_RIFT = {
  length: 1.6,
  still: 0.75,
  draw(under: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: VoidTone) {
    const s = stageAt(x, y, sc),
      open = easeOut(span(t, 0.16, 0.46)) * (1 - easeIn(span(t, 1.12, 1.42))),
      crack = easeOut(span(t, 0, 0.18)),
      a = 1 - smoothstep(1.4, 1.6, t),
      g = faded(under, a),
      M = { x: 0, y: -56 },
      at = (p: Pt, k: number, o: Pt = { x: 0, y: 0 }): Pt => s.at({ x: M.x + p.x * k + o.x, y: M.y + p.y * k + o.y });
    softPool(under, s, { x: 0, y: 4, w: 190 * open, flat }, tone.rune, 0.6 * open * a, plain ? 4 : 9);
    // The cracks that come first.
    for (let i = 0; i < 14; i += 2) {
      const p = TEAR[i], b = TEAR[(i + 3) % 14],
        l = [at(p, 0.1), at({ x: p.x + b.x * 0.16, y: p.y + b.y * 0.16 }, 0.5 * crack), at(p, 1.04 * crack)];
      g.lineStyle(4.6 * s.u, 0x0b0a12, 0.9).strokePoints(l);
      g.lineStyle(2.2 * s.u, tone.hot).strokePoints(l);
    }
    if (open <= 0.02) return;
    const rim = TEAR.map((p) => at(p, open));
    g.lineStyle(6 * s.u, tone.rune, 0.5).strokePoints(rim, true, true);
    g.lineStyle(3.4 * s.u, tone.hot).strokePoints(rim, true, true);
    for (const [k, m] of [[1, 0.84], [0.84, 0.62], [0.66, 0.36], [0.48, 0.1]] as const)
      g.fillStyle(lerpColor(tone.rune, 0x08060f, m)).fillPoints(TEAR.map((p) => at(p, open * k)), true);
    // The void turns in there: arms of light winding in behind the knight.
    const c = at({ x: 0, y: 0 }, 1);
    for (let i = 0; i < (plain ? 3 : 5); i++) {
      const arm = Array.from({ length: 6 }, (_, j) => {
        const q = j / 5, an = (i / (plain ? 3 : 5)) * TAU + q * 1.9 - t * 1.6, r = mix(0.6, 0.2, q) * open;
        return { x: c.x + Math.cos(an) * 74 * r * s.u, y: c.y + Math.sin(an) * 50 * r * s.u };
      });
      g.fillStyle(tone.hot, 0.6).fillPoints(limb(arm, (k) => 2.2 * Math.sin(Math.PI * Math.min(1, k + 0.08)) * s.u, 9), true);
    }
    // Stars in it, drawn in toward the knight.
    if (!plain)
      for (let i = 0; i < 12; i++) {
        const q = (hash(i) + t * 0.8) % 1, an = hash(i + 30) * TAU, r = mix(0.8, 0.35, q),
          p = at({ x: Math.cos(an) * 60 * r, y: Math.sin(an) * 48 * r }, open);
        disc(g.fillStyle(tone.hot, Math.sin(Math.PI * q)), p.x, p.y, 1.8 * s.u);
      }
    // The shards that were the air, hanging round it, each catching light.
    for (let i = 0; i < 14; i += plain ? 2 : 1) {
      const p = TEAR[i], q = TEAR[(i + 1) % 14], out = open * (9 + 9 * hash(i + 2)),
        mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 },
        l = Math.hypot(mid.x, mid.y), o = { x: (mid.x / l) * out, y: (mid.y / l) * out },
        far = { x: mid.x * 1.12, y: mid.y * 1.12 };
      if (M.y + far.y + o.y > 0 || M.y + far.y + o.y < -116) continue;
      const tri = [at(p, 0.98, o), at(far, 1.05, o), at(q, 0.98, o)];
      solidShape(g, tri, lerpColor(tone.rune, 0xffffff, 0.35), 0x0b0a12, 1.3 * s.u);
      g.fillStyle(0xffffff, 0.8).fillPoints([tri[0], tri[1], { x: (tri[0].x + tri[2].x) / 2, y: (tri[0].y + tri[2].y) / 2 }], true);
    }
  },
};
