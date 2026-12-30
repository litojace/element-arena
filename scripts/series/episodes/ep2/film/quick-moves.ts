/**
 * Where somebody in episode 2 moves so fast, and is meant to, that
 * check-trembles.mts takes it for a line that trembles or jumps: in the shot's
 * seconds. Each was looked at frame by frame; a new one is looked at too before
 * it comes in here.
 */
import type { QuickMove } from "../../ep1/quick-moves";

export const QUICK_MOVES: readonly (QuickMove & { shot: number })[] = [
  { shot: 27, who: "cindrake", from: 0.3, to: 0.6, why: "digs in, eyes shut" },
  { shot: 24, who: "cindrake", from: 0, to: 0.4, why: "grabs the box" },
  { shot: 24, who: "voltkit", from: 0, to: 1.3, why: "runs in, hop by hop" },
  { shot: 25, who: "voltkit", from: 1.1, to: 1.5, why: "lands" },
  { shot: 26, who: "pyranda", from: 0.9, to: 1.15, why: "takes off" },
  {
    shot: 27,
    who: "cindrake",
    from: 1.3,
    to: 1.55,
    why: "the sack bursts on it",
  },
  {
    shot: 27,
    who: "voltkit",
    from: 0.65,
    to: 0.95,
    why: "its lightning leaves",
  },
  { shot: 28, who: "voltkit", from: 0.4, to: 0.5, why: "the flour hides it" },
  {
    shot: 29,
    who: "voltkit",
    from: 1.85,
    to: 2.5,
    why: "sneezes, paws on its belly",
  },
  {
    shot: 29.5,
    who: "cindrake",
    from: 0.95,
    to: 1.8,
    why: "turns to the box, and raises an arm",
  },
  {
    shot: 30,
    who: "cindrake",
    from: 0,
    to: 1.3,
    why: "leaps, lands, and pushes off",
  },
  {
    shot: 31,
    who: "cindrake",
    from: 0,
    to: 0.45,
    why: "the box is pushed back at it",
  },
  {
    shot: 31,
    who: "voltkit",
    from: 0,
    to: 0.45,
    why: "comes up against the box",
  },
  { shot: 31, who: "cindrake", from: 3.05, to: 3.65, why: "a shove" },
  { shot: 31, who: "voltkit", from: 3.05, to: 3.65, why: "a shove" },
  { shot: 33, who: "voltkit", from: 0, to: 0.4, why: "a shove" },
  { shot: 35, who: "pyranda", from: 2.85, to: 3.5, why: "throws" },
  { shot: 37, who: "cindrake", from: 0, to: 0.4, why: "thrown by the blast" },
  { shot: 37, who: "voltkit", from: 0, to: 0.5, why: "thrown by the blast" },
  { shot: 39, who: "voltkit", from: 0.4, to: 0.85, why: "lands" },
  {
    shot: 41,
    who: "cindrake",
    from: 0.3,
    to: 2.4,
    why: "walks, and its arms with it",
  },
  { shot: 41, who: "mossloth", from: 1.75, to: 2.1, why: "nods" },
];
