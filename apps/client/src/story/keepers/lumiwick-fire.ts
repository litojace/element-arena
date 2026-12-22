/**
 * "A Place to Land": a brazier never hides who holds its ring. You must
 * stay in a ring for twelve seconds, and part of it is behind its brazier:
 * while someone stands there its fire crosses over to burn behind them and
 * its bowl thins, the raid's own flames (raid-emberwing-terrace-rig.ts) and
 * the phase's column (lumiwick-fx.ts) alike. It comes back once they step out.
 */
import type { Snapshot } from "@arena/shared";

type Spot = { x: number; y: number };

/** What is left of the bowl in front of someone, and how fast all of it goes. */
const PASS = { bowl: 0.35, seconds: 0.25 } as const;
/**
 * Where its fire covers a fighter (px from the bowl): this far to each side
 * and behind it, up to where the brazier is drawn over the fighter's feet.
 */
const HIDDEN = { side: 45, behind: 70, before: 30 } as const;
/** The ground line a brazier stands on: it sorts by its foot. */
export const footOf = (bowl: Spot) => bowl.y + HIDDEN.before;

/** Where the farthest back of the standing players behind this fire is. */
export function hiddenByFire({ players }: Snapshot, bowl: Spot) {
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

/** A fire's shares in front of and behind who it hid, standing at `y`. */
export interface FireSides {
  front: number;
  behind: number;
  y: number;
  /** The bowl's own strength: it stays in front. */
  brazier: number;
}
export const IN_FRONT: FireSides = { front: 1, behind: 0, y: 0, brazier: 1 };

const passes = new WeakMap<
  object,
  { clock: number; behind: number; y: number }[]
>();

/**
 * Which side a fire burns on now, eased by the clock. `key` is the layer
 * that draws it, `i` which brazier, `hidden` whom it hides (hiddenByFire).
 */
export function fireSides(
  key: object,
  i: number,
  hidden: number | undefined,
  clock: number,
): FireSides {
  let all = passes.get(key);
  if (!all) passes.set(key, (all = []));
  const last = all[i] ?? { clock, behind: 0, y: 0 };
  const by = Math.min(0.1, Math.max(0, clock - last.clock)) / PASS.seconds;
  const behind = Math.min(
    1,
    Math.max(0, last.behind + (hidden === undefined ? -by : by)),
  );
  const y = hidden ?? last.y;
  all[i] = { clock, behind, y };
  return {
    front: 1 - behind,
    behind,
    y,
    brazier: 1 - (1 - PASS.bowl) * behind,
  };
}
