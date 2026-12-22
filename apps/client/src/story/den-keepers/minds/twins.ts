/**
 * The Storm Twins' bond (docs/den-keepers.md, "The Twins"): two minds that
 * are fond of each other and seldom of one mind. Fizz calls and Crackle
 * comes, or won't; Fizz teases and Crackle snaps, and goes off; then one of
 * them makes it up. What each does by itself is no business of this file.
 */
import type { Twin } from "../who";
import { between, type Random } from "./life";

export interface Bond {
  /** They have fallen out. */
  cross: boolean;
  /** When there is something between them again. */
  due: number;
}
export const newBond = (now: number, random: Random): Bond => ({
  cross: false,
  due: now + between([5, 10], random) * 1000,
});

/** What passes between them: who does what, ms from now, and who goes. */
export interface Between {
  cues: readonly { who: Twin; does: string; after: number }[];
  goes?: { who: Twin; to: "near" | "far"; after: number };
}

/** How often it comes when it is called, and lets itself be teased. */
const COMES = 0.6;
const TEASES = 0.5;
/** Until the next, seconds: a quarrel is over sooner. */
const APART = [12, 20] as const,
  QUARREL = [9, 14] as const;

/** `near`: they are side by side. Changes the bond. */
export function passes(
  bond: Bond,
  near: boolean,
  now: number,
  random: Random,
): Between {
  const was = bond.cross;
  const teases = !was && near && random() < TEASES;
  bond.cross = teases;
  bond.due = now + between(teases ? QUARREL : APART, random) * 1000;
  // Sorry. Hm. All right.
  if (was)
    return {
      cues: [
        { who: "fizz", does: "calls", after: 0 },
        { who: "crackle", does: "nods", after: 1500 },
      ],
      ...(!near && { goes: { who: "fizz", to: "near", after: 2000 } }),
    };
  if (teases)
    return {
      cues: [
        { who: "fizz", does: "teases", after: 0 },
        { who: "crackle", does: "snaps", after: 1100 },
        { who: "fizz", does: "giggles", after: 2300 },
      ],
      goes: { who: "crackle", to: "far", after: 3000 },
    };
  if (near)
    return {
      cues: [
        { who: "fizz", does: "twirls", after: 0 },
        { who: "crackle", does: "nods", after: 1200 },
      ],
    };
  const comes = random() < COMES;
  return {
    cues: [
      { who: "fizz", does: "calls", after: 0 },
      { who: "crackle", does: comes ? "nods" : "refuses", after: 1500 },
    ],
    goes: comes
      ? { who: "crackle", to: "near", after: 2900 }
      : // Then it comes over itself, sooner or later.
        { who: "fizz", to: "near", after: 6500 },
  };
}
