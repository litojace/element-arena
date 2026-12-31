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
];
