/**
 * How loud the game's own sounds are (kit.ts `db`), by rank: what you must
 * hear is on top, what you hear most is at the bottom
 * (docs/audio/game-sounds.md, "The mix, by rank"). A skill is -14.6 and an
 * ultimate -10.4 (skill-audio/kits/levels.ts).
 */
export const GAME_LEVEL = {
  /** A boss's warning. */
  warning: -14,
  /** A court's hazard about to go off under you; less from beside it. */
  hazard: -18,
  /** A hit on you, a big one (battle-sounds.ts `weight`). */
  taken: -14.5,
  /** You are down. */
  fallen: -14.5,
  /** Something of the fight's: a boss's blow, a knockout, "Fight!". */
  moment: -16,
  /** A hit you land, a small one and a big one: over the thump under each. */
  dealt: -20.5,
  dealtHeavy: -18,
  /** A knockout between others. */
  othersKo: -18,
  /** Your own moves. */
  move: -23.5,
  step: -27,
  /** A hit between others, beside you; less from far. */
  others: -30,
} as const;
