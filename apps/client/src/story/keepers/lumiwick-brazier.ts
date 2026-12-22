/**
 * "A Place to Land": a brazier never hides who holds its ring. You must
 * stay in a ring for twelve seconds, and part of it is behind its brazier:
 * while someone stands there the brazier crosses over to stand behind them,
 * bowl and fire, the raid's own (raid-emberwing-terrace-rig.ts) and the
 * phase's column (lumiwick-fx.ts) alike. It comes back once they step out.
 */
import type { Snapshot } from "@arena/shared";

type Spot = { x: number; y: number };

/** How long it takes to cross over (seconds). */
const CROSSING = 0.25;
/**
 * Where it covers a fighter (px from the bowl): this far to each side
 * and behind it, up to where the brazier is drawn over the fighter's feet.
 */
const HIDDEN = { side: 45, behind: 70, before: 30 } as const;
/** The ground line a brazier stands on: it sorts by its foot. */
export const footOf = (bowl: Spot) => bowl.y + HIDDEN.before;

/** Where the farthest back of the standing players behind this brazier is. */
export function hiddenByBrazier({ players }: Snapshot, bowl: Spot) {
  const ys = players
    .filter(
      (p) =>
        p.hp > 0 &&
        !p.raidBoss &&
        Math.abs(p.x - bowl.x) < HIDDEN.side &&
        p.y > bowl.y - HIDDEN.behind &&
        p.y < footOf(bowl),
    )
    .map((p) => p.y);
  return ys.length ? Math.min(...ys) : undefined;
}

/** A brazier's shares in front of and behind who it hid, standing at `y`. */
export interface BrazierSides {
  front: number;
  behind: number;
  y: number;
}
export const IN_FRONT: BrazierSides = { front: 1, behind: 0, y: 0 };

const passes = new WeakMap<
  object,
  { clock: number; behind: number; y: number }[]
>();

/**
 * Which side a brazier stands on now, eased by the clock. `key` is the layer
 * that draws it, `i` which brazier, `hidden` whom it hides (hiddenByBrazier).
 */
export function brazierSides(
  key: object,
  i: number,
  hidden: number | undefined,
  clock: number,
): BrazierSides {
  let all = passes.get(key);
  if (!all) passes.set(key, (all = []));
  const last = all[i] ?? { clock, behind: 0, y: 0 };
  const by = Math.min(0.1, Math.max(0, clock - last.clock)) / CROSSING;
  const behind = Math.min(
    1,
    Math.max(0, last.behind + (hidden === undefined ? -by : by)),
  );
  const y = hidden ?? last.y;
  all[i] = { clock, behind, y };
  return { front: 1 - behind, behind, y };
}
