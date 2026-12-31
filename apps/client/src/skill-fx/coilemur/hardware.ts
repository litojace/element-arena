import type { G } from "../../fx-kits";
import { INK } from "../../fx-bits/current";
import type { Pt } from "../../ultimate-fx/lightning";

/**
 * What Coilemur's basic and skills are made of: copper springs, cables and the
 * red horseshoe magnet, a small sister of Electromagnet's
 * (ultimate-fx/electromagnet.ts). Tools only; light falls from above.
 */
export const RED = 0xe0403f,
  STEEL = 0xb9c3d1,
  WHITE = 0xffffff;
export interface Metal {
  body: number;
  lit: number;
  shade: number;
}
export const COPPER: Metal = { body: 0xd98236, lit: 0xffd7a0, shade: 0x8a4a22 };
export const RUBBER: Metal = { body: 0x3a3450, lit: 0x8f88b0, shade: 0x241f38 };

export interface Spring {
  /** Its middle line, 0 at the foot to 1 at the tip. */
  line: (along: number) => Pt;
  turns: number;
  /** Half across, at the foot and at the tip. */
  half: [number, number];
  /** Across the wire. */
  wire: number;
}
/** Points along half a turn of the spring's wire. */
const PER_HALF = 5;

/** A coil spring round a line: the far side of every turn, then the near one. */
export function drawSpring(
  g: G,
  s: Spring,
  alpha: number,
  metal: (along: number) => Metal = () => COPPER,
) {
  if (alpha <= 0.02) return;
  const halves = Math.round(s.turns * 2),
    n = halves * PER_HALF,
    wire = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n,
        p = s.line(k),
        a = s.line(Math.max(0, k - 0.01)),
        b = s.line(Math.min(1, k + 0.01)),
        long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        [dx, dy] = [(b.x - a.x) / long, (b.y - a.y) / long],
        half = s.half[0] + (s.half[1] - s.half[0]) * k,
        phase = (i / PER_HALF) * Math.PI,
        across = Math.cos(phase) * half,
        // Seen a little from the end, each turn is an oval.
        lean = Math.sin(phase) * half * 0.42;
      return {
        x: p.x - dy * across + dx * lean,
        y: p.y + dx * across + dy * lean,
      };
    }),
    side = (near: boolean) => {
      for (let h = near ? 0 : 1; h < halves; h += 2) {
        const turn = wire.slice(h * PER_HALF, (h + 1) * PER_HALF + 1),
          tones = metal((h + 0.5) / halves);
        g.lineStyle(s.wire + 3, INK, alpha).strokePoints(turn);
        g.lineStyle(
          s.wire,
          near ? tones.body : tones.shade,
          alpha,
        ).strokePoints(turn);
        if (near)
          g.lineStyle(s.wire * 0.4, tones.lit, alpha).strokePoints(
            turn.slice(1, -1),
          );
      }
    };
  side(false);
  side(true);
}

/** A cable along a line, lit from above; braided shows its twist. */
export function drawCable(
  g: G,
  line: Pt[],
  wide: number,
  metal: Metal,
  alpha: number,
  braided = false,
) {
  if (alpha <= 0.02 || line.length < 2) return;
  const round = (w: number, color: number, dy = 0) => {
    g.lineStyle(w, color, alpha);
    g.strokePoints(dy ? line.map((p) => ({ x: p.x, y: p.y + dy })) : line);
  };
  round(wide + 3, INK);
  round(wide, metal.body);
  round(wide * 0.36, metal.lit, -wide * 0.2);
  if (!braided) return;
  g.lineStyle(1.2, metal.shade, alpha);
  for (let i = 1; i < line.length; i++) {
    const p = line[i - 1],
      q = line[i],
      x = (p.x + q.x) / 2,
      y = (p.y + q.y) / 2,
      long = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      [dx, dy] = [(q.x - p.x) / long, (q.y - p.y) / long],
      h = wide / 2;
    g.lineBetween(
      x - dy * h - dx * h,
      y + dx * h - dy * h,
      x + dy * h + dx * h,
      y - dx * h + dy * h,
    );
  }
}

export interface Horseshoe {
  /** The middle of its bend, and the way it opens. */
  x: number;
  y: number;
  angle: number;
  /** From its middle line to its middle. */
  r: number;
}
/** The red horseshoe magnet with bare steel poles. */
export function drawMagnet(g: G, m: Horseshoe, alpha: number) {
  if (alpha <= 0.02) return;
  const cos = Math.cos(m.angle),
    sin = Math.sin(m.angle),
    at = (u: number, v: number): Pt => ({
      x: m.x + (cos * u - sin * v) * m.r,
      y: m.y + (sin * u + cos * v) * m.r,
    }),
    bend = Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI / 2 + (i / 10) * Math.PI;
      return at(Math.cos(a), Math.sin(a));
    }),
    red = [at(0.62, 1), ...bend, at(0.62, -1)],
    whole = [at(1.25, 1), ...bend, at(1.25, -1)],
    wide = m.r * 0.82;
  g.lineStyle(wide + 3.4, INK, alpha).strokePoints(whole);
  for (const v of [1, -1]) {
    const [a, b] = [at(1.25, v), at(1.33, v)];
    g.lineStyle(wide + 3.4, INK, alpha).lineBetween(a.x, a.y, b.x, b.y);
  }
  g.lineStyle(wide, STEEL, alpha).strokePoints(whole);
  g.lineStyle(wide, RED, alpha).strokePoints(red);
  // The light along its upper side.
  g.lineStyle(wide * 0.26, 0xffb3a6, alpha).strokePoints(
    bend.map((p) => ({ x: p.x, y: p.y - wide * 0.24 })),
  );
  for (const v of [1, -1]) {
    const [a, b] = [at(0.62, v - 0.41), at(0.62, v + 0.41)];
    g.lineStyle(1.5, INK, alpha).lineBetween(a.x, a.y, b.x, b.y);
  }
}
