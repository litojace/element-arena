/**
 * Where somebody in episode 1 moves so fast, and is meant to, that
 * check-trembles.mts takes it for a line that trembles or jumps, and
 * check-film-tails.mts for a tail that does: in the film's seconds. Each was looked at frame by frame; a new one is looked at too before
 * it comes in here.
 */
export interface QuickMove {
  who: string;
  from: number;
  to: number;
  why: string;
}
export const QUICK_MOVES: readonly QuickMove[] = [
  { who: "voltkit", from: 2.6, to: 3.4, why: "the box throws him off" },
  {
    who: "pyranda",
    from: 19.1,
    to: 19.7,
    why: "slides a nut out from behind the bag",
  },
  { who: "pyranda", from: 23.1, to: 23.6, why: "lets go, and is down at once" },
  { who: "voltkit", from: 32.7, to: 33.3, why: "springs up behind the box" },
  { who: "pyranda", from: 37.5, to: 37.8, why: "steps off in a hurry" },
  { who: "voltkit", from: 39.5, to: 40.6, why: "waves a paw, very sure" },
  { who: "pyranda", from: 45.2, to: 45.5, why: "steps off in a hurry" },
  { who: "voltkit", from: 63.2, to: 65.5, why: "up with the box, and off" },
  {
    who: "pyranda",
    from: 63.7,
    to: 63.9,
    why: "starts at the knock, and again at the thunder",
  },
  { who: "voltkit", from: 65.5, to: 65.9, why: "hangs on, in the dark" },
  { who: "mossloth", from: 70.8, to: 71.6, why: "raps on the box" },
  { who: "voltkit", from: 98.1, to: 107.2, why: "runs, and trips" },
  { who: "pyranda", from: 101.8, to: 107.2, why: "runs after him, and stops" },
  { who: "voltkit", from: 115, to: 116.6, why: "runs back to the box" },
  { who: "pyranda", from: 115, to: 116.6, why: "runs back to the box" },
  { who: "pyranda", from: 121.3, to: 121.6, why: "starts at the knock" },
  { who: "mossloth", from: 126.8, to: 127.2, why: "its long step comes down" },
  { who: "voltkit", from: 141.4, to: 141.8, why: "sniffs, twice, and wakes" },
  { who: "voltkit", from: 145.9, to: 146.5, why: "shakes his head: not me" },
  {
    who: "pyranda",
    from: 145.8,
    to: 146.2,
    why: "throws his nut into the bag",
  },
  { who: "pyranda", from: 147, to: 147.5, why: "both paws up, to be seen" },
  { who: "pyranda", from: 148.4, to: 149, why: "shakes his head: not me" },
];
/** The quick move of theirs that this is all in, if it is one. */
export const quickMoveOf = (
  who: string,
  { from, to }: { from: number; to: number },
) => QUICK_MOVES.find((it) => it.who === who && from >= it.from && to <= it.to);
