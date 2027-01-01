/**
 * Where a shadow in episode 2 comes or goes at once and is meant to, in the
 * shot's seconds. Each was looked at picture by picture; a new one is looked
 * at too before it comes in here.
 */
import type { QuickMove } from "../../ep1/quick-moves";

export const SHADOWS_THAT_COME: readonly (QuickMove & { shot: number })[] = [
  {
    ...{ shot: 6, who: "pyranda's tail", from: 0.8, to: 1.1 },
    why: "turns round with its eyes shut: the tail is on its other side",
  },
  {
    ...{ shot: 10, who: "bag", from: 0.3, to: 0.4 },
    why: "is let go of where it stood, within the shadow of its holder",
  },
  {
    ...{ shot: 13, who: "cindrake", from: 0.5, to: 0.6 },
    why: "is still behind the cake, which hides its feet",
  },
  {
    ...{ shot: 13, who: "cindrake's tail", from: 0.5, to: 0.6 },
    why: "is still behind the cake, which hides it",
  },
  {
    ...{ shot: 26, who: "bag", from: 0.2, to: 0.3 },
    why: "flies up out of the paws, from within the shadow of its holder",
  },
  {
    ...{ shot: 26, who: "chestnut", from: 0.5, to: 0.75 },
    why: "flies over the bench and past its edge: its shadow there is faint",
  },
  {
    ...{ shot: 28, who: "bag", from: 0.5, to: 0.6 },
    why: "the picture is white with flour",
  },
  {
    ...{ shot: 28, who: "chestnut", from: 0.5, to: 0.6 },
    why: "the picture is white with flour",
  },
  {
    ...{ shot: 37, who: "chestnut", from: 0, to: 0.05 },
    why: "goes up in the oven's blast",
  },
  {
    ...{ shot: 37, who: "box", from: 0.08, to: 0.12 },
    why: "is thrown up by the oven's blast",
  },
  {
    ...{ shot: 37, who: "voltkit's tail", from: 0.1, to: 0.15 },
    why: "is thrown up by the oven's blast",
  },
  {
    ...{ shot: 37, who: "box", from: 0.95, to: 1 },
    why: "is so high up that what is left of its shadow is faint",
  },
  {
    ...{ shot: 39, who: "voltkit's tail", from: 0.45, to: 0.55 },
    why: "falls on its seat: the shadow is there as it lands",
  },
  {
    ...{ shot: 39, who: "box", from: 1.1, to: 1.15 },
    why: "hits the floor: what it threw from the air is under it at once",
  },
];
