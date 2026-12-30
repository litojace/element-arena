/** How long a limb may be in this episode, against its own length at rest
 *  (check-arms.mts), and the one place where one is a hair longer. */
const LONGEST = 1.1;
const A_HAIR_LONGER = [
  {
    ...{ who: "voltkit", limb: "legR", from: 65.4, to: 76.5, longest: 1.11 },
    // Not how he is meant to hang: an older film of this scene had 1.089, and
    // what made it 1.107 was not traced. Looked at up close, and nobody can see
    // it; let stand by the coordinator (30 Dec). Every arm keeps to LONGEST.
  },
] as const;
export const longestAllowed = (who: string, limb: string, t: number) =>
  A_HAIR_LONGER.find(
    (it) => it.who === who && it.limb === limb && t >= it.from && t <= it.to,
  )?.longest ?? LONGEST;
