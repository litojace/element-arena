import { mixColour } from "../animation/colour-cycle";
import { StillDrawings } from "../graphics-list/still-drawings";
import type { Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import { FIRE } from "./flames";
import { SQ, onRing } from "./solids";

/** Floor melted to lava, with crust adrift on it: under Sunfire Pillar, and
 * in the pit of Magma Leap. */
const INK = 0x3a1408,
  CRUST = 0x4a2016,
  LAVA = 0xff6a1c;

const lava = new StillDrawings<string>(12);
/**
 * The floor it stands on: melted inside, crusting toward the edge. It only
 * changes shape while it cools.
 */
export function lavaFloor(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  hot: number,
  alpha: number,
  seed: number,
  /** How much of its size it has opened to. */
  grown = 1,
) {
  const g = fx.floorSolid,
    plates = fx.lavish ? 9 : 5;
  if (hot > 0 && hot < 1)
    meltedFloor(g, x, y, r * grown, hot, plates, alpha, seed);
  else
    lava.put(
      g,
      `${seed} ${r} ${hot} ${plates}`,
      x,
      y,
      alpha,
      (g, alpha) => meltedFloor(g, 0, 0, r, hot, plates, alpha, seed),
      grown,
      grown,
    );
}
function meltedFloor(
  g: G,
  x: number,
  y: number,
  r: number,
  hot: number,
  plates: number,
  alpha: number,
  seed: number,
) {
  const n = 26,
    // A shore with bays in it, never out past the edge that burns.
    pool = (share: number, bay: number) =>
      Array.from({ length: n }, (_, i) =>
        onRing(
          x,
          y,
          r * share * (1 - bay * hash(seed + (i % n) * 3.1)),
          (i / n) * TAU,
        ),
      );
  g.fillStyle(CRUST, 0.88 * alpha).fillPoints(pool(0.98, 0.05), true);
  g.fillStyle(mixColour(0x7a2410, FIRE.deep, hot), alpha).fillPoints(
    pool(0.86, 0.16),
    true,
  );
  g.fillStyle(mixColour(0x8a2c10, LAVA, hot), alpha).fillPoints(
    pool(0.66, 0.24),
    true,
  );
  if (hot > 0.3)
    g.fillStyle(FIRE.gold, (alpha * (hot - 0.3)) / 0.7).fillPoints(
      pool(0.42, 0.34),
      true,
    );
  // Plates of crust adrift on it; as it cools they grow and close.
  for (let i = 0; i < plates; i++) {
    const a = (i / 9) * TAU + hash(seed + i) * 0.8,
      d = r * (0.46 + 0.36 * hash(seed + i * 5)),
      p = onRing(x, y, d, a),
      s = r * (0.1 + 0.07 * hash(seed + i * 7)) * (1 + 0.9 * (1 - hot));
    const plate = (grow: number, down: number) =>
      Array.from({ length: 6 }, (_, c) => {
        const b = (c / 6) * TAU + hash(seed + i * 11),
          w = (s + grow) * (0.75 + 0.5 * hash(seed + i * 13 + c));
        return {
          x: p.x + Math.cos(b) * w,
          y: p.y + down + Math.sin(b) * w * SQ,
        };
      });
    g.fillStyle(INK, 0.8 * alpha).fillPoints(plate(1.5, 2), true);
    g.fillStyle(CRUST, alpha).fillPoints(plate(0, 0), true);
  }
}
