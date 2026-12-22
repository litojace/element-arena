import { mixColour } from "../../animation/colour-cycle";
import { hash, TAU, type G } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/lightning";

/**
 * What Voltkit's basic and skills are made of: lightning with a body, cut like
 * an enamel pin, and a current that crawls along a line. Thunderstorm's bolts
 * (ultimate-fx/lightning.ts) are the same matter, larger.
 */
export const INK = 0x17132b;
/** The second colour of it: the arc that winds round and beside the gold. */
export const ARC = 0x9fe8ff;
const WHITE = 0xffffff,
  EMBER = 0xff7a1a;

export interface BoltTones {
  body: number;
  lit: number;
  shade: number;
}
export const boltTones = (color: number): BoltTones => ({
  body: color,
  lit: mixColour(color, WHITE, 0.62),
  // A warm colour deepens to ember, a cold one (a skin's) into the dark.
  shade:
    color >> 16 > (color & 0xff)
      ? mixColour(color, EMBER, 0.5)
      : mixColour(color, INK, 0.38),
});

/** The bolt, 1 long and pointing right: two wedges, one on each side. */
const TAIL: Pt = { x: -0.5, y: -0.05 },
  NOSE: Pt = { x: 0.5, y: 0.05 },
  OVER: [Pt, Pt] = [
    { x: 0.02, y: -0.5 },
    { x: 0.1, y: -0.1 },
  ],
  UNDER: [Pt, Pt] = [
    { x: -0.02, y: 0.5 },
    { x: -0.1, y: 0.1 },
  ];

export interface CutBolt {
  x: number;
  y: number;
  /** The way its nose points. */
  angle: number;
  long: number;
  /** Across; below 0 it is seen from its other side (a bolt turning over). */
  wide: number;
}

/** A solid bolt: ink round it, the wedge under the sky lit, the other shaded. */
export function cutBolt(g: G, b: CutBolt, tones: BoltTones, alpha = 1) {
  if (alpha <= 0.02 || b.long < 1) return;
  const cos = Math.cos(b.angle),
    sin = Math.sin(b.angle),
    at = (p: Pt): Pt => ({
      x: b.x + cos * p.x * b.long - sin * p.y * b.wide,
      y: b.y + sin * p.x * b.long + cos * p.y * b.wide,
    }),
    tail = at(TAIL),
    nose = at(NOSE),
    over = OVER.map(at),
    under = UNDER.map(at),
    whole = [tail, ...over, nose, ...under],
    overLit = over[0].y < under[0].y;
  g.lineStyle(3.2, INK, alpha).strokePoints(whole, true, true);
  g.fillStyle(tones.body, alpha).fillPoints(whole, true);
  g.fillStyle(overLit ? tones.lit : tones.shade, alpha).fillPoints(
    [tail, ...over],
    true,
  );
  g.fillStyle(overLit ? tones.shade : tones.lit, alpha).fillPoints(
    [nose, ...under],
    true,
  );
}

export interface CurrentShape {
  /** The scene's clock (ms); held still, the current stands still. */
  now: number;
  seed: number;
  /** World units between kinks, and how far one strays from the line. */
  step?: number;
  stray?: number;
  /** How far its middle hangs below the line. */
  sag?: number;
}
/**
 * A live current from `from` to `to`: sharp kinks to one side and the other
 * that swell and shrink on their own, so it crawls instead of flickering.
 */
export function currentLine(
  from: Pt,
  to: Pt,
  { now, seed, step = 30, stray = 7, sag = 0 }: CurrentShape,
): Pt[] {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    long = Math.hypot(dx, dy) || 1,
    n = Math.max(2, Math.round(long / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const end = i === 0 || i === n,
      s = seed + i * 7.3,
      swell = Math.sin(now / (130 + 90 * hash(s)) + hash(s + 1) * TAU),
      slide = Math.sin(now / (210 + 90 * hash(s + 2)) + hash(s + 3) * TAU),
      k = end ? i / n : (i + slide * 0.22) / n,
      off = end ? 0 : (i % 2 ? 1 : -1) * stray * (0.6 + 0.4 * swell);
    return {
      x: from.x + dx * k - (dy / long) * off,
      y: from.y + dy * k + (dx / long) * off + sag * 4 * k * (1 - k),
    };
  });
}

/** A current drawn `wide` across, ink round it; `swell` widens each stretch. */
export function drawCurrent(
  g: G,
  line: Pt[],
  wide: number,
  tones: BoltTones,
  alpha: number,
  swell: (along: number) => number = () => 1,
) {
  if (alpha <= 0.02) return;
  const layers: [number, number, number][] = [
    [wide + 3.6, INK, 0.7],
    [wide, tones.body, 1],
    [wide * 0.45, tones.lit, 1],
  ];
  for (const [w, color, a] of layers)
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1],
        q = line[i],
        across = w * swell(i / line.length);
      g.lineStyle(across, color, a * alpha).lineBetween(p.x, p.y, q.x, q.y);
      if (i < line.length - 1 && across > 3)
        g.fillStyle(color, a * alpha).fillCircle(q.x, q.y, across / 2);
    }
}

/**
 * Short spurs off a current's kinks, each leaping out the way the kink
 * points: what makes it lightning and not a cable.
 */
export function drawSpurs(
  g: G,
  line: Pt[],
  long: number,
  tones: BoltTones,
  alpha: number,
) {
  if (alpha <= 0.02) return;
  for (let i = 1; i < line.length - 1; i += 2) {
    const [before, at, after] = [line[i - 1], line[i], line[i + 1]],
      out = {
        x: at.x - (before.x + after.x) / 2,
        y: at.y - (before.y + after.y) / 2,
      },
      far = Math.hypot(out.x, out.y);
    if (far < 1) continue;
    const reach = long * Math.min(1, far / 9),
      // It leans the way the current runs.
      way = {
        x: out.x / far + ((after.x - before.x) / 50) * 0.8,
        y: out.y / far + ((after.y - before.y) / 50) * 0.8,
      },
      tip = { x: at.x + way.x * reach, y: at.y + way.y * reach };
    g.lineStyle(4.2, INK, 0.6 * alpha).lineBetween(at.x, at.y, tip.x, tip.y);
    g.lineStyle(1.9, tones.lit, alpha).lineBetween(at.x, at.y, tip.x, tip.y);
  }
}
