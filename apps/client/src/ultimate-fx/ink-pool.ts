import type { Fx } from "../fx-engine";
import { hash } from "../fx-kits";
import { ARM } from "./kraken-arm";

/** The kraken's ink: glossy, black, with a thick shore of lobes. */
const DEEP = 0x1c1038,
  SHEEN = 0x5a3fae;

/**
 * Ink lying over part of a circle's floor (`half` a turn each side of
 * `angle`), out to `reach` of its radius and never past it.
 */
export function inkPool(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  angle: number,
  half: number,
  reach: number,
  alpha: number,
  seed: number,
  /** The floor's squash, for an area drawn as an ellipse. */
  flat = 1,
) {
  if (reach <= 0.02 || alpha <= 0) return;
  const g = fx.floorSolid,
    n = fx.lavish ? 40 : 22,
    whole = half > 3.1,
    shore = (share: number, lobes: number) => {
      const pts: { x: number; y: number }[] = [];
      if (!whole)
        // The side it spills from: ragged, inside its straight edge.
        for (const [end, order] of [
          [angle + half, [0.85, 0.6, 0.35, 0.12]],
          [angle - half, [0.12, 0.35, 0.6, 0.85]],
        ] as const)
          for (const k of order) {
            const d = r * reach * share * k,
              back = 7 * reach * hash(seed + k * 9 + end) + 10 * (1 - share);
            pts.push({
              x: x + Math.cos(end) * d + Math.cos(angle) * back,
              y: y + (Math.sin(end) * d + Math.sin(angle) * back) * flat,
            });
          }
      for (let i = 0; i <= n - (whole ? 1 : 0); i++) {
        const k = i / n,
          a = angle - half + 2 * half * k,
          // Round lobes, big and small, all inside the edge it hits.
          bay =
            0.5 + 0.5 * Math.sin(k * 23 + seed) * Math.sin(k * 41 + seed * 2.3),
          d = r * reach * share * (1 - lobes * bay * (0.6 + 0.4 * hash(i)));
        pts.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * flat });
      }
      return pts;
    };
  g.fillStyle(ARM.ink, 0.9 * alpha).fillPoints(shore(0.98, 0.1), true);
  g.fillStyle(SHEEN, 0.8 * alpha).fillPoints(shore(0.945, 0.1), true);
  g.fillStyle(DEEP, alpha).fillPoints(shore(0.92, 0.11), true);
  if (!fx.lavish) return;
  // Sky on it: long pale licks that slide as it moves.
  for (let i = 0; i < 9; i++) {
    const a = angle - half * 0.9 + 1.8 * half * hash(seed + i * 3.3),
      d = r * reach * (0.2 + 0.6 * hash(seed + i * 7.1)),
      w = (20 + 34 * hash(i * 2.9)) * reach,
      px = x + Math.cos(a) * d + 5 * Math.sin(fx.time / 420 + i),
      py = y + Math.sin(a) * d * flat;
    g.fillStyle(SHEEN, 0.55 * alpha).fillEllipse(px, py, w, w * 0.2, 16);
    g.fillStyle(ARM.wet, 0.4 * alpha).fillEllipse(
      px - w * 0.16,
      py - 1,
      w * 0.36,
      w * 0.07,
      12,
    );
  }
}
