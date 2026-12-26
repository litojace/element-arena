import { mixColour } from "../animation/colour-cycle";
import { BandShape } from "../graphics-list/band-shape";
import { StillDrawings } from "../graphics-list/still-drawings";
import type { Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import { FIRE } from "../fire/tones";
import { SQ, onRing } from "./solids";

/** Floor melted to lava, with crust adrift on it: under Sunfire Pillar, where
 * it fills what burns to its true edge, and in the pit of Magma Leap, a hole
 * lying flat. */
const INK = 0x3a1408,
  CRUST = 0x4a2016,
  LAVA = 0xff6a1c,
  /** Gone out: matt and dark, or it would look as if it still burnt, and one
   * tone all over, or its pools would lie on the floor as flat steps. */
  COLD = 0x301b13;

const lava = new StillDrawings<string>(24);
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
  {
    /** How much of its size it has opened to. */
    grown = 1,
    /** How much of its crust is seen: 0 once it is one with the dark floor. */
    crust = 1,
    /** Where its points lie: `onDisc` for a hole, which tells of no reach. */
    round = onRing,
  }: { grown?: number; crust?: number; round?: typeof onRing } = {},
) {
  const g = fx.floorSolid,
    plates = fx.lavish ? 9 : 5;
  if ((hot > 0 && hot < 1) || (crust > 0 && crust < 1))
    meltedFloor(
      ...([g, x, y, r * grown, hot, plates, alpha, seed] as const),
      ...([alpha === 1, crust, round] as const),
    );
  else
    lava.put(
      g,
      // Seen through, its pools lie on each other; solid, side by side.
      `${seed} ${r} ${hot} ${plates} ${alpha === 1} ${crust} ${round === onRing}`,
      x,
      y,
      alpha,
      (g, own) =>
        meltedFloor(
          ...([g, 0, 0, r, hot, plates, own, seed] as const),
          ...([alpha === 1, crust, round] as const),
        ),
      { wider: grown, higher: grown },
    );
}
/** One pool of the melted floor: its share of the radius, and how deep the
 * bays in its shore are. */
interface Pool {
  share: number;
  bay: number;
  tone: number;
  alpha: number;
}
/** Points round a shore, and how much of a pool runs on under the next. */
const SHORE = 26,
  UNDER = 0.94;
const ring = new BandShape();
function meltedFloor(
  g: G,
  x: number,
  y: number,
  r: number,
  hot: number,
  plates: number,
  alpha: number,
  seed: number,
  /** It is drawn solid: what a pool hides need not be painted. */
  solid: boolean,
  crust: number,
  round: typeof onRing,
) {
  // Never out past the edge that burns, and each inside the one under it.
  const pools: Pool[] = [
      {
        share: 0.98,
        bay: 0.05,
        tone: mixColour(COLD, CRUST, hot),
        alpha: 0.88,
      },
      {
        share: 0.86,
        bay: 0.16,
        tone: mixColour(COLD, FIRE.deep, hot),
        alpha: 1,
      },
    ],
    shore = ({ share, bay }: Pool, i: number, inward = 1) =>
      round(
        x,
        y,
        r * share * inward * (1 - bay * hash(seed + (i % SHORE) * 3.1)),
        (i / SHORE) * TAU,
      );
  // Cold, it would be the tone it lies on, and only show as a step in the fade.
  if (hot > 0)
    pools.push({
      share: 0.66,
      bay: 0.24,
      tone: mixColour(COLD, LAVA, hot),
      alpha: 1,
    });
  if (hot > 0.3)
    pools.push({
      share: 0.42,
      bay: 0.34,
      tone: FIRE.gold,
      alpha: (hot - 0.3) / 0.7,
    });
  pools.forEach((pool, n) => {
    const over = pools[n + 1];
    g.fillStyle(pool.tone, pool.alpha * alpha);
    if (!solid || over?.alpha !== 1) {
      const points = Array.from({ length: SHORE }, (_, i) => shore(pool, i));
      g.fillPoints(points, true);
      return;
    }
    ring.begin();
    for (let i = 0; i <= SHORE; i++) {
      const p = shore(pool, i),
        q = shore(over, i, UNDER);
      ring.add(p.x, p.y, q.x, q.y);
    }
    ring.fill(g);
  });
  if (crust <= 0) return;
  // Plates of crust adrift on it; as it cools they grow and close. They go at
  // their size: first to the tone of the floor that has gone out, or they would
  // show through one another, then clear.
  const melted = Math.min(1, 1.1 * (1 - crust)),
    seen = alpha * Math.min(1, 10 * crust),
    ink = mixColour(INK, COLD, melted),
    tone = mixColour(CRUST, COLD, melted);
  for (let i = 0; i < plates; i++) {
    const a = (i / 9) * TAU + hash(seed + i) * 0.8,
      d = r * (0.46 + 0.36 * hash(seed + i * 5)),
      p = round(x, y, d, a),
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
    g.fillStyle(ink, 0.8 * seen).fillPoints(plate(1.5, 2), true);
    g.fillStyle(tone, seen).fillPoints(plate(0, 0), true);
  }
}
