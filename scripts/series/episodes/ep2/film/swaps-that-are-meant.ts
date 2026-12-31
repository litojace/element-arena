/**
 * Where somebody in episode 2 comes from behind a thing to before it while the
 * two touch, and nobody sees it change, in the shot's seconds. Each was looked
 * at picture by picture; a new one is looked at too before it comes in here.
 */
import type { QuickMove } from "../../ep1/quick-moves";

/** `past`: whom or what it comes before. */
export const SWAPS_THAT_ARE_MEANT: readonly (QuickMove & {
  shot: number;
  past: string;
})[] = [
  {
    ...{ shot: 23, who: "cindrake", past: "box", from: 2.28, to: 2.33 },
    why: "only the tip of its snout is over the box, and that is before it all along",
  },
  {
    ...{ shot: 24, who: "box", past: "cindrake", from: 0.35, to: 0.4 },
    why: "only its snout and its spoon are over the box, and they are before it all along",
  },
  {
    ...{ shot: 30, who: "box", past: "cindrake", from: 0.44, to: 0.5 },
    why: "only its head and its near arm are over the box there, and they are before it all along",
  },
  {
    ...{ shot: 36, who: "chestnut", past: "voltkit", from: 0.98, to: 1.05 },
    why: "falls behind those ears, its glow behind them all along: its fire is still clear of them",
  },
  {
    ...{ shot: 36, who: "voltkit", past: "chestnut", from: 0.98, to: 1.05 },
    why: "the same, one picture later",
  },
  {
    ...{ shot: 39, who: "box", past: "pyranda", from: 1.22, to: 1.35 },
    why: "is caught, and held from then on: in the picture nothing changes",
  },
  {
    ...{ shot: 51, who: "pyranda", past: "box", from: 0.6, to: 0.65 },
    why: "turns its back to us, its eyes shut: from there the box is behind it",
  },
  {
    ...{ shot: 51, who: "bag", past: "box", from: 1.35, to: 1.55 },
    why: "is behind Pyranda's back, and at its chest when it turns",
  },
  {
    ...{ shot: 51, who: "box", past: "mossloth", from: 0.6, to: 0.85 },
    why: "goes round behind Mossloth onto the bench, hidden by who carries it",
  },
  {
    ...{ shot: 51, who: "mossloth", past: "box", from: 0.6, to: 0.85 },
    why: "is passed by the box, hidden by who carries that",
  },
];
export const isMeant = (
  shot: number,
  { comes, past }: { comes: string; past: string },
  t: number,
) =>
  SWAPS_THAT_ARE_MEANT.some(
    (it) =>
      it.shot === shot &&
      it.who === comes &&
      it.past === past &&
      t >= it.from &&
      t <= it.to,
  );
