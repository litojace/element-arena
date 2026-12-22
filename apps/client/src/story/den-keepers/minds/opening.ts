/**
 * Who stands where as a den opens (docs/den-keepers.md, "Between the
 * fighters"): places are tried a few times over, and the arrangement that
 * hides least of them is kept. Those who can only be on the floor first,
 * then those in the air and on the walls round them.
 */

/** Arrangements tried for each group. */
const TRIES = { first: 90, then: 30 };
/** No place at all counts as worse than any hidden one. */
const NO_PLACE = 100;

export interface OpeningAsked<Who, Place> {
  /** The hardest to place first. */
  groups: readonly (readonly Who[])[];
  /** A place for `who` with those before it where they are. */
  choose: (who: Who, placed: ReadonlyMap<Who, Place>) => Place | undefined;
  /** How much of someone there a fighter hides, 0 to 1. */
  hides: (place: Place) => number;
}

export function firstPlaces<Who, Place>({
  groups,
  choose,
  hides,
}: OpeningAsked<Who, Place>): Map<Who, Place> {
  let settled = new Map<Who, Place>();
  groups.forEach((group, g) => {
    let best: Map<Who, Place> | undefined,
      least = Infinity;
    const tries = g ? TRIES.then : TRIES.first;
    for (let i = 0; i < tries && least > 0; i++) {
      const at = new Map(settled),
        // Whoever chooses first has the best of it: each in its turn.
        turn = i % Math.max(1, group.length);
      let bad = 0;
      for (const who of [...group.slice(turn), ...group.slice(0, turn)]) {
        const place = choose(who, at);
        if (place) at.set(who, place);
        // Two a little hidden rather than one out of sight.
        bad += place ? hides(place) ** 2 : NO_PLACE;
      }
      if (bad < least) [best, least] = [at, bad];
    }
    settled = best ?? settled;
  });
  return settled;
}
