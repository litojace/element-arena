/**
 * Where somebody in episode 2 moves so fast, and is meant to, that
 * check-trembles.mts takes it for a line that trembles or jumps: in the shot's
 * seconds. Each was looked at frame by frame; a new one is looked at too before
 * it comes in here.
 */
import type { QuickMove } from "../../ep1/quick-moves";

export const QUICK_MOVES: readonly (QuickMove & { shot: number })[] = [
  { shot: 5, who: "voltkit", from: 3.2, to: 3.8, why: "throws its arms up" },
  { shot: 7, who: "voltkit", from: 0.05, to: 0.35, why: "tugged by its tail" },
  { shot: 9, who: "voltkit", from: 1, to: 1.5, why: "its foot comes down" },
  { shot: 10, who: "cindrake", from: 0.1, to: 2.8, why: "chops, three times" },
  {
    ...{ shot: 10, who: "mossloth", from: 0.65, to: 1.15 },
    why: "is pulled in, two stumbling steps",
  },
  { shot: 10, who: "pyranda", from: 0.15, to: 0.4, why: "puts its bag down" },
  {
    ...{ shot: 14, who: "cindrake", from: 0.3, to: 0.7 },
    why: 'its spoon goes up and at us on "LATE"',
  },
  { shot: 13, who: "cindrake", from: 0.6, to: 1.3, why: "marches out" },
  { shot: 27, who: "cindrake", from: 0.44, to: 0.8, why: "digs in, eyes shut" },
  {
    shot: 24,
    who: "cindrake",
    from: 0,
    to: 0.7,
    why: "leaps over the box, and grabs it",
  },
  { shot: 25, who: "voltkit", from: 0, to: 1, why: "runs in, and leaps" },
  { shot: 25, who: "voltkit", from: 0.9, to: 1.35, why: "lands" },
  {
    shot: 27,
    who: "cindrake",
    from: 2.15,
    to: 2.7,
    why: "the sack bursts on it",
  },
  {
    shot: 27,
    who: "voltkit",
    from: 1,
    to: 1.35,
    why: "its lightning leaves",
  },
  { shot: 26, who: "pyranda", from: 0.1, to: 0.35, why: "throws the bag" },
  { shot: 27, who: "voltkit", from: 0.15, to: 0.45, why: "breathes in" },
  {
    ...{ shot: 15, who: "voltkit", from: 1.3, to: 1.8 },
    why: "one arm comes down as the other goes out",
  },
  {
    ...{ shot: 16, who: "cindrake", from: 1.35, to: 1.8 },
    why: "holds its paw out for the box",
  },
  { shot: 17, who: "mossloth", from: 0, to: 1.05, why: "walks to its place" },
  { shot: 18, who: "pyranda", from: 0.1, to: 1.55, why: "counts four doors" },
  { shot: 19, who: "voltkit", from: 1.05, to: 2.55, why: "trots past" },
  {
    ...{ shot: 20, who: "cindrake", from: 2.85, to: 3.45 },
    why: "throws both arms wide",
  },
  {
    ...{ shot: 27, who: "voltkit", from: 1.3, to: 1.75 },
    why: "is thrown back by its own lightning",
  },
  { shot: 28, who: "voltkit", from: 0.4, to: 0.6, why: "the flour hides it" },
  { shot: 28, who: "mossloth", from: 0.5, to: 0.56, why: "all is white" },
  {
    ...{ shot: 28, who: "voltkit", from: 1.05, to: 1.45 },
    why: "the wave takes its eyes along, and they bump into something",
  },
  {
    shot: 29,
    who: "voltkit",
    from: 2,
    to: 2.65,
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
  { shot: 31, who: "cindrake", from: 2.8, to: 3.65, why: "a shove" },
  { shot: 31, who: "voltkit", from: 3.05, to: 3.65, why: "a shove" },
  { shot: 33, who: "voltkit", from: 0.85, to: 1.35, why: "a shove" },
  { shot: 33, who: "cindrake", from: 0.85, to: 1.35, why: "a shove" },
  { shot: 33, who: "voltkit", from: 1.7, to: 2, why: "a shove" },
  { shot: 33, who: "cindrake", from: 1.7, to: 2, why: "a shove" },
  { shot: 35, who: "pyranda", from: 2.85, to: 3.5, why: "throws" },
  {
    shot: 37,
    who: "cindrake",
    from: 0,
    to: 0.95,
    why: "thrown by the blast, lands",
  },
  { shot: 37, who: "voltkit", from: 0, to: 0.5, why: "thrown by the blast" },
  { shot: 39, who: "voltkit", from: 0.4, to: 0.85, why: "lands" },
  { shot: 41, who: "mossloth", from: 1.75, to: 2.1, why: "nods" },
  {
    shot: 45,
    who: "cindrake",
    from: 0,
    to: 1.25,
    why: "leaps up, lands, over to the bag",
  },
  { shot: 45, who: "cindrake", from: 1.2, to: 2.3, why: "bites, and chews" },
  { shot: 45, who: "cindrake", from: 2.25, to: 2.65, why: "hops for joy" },
  {
    shot: 45,
    who: "cindrake",
    from: 3.45,
    to: 4,
    why: "hops back to its place",
  },
];
