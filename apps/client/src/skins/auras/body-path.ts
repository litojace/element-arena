import { spot, type AuraStage, type Pt } from "./aura-kit";

/**
 * The way a long body lies round the fighter, by floor. A ring seen from a
 * menu's low camera is an ellipse whose two ends turn tighter than a thick
 * body can: its inner edge would fold over itself. So the way round is a
 * slimmer ellipse grown `ROUND` out to every side, whose ends stay round, and
 * it is measured by its length, so folds keep one size all the way.
 */
const ROUND = 11,
  STEPS = 240;

export interface OnPath extends Pt {
  /** Straight out of the ring there, one long. */
  out: Pt;
  /** On the fighter's near side. */
  near: boolean;
}
interface Step extends OnPath {
  /** How far along the way, from its start. */
  gone: number;
}

/** The way from ring angle `from` to `to`, `reach(angle)` out. */
export function pathRound(
  from: number,
  to: number,
  reach: (a: number) => number,
) {
  const byFloor = new Map<number, Step[]>();
  const stepsOn = (flat: number) => {
    let steps = byFloor.get(flat);
    if (steps) return steps;
    steps = [];
    const floor = { x: 0, y: 0, flat } as AuraStage;
    for (let i = 0; i <= STEPS; i++) {
      const a = from + ((to - from) * i) / STEPS,
        r = reach(a),
        grow = Math.min(ROUND, r * flat * 0.9),
        // The slim ellipse, and what is square to it.
        [wide, high] = [r - grow, r * flat - grow],
        core = spot({ ...floor, flat: high / wide }, a, wide),
        [x, y] = [Math.cos(a) * high, Math.sin(a) * wide],
        long = Math.hypot(x, y),
        out = { x: x / long, y: y / long },
        p = { x: core.x + out.x * grow, y: core.y + out.y * grow },
        last = steps.at(-1);
      steps.push({
        ...p,
        out,
        near: p.y > 0,
        gone: last ? last.gone + Math.hypot(p.x - last.x, p.y - last.y) : 0,
      });
    }
    byFloor.set(flat, steps);
    return steps;
  };
  const place = (flat: number, k: number): OnPath => {
    const steps = stepsOn(flat),
      gone = Math.min(1, Math.max(0, k)) * steps[STEPS].gone;
    let [lo, hi] = [0, STEPS];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (steps[mid].gone > gone) hi = mid;
      else lo = mid;
    }
    const [p, q] = [steps[lo], steps[hi]],
      part = (gone - p.gone) / (q.gone - p.gone || 1),
      between = (one: number, other: number) => one + (other - one) * part,
      [x, y] = [between(p.out.x, q.out.x), between(p.out.y, q.out.y)],
      long = Math.hypot(x, y);
    return {
      x: between(p.x, q.x),
      y: between(p.y, q.y),
      out: { x: x / long, y: y / long },
      near: between(p.y, q.y) > 0,
    };
  };
  const known = new Map<number, Map<number, OnPath>>();
  /** The place `k` of the way along, 0 to 1. Each is kept: a body lies still,
   *  so a frame asks for the same few hundred as the last one. */
  return (flat: number, k: number): OnPath => {
    let places = known.get(flat);
    if (!places) known.set(flat, (places = new Map()));
    let at = places.get(k);
    if (!at) places.set(k, (at = place(flat, k)));
    return at;
  };
}
