import type { G } from "../../fx-kits";
import { INK, type BoltTones } from "../../fx-bits/current";
import type { Pt } from "../../ultimate-fx/lightning";

/** Voltkit's bolt: lightning cut to a solid shape, like an enamel pin. */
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
  /** A white-hot heart down its middle (0..1), for one in flight. */
  heart?: number;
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
  if (b.heart)
    g.fillStyle(0xffffff, b.heart * alpha).fillPoints(
      [TAIL, ...OVER, NOSE, ...UNDER].map((p) =>
        at({ x: p.x * 0.62, y: p.y * 0.42 }),
      ),
      true,
    );
}
