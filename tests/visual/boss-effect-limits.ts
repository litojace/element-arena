// What a boss attack may cost at the most (boss-effect-budget.spec.ts), in
// screens. The reasons, with today's numbers beside: docs/boss-skills/cost-new.md.
import type { RaidAttack, RaidBossId } from "../../packages/shared/src/raid";

export type Limit = { high: number; low: number };
/** Glow, smoke and pictures at their highest. */
const ORDINARY: Limit = { high: 0.15, low: 0.08 },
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
/**
 * Over the ceiling in this fight, the fullest there is: held to what they
 * measure and a twentieth more. A level left out keeps its ceiling.
 */
const HELD: Partial<
  Record<RaidBossId, Partial<Record<RaidAttack, Partial<Limit>>>>
> = {
  // Under what the drawing before cost (0.36 to 0.71).
  grumblecrag: {
    slam: { high: 0.34 },
    charge: { high: 0.17, low: 0.09 },
    debris: { low: 0.105 },
    share: { low: 0.1 },
    avalanche: { high: 0.16, low: 0.09 },
    "twin-slam": { high: 0.27, low: 0.11 },
  },
  tidewyrm: {
    // Under what the drawing before cost.
    wave: { low: 0.125 },
    bubbles: { high: 0.17, low: 0.105 },
    // Walls of water fill the strip that hits; the dive comes up in one.
    dive: { low: 0.18 },
    hightide: { low: 0.18 },
    undertow: { low: 0.125 },
    breaker: { high: 0.17, low: 0.125 },
  },
  gloomshade: {
    // Under what the drawing before cost.
    pulse: { low: 0.135 },
    // One cat, or one pair of paws, for each of the four.
    split: { low: 0.185 },
    hands: { high: 0.19 },
    nightfall: { high: 0.165, low: 0.16 },
    pounce: { high: 0.175, low: 0.12 },
  },
  // Its front is a picture a billow, all the way round the court.
  somnara: { "dream-tide": { high: 0.275, low: 0.15 } },
  // Everything the last chapter adds to them: marks, wicks, trails.
  emberwing: {
    "dive-bomb": { low: 0.095 },
    "ember-rain": { low: 0.1 },
    "scorched-earth": { high: 0.215 },
    "heat-mark": { high: 0.205, low: 0.125 },
    "snuff-gale": { low: 0.09 },
    "bound-wicks": { high: 0.2, low: 0.14 },
  },
  // Under what the drawing before cost.
  "storm-twins": { "mirror-charge": { high: 0.18, low: 0.1 } },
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
