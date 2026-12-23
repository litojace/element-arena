// What a boss attack may cost at the most (boss-effect-budget.spec.ts), in
// screens. The reasons, with today's numbers beside: docs/boss-skills/cost-new.md.
import type { RaidAttack, RaidBossId } from "../../packages/shared/src/raid";

export type Limit = { high: number; low: number };
/** Glow, smoke and pictures at their highest. */
const ORDINARY: Limit = { high: 0.15, low: 0.1 },
  SIGNATURE: Limit = { high: 0.3, low: 0.15 };
/** Flat color at its highest. */
export const FLAT = 1.25;

/** The one great attack of each. */
const SIGNATURES: Record<RaidBossId, RaidAttack> = {
  grumblecrag: "slam",
  tidewyrm: "dive",
  gloomshade: "split",
  somnara: "whale-song",
  prismatail: "light-relay",
  emberwing: "flame-ring",
  "storm-twins": "link-beam",
};
/** In the fullest fight there is, for one whose frames take no longer than today's. */
const FULL = 0.2;
/**
 * Over the ceiling in this fight, where a last chapter's attacks run into each
 * other. A level left out keeps its ceiling.
 */
const HELD: Partial<
  Record<RaidBossId, Partial<Record<RaidAttack, Partial<Limit>>>>
> = {
  // Less than half of what the drawing before cost (0.70 to 0.71).
  grumblecrag: {
    slam: { high: 0.34 },
    "twin-slam": { high: 0.27 },
    charge: { high: FULL },
    avalanche: { high: FULL },
  },
  tidewyrm: { bubbles: { high: FULL }, breaker: { high: FULL } },
  gloomshade: {
    hands: { high: FULL },
    nightfall: { high: FULL },
    pounce: { high: FULL },
  },
  // Its front is a picture a billow, all the way round the court.
  somnara: { "dream-tide": { high: 0.275, low: 0.15 } },
  emberwing: { "heat-mark": { high: FULL }, "bound-wicks": { high: FULL } },
  "storm-twins": { "mirror-charge": { high: FULL } },
};

/**
 * The limit for `attack`. In its last chapter a boss chains a second attack
 * on to some (`seen`, all that came): with the great one among them, its limit
 * counts.
 */
export function limitOf(
  boss: RaidBossId,
  attack: RaidAttack,
  seen: ReadonlySet<string>,
): Limit {
  const great = SIGNATURES[boss];
  return {
    ...(attack === great || seen.has(great) ? SIGNATURE : ORDINARY),
    ...HELD[boss]?.[attack],
  };
}
