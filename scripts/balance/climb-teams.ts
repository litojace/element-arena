/**
 * Who climbs in the Spire's balance runs. Champions are dealt from shuffled
 * decks, one after another, so a run of climbs holds each of them equally
 * often: drawn by chance, a hundred lone climbs held eleven of one champion
 * and two of another, and a zone read 51 or 33 by the draw alone.
 */
import type { CharacterId } from "../../packages/shared/src/index.ts";
import { prng } from "../repeatable-dice";

function shuffled<T>(cards: readonly T[], roll: () => number) {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/**
 * The party of climb `seed` (from 1): `size` different champions, the same
 * ones for the same seed.
 */
export function climbTeam(
  champions: readonly CharacterId[],
  size: number,
  seed: number,
): CharacterId[] {
  const first = (seed - 1) * size,
    dealt: CharacterId[] = [];
  for (let deck = 0; dealt.length < first + size; deck++) {
    // A party may take the end of one deck and the start of the next: who is
    // among the last ones dealt comes late in the new one.
    const last = dealt.slice(-(size - 1) || dealt.length),
      next = shuffled(champions, prng(deck * 101 + size));
    dealt.push(
      ...next.filter((c) => !last.includes(c)),
      ...next.filter((c) => last.includes(c)),
    );
  }
  return dealt.slice(first, first + size);
}
