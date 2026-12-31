/**
 * Which blessings a climber may choose from between floors. Three ordinary
 * cards (spireBlessingOffer), with two promises on top (29 Dec 2026):
 *
 *   - one of the three always fits what they hold: the other half of a pair,
 *     or a card they can stack;
 *   - a zone's elite gives a choice of three rares, one of them always half of
 *     a pair, so a pair never hangs on luck alone.
 *
 * Seeded by the climb, the deal and the seat, so the same climb deals the
 * same cards.
 */
import type { Ability } from "./index.js";
import {
  SPIRE_BLESSINGS,
  SPIRE_COMMON_IDS,
  SPIRE_OFFER,
  hash01,
  spireBlessingOffer,
  type SpireBlessingId,
  type SpireBlessings,
} from "./spire.js";
import {
  SPIRE_PAIRS,
  SPIRE_RARE_IDS,
  pairCompletedBy,
  type SpireRareId,
} from "./spire-rares.js";

/** How often one of a deal's three cards is a rare. */
export const SPIRE_RARE_CHANCE = 0.15;

export interface SpireDeal {
  seed: number;
  /** Which choice of the zone this is (the floor it is made before). */
  deal: number;
  seat: number;
  owned?: SpireBlessings;
  /** Climbing with nobody else: no card that only helps teammates. */
  alone?: boolean;
  /**
   * The rares this seat may get (spireRaresFor); empty for an app that
   * doesn't know them.
   */
  rares?: readonly SpireRareId[];
  /**
   * Rares only: the choice after a zone's elite, or a set's own rule. One who
   * holds too many for three gets every one left, and ordinary cards.
   */
  allRare?: boolean;
}

/** Does anything in this kit give health back? (Overflow needs it to.) */
export const kitHeals = (kit: { basic: Ability; skills: readonly Ability[] }) =>
  [kit.basic, ...kit.skills].some((a) => !!(a.heal || a.drain || a.rewind));
/** The ordinary cards that would do something for this climber. */
export const spireCommonsFor = (alone = false) =>
  SPIRE_COMMON_IDS.filter((id) => id !== "rally" || !alone);
/** The rares that would do something for this climber. */
export const spireRaresFor = (can: { heal: boolean; pet: boolean }) =>
  SPIRE_RARE_IDS.filter(
    (id) => (id !== "overflow" || can.heal) && (id !== "buddy" || can.pet),
  );

/** `ids` in this deal's own order. `salt` keeps two draws of a deal apart. */
function shuffled<T extends string>(
  ids: readonly T[],
  d: SpireDeal,
  salt: number,
) {
  return ids
    .map((id, i) => ({ id, k: hash01(d.seed, d.deal, d.seat, salt, i) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.id);
}
const canStack = (id: SpireBlessingId, owned: SpireBlessings) =>
  (owned[id] ?? 0) < SPIRE_BLESSINGS[id].values.length;

/** Does this card do more for them than for anybody else? */
export const spireCardFits = (id: SpireBlessingId, owned: SpireBlessings) =>
  !!pairCompletedBy(id, owned) || (!!owned[id] && canStack(id, owned));

function rareChoice(d: SpireDeal, open: readonly SpireRareId[]) {
  const owned = d.owned ?? {},
    order = shuffled(open, d, 101),
    halves = order.filter((id) => SPIRE_PAIRS.some((p) => p.rare === id)),
    // The half that completes a pair now, else one that can later.
    half = halves.find((id) => pairCompletedBy(id, owned)) ?? halves[0],
    three = order.filter((id) => id !== half).slice(0, half ? 2 : 3);
  return half ? shuffled([half, ...three], d, 102) : three;
}

export function spireOffer(d: SpireDeal): SpireBlessingId[] {
  const owned = d.owned ?? {},
    open = (d.rares ?? []).filter((id) => canStack(id, owned));
  if (d.allRare && open.length) {
    const golden = rareChoice(d, open);
    if (golden.length === SPIRE_OFFER) return golden;
    // Fewer left than a choice holds: every one of them, then ordinary cards.
    return [
      ...golden,
      ...spireOffer({ ...d, allRare: false, rares: [] })
        .sort((a, b) => +spireCardFits(b, owned) - +spireCardFits(a, owned))
        .slice(0, SPIRE_OFFER - golden.length),
    ];
  }
  const commons = spireCommonsFor(d.alone),
    three = spireBlessingOffer(d.seed, d.deal, d.seat, owned, commons);
  // The missing half of a pair is dealt until it is taken; short of that,
  // something to stack.
  const missing = commons.filter((id) => pairCompletedBy(id, owned)),
    stacks = commons.filter((id) => owned[id] && canStack(id, owned)),
    wanted: readonly SpireBlessingId[] = missing.length ? missing : stacks;
  if (wanted.length && !three.some((id) => wanted.includes(id)))
    three[three.length - 1] = shuffled(wanted, d, 103)[0];
  // Never in the first choice of a climb: there is nothing to go with it yet.
  if (
    open.length &&
    Object.keys(owned).length &&
    hash01(d.seed, d.deal, d.seat, 104) < SPIRE_RARE_CHANCE
  ) {
    // In the place of a card that isn't the promised one.
    const kept = three.findIndex((id) => wanted.includes(id)),
      place = three.findIndex((_, i) => i !== kept);
    three[place] = shuffled(open, d, 105)[0];
  }
  return three;
}
