import type { BossAnchors } from "../../boss-anchors/boss-anchors";

/** Whether a boss is seen from behind: 3 to 5 of its eight ways. What is on its front is then on its far side. */
export const seenFromBehind = ({ facing }: BossAnchors) =>
  facing > 2 && facing < 6;
