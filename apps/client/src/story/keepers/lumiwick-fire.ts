/**
 * "A Place to Land": a brazier never hides who holds its ring. You must
 * stay in a ring for twelve seconds, and part of it is behind its brazier:
 * while someone stands there the brazier thins and its fire sinks, the
 * raid's own (raid-emberwing-terrace-rig.ts) and the phase's column
 * (lumiwick-fx.ts) alike, and both come back once they step out.
 */
import type { Snapshot } from "@arena/shared";

type Spot = { x: number; y: number };

/** How much of a fire is left in front of someone, and how fast it gets there. */
const VEIL = { tall: 0.5, alpha: 0.35, seconds: 0.25 } as const;
/**
 * Where its fire covers a fighter (px from the bowl): this far to each side
 * and behind it, up to where the brazier is drawn over the fighter's feet.
 */
const HIDDEN = { side: 45, behind: 70, before: 30 } as const;

/** Someone standing stands behind this bowl's fire. */
export const flameHides = ({ players }: Snapshot, bowl: Spot) =>
  players.some(
    (p) =>
      p.hp > 0 &&
      !p.raidBoss &&
      Math.abs(p.x - bowl.x) < HIDDEN.side &&
      p.y > bowl.y - HIDDEN.behind &&
      p.y < bowl.y + HIDDEN.before,
  );

const veils = new WeakMap<object, { clock: number; veil: number }[]>();

/**
 * A fire's share of its height and strength now, eased by the clock. `key`
 * is the layer that draws it, `i` which brazier.
 */
export function flameVeil(
  key: object,
  i: number,
  hides: boolean,
  clock: number,
) {
  let all = veils.get(key);
  if (!all) veils.set(key, (all = []));
  const last = all[i] ?? { clock, veil: 0 };
  const by = Math.min(0.1, Math.max(0, clock - last.clock)) / VEIL.seconds;
  const veil = Math.min(1, Math.max(0, last.veil + (hides ? by : -by)));
  all[i] = { clock, veil };
  return {
    tall: 1 - (1 - VEIL.tall) * veil,
    alpha: 1 - (1 - VEIL.alpha) * veil,
  };
}
