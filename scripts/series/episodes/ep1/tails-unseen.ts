/** Where a tail in episode 1 is not seen as it does what check-film-tails.mts
 *  takes for a fault: in the film's seconds. Each was looked at picture by
 *  picture. */
const TURNS = "behind him as he turns round",
  TAILS_UNSEEN = [
    {
      ...{ who: "voltkit", from: 65.3, to: 65.8 },
      why: "out of the picture, in the dark, as he leaps to the pole",
    },
    { who: "voltkit", from: 102, to: 102.2, why: TURNS },
    { who: "voltkit", from: 105, to: 105.13, why: TURNS },
    { who: "pyranda", from: 106.95, to: 107.25, why: TURNS },
  ];

/** Why nothing is seen of what that tail does then, or nothing if it is. */
export const whyUnseen = (
  who: string,
  { from, to }: { from: number; to: number },
) =>
  TAILS_UNSEEN.find((it) => it.who === who && from >= it.from && to <= it.to)
    ?.why;
