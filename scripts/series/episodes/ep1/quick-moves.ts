/**
 * Where somebody in episode 1 moves so fast, and is meant to, that
 * check-trembles.mts takes it for a line that trembles or jumps: in the film's
 * seconds. Each was looked at frame by frame; a new one is looked at too before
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
  { who: "voltkit", from: 31.9, to: 32.5, why: "springs up behind the box" },
  { who: "voltkit", from: 38.7, to: 39.8, why: "waves a paw, very sure" },
  { who: "voltkit", from: 62.4, to: 64.7, why: "up with the box, and off" },
  { who: "mossloth", from: 70, to: 70.8, why: "raps on the box" },
  { who: "voltkit", from: 97.3, to: 106.4, why: "runs, and trips" },
  { who: "pyranda", from: 101, to: 106.4, why: "runs after him, and stops" },
  { who: "voltkit", from: 145.1, to: 145.7, why: "shakes his head: not me" },
  { who: "pyranda", from: 145, to: 145.4, why: "throws his nut into the bag" },
  { who: "pyranda", from: 146.2, to: 146.7, why: "both paws up, to be seen" },
  { who: "pyranda", from: 147.6, to: 148.2, why: "shakes his head: not me" },
];
