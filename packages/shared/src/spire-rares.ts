/**
 * The Spire's six rare blessings and the three pairs they make (owner's plan
 * for 2.0, 29 Dec 2026). A rare is held once, never stacked, and ends with
 * the climb like every blessing. Now and then one stands in for an ordinary
 * card, and a zone's elite always gives a choice of three (spire-offers.ts).
 *
 * What each does in the fight: apps/server/src/spire-rares.ts, with the
 * numbers from here. Only an app that says it knows them is dealt one.
 */
import type { SpireBlessing, SpireBlessingId, SpireCommonId } from "./spire.js";

/** Which rares a build knows, sent as it connects (client-caps.ts). */
export const SPIRE_RARES_VERSION = 1;

export type SpireRareId =
  "domino" | "streak" | "dancer" | "finish" | "overflow" | "buddy";

export const SPIRE_RARE = {
  domino: { damage: 16, radius: 150, delay: 0.25, bossEvery: 8 },
  /** Each hit adds `step`, up to `most` hits; one count per `beat` seconds. */
  streak: { step: 0.05, most: 6, beat: 0.25 },
  /** The first skill within `window` seconds of a dash deals `bonus` more. */
  dancer: { bonus: 0.4, window: 2, lasts: 4 },
  /** A shield worth this share of your health, for `seconds`. */
  finish: { share: 0.25, seconds: 5 },
  /** Healing past full fills a shield up to `share`, gone `seconds` after. */
  overflow: { share: 0.2, seconds: 6 },
  /** The pet's power goes off `chance` times as often and rests `rest` as long. */
  buddy: { chance: 1.6, rest: 0.6 },
} as const;

/** What a climber's rares are doing right now, for the screen. */
export interface SpireRareState {
  /** The shield, as a share of full health. */
  ward?: number;
  /** Hot Streak's hits in a row. */
  streak?: number;
  /** Dash Dancer is ready for the next skill. */
  dash?: true;
}

const rare = (
  name: string,
  tag: string,
  text: string,
  value: number,
  unit: SpireBlessing["unit"] = "percent",
): SpireBlessing => ({ name, tag, text, values: [value], unit, rare: true });

export const SPIRE_RARE_BLESSINGS: Record<SpireRareId, SpireBlessing> = {
  domino: rare(
    "Domino",
    "Damage",
    `Foes you beat explode for {v} damage around them. On a boss, every ${SPIRE_RARE.domino.bossEvery}th hit does.`,
    SPIRE_RARE.domino.damage,
    "flat",
  ),
  streak: rare(
    "Hot Streak",
    "Damage",
    `Each hit in a row deals {v} more, up to ${SPIRE_RARE.streak.most} hits. Getting hit ends it.`,
    SPIRE_RARE.streak.step,
  ),
  dancer: rare(
    "Dash Dancer",
    "Dash",
    "The first skill you use after a dash deals {v} more damage.",
    SPIRE_RARE.dancer.bonus,
  ),
  finish: rare(
    "Big Finish",
    "Ultimate",
    `Your ultimate gives you a shield worth {v} of your health for ${SPIRE_RARE.finish.seconds} s.`,
    SPIRE_RARE.finish.share,
  ),
  overflow: rare(
    "Overflow",
    "Healing",
    "Healing past full health becomes a shield, up to {v} of your health.",
    SPIRE_RARE.overflow.share,
  ),
  buddy: rare(
    "Buddy System",
    "Pet",
    "Your pet's power goes off more often and rests {v} less.",
    1 - SPIRE_RARE.buddy.rest,
  ),
};
export const SPIRE_RARE_IDS = Object.keys(
  SPIRE_RARE_BLESSINGS,
) as SpireRareId[];

// ----------------------------------------------------------------- Pairs
export type SpirePairId = "livewire" | "feast" | "encore";
export interface SpirePair {
  id: SpirePairId;
  /** The ordinary half, and the rare one. */
  common: SpireCommonId;
  rare: SpireRareId;
  name: string;
  text: string;
}
/** Two blessings that do something more when one climber holds both. */
export const SPIRE_PAIR = {
  /** Seconds the trail stays (1.2 alone), and how long it slows a foe. */
  livewire: { fade: 2.4, slow: 0.8 },
  /**
   * What Harvest heals goes to the shield too, which holds more. A boss has
   * no Echoes to finish: every `bossEvery`-th hit on it counts as one. That
   * is what the pair is worth at a boss: +3 points of a climb without it,
   * +11 at every 25th hit, +19 at every 10th (the other rares: 0 to +6).
   */
  feast: { share: 0.3, bossEvery: 30 },
  /** Ultimate charge a broken shield gives back (of 1). */
  encore: { refund: 0.25 },
} as const;
export const SPIRE_PAIRS: readonly SpirePair[] = [
  {
    id: "livewire",
    common: "wake",
    rare: "dancer",
    name: "Electric Slide",
    text: "Your trail lasts twice as long and slows foes.",
  },
  {
    id: "feast",
    common: "harvest",
    rare: "overflow",
    name: "All You Can Eat",
    text: `Harvest fills a bigger shield too. On a boss, every ${SPIRE_PAIR.feast.bossEvery}th hit does.`,
  },
  {
    id: "encore",
    common: "surge",
    rare: "finish",
    name: "Encore",
    text: "A broken shield gives back part of your ultimate.",
  },
];
export const pairOf = (id: SpirePairId) =>
  SPIRE_PAIRS.find((p) => p.id === id)!;
type Hand = Partial<Record<SpireBlessingId, number>>;
export const holdsPair = (hand: Hand | undefined, id: SpirePairId) => {
  const pair = pairOf(id);
  return !!hand?.[pair.common] && !!hand[pair.rare];
};
/** The pair this card completes for someone holding `hand`, if any. */
export const pairCompletedBy = (card: SpireBlessingId, hand: Hand = {}) =>
  hand[card]
    ? undefined
    : SPIRE_PAIRS.find(
        (p) =>
          (p.common === card && hand[p.rare]) ||
          (p.rare === card && hand[p.common]),
      );
