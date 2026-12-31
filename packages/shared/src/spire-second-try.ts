/**
 * A climb's one second try (owner's plan for 2.0, 29 Dec 2026): the first
 * floor the party loses starts again once, blessings and all; the next floor
 * lost ends the climb. A party has one between them, not one each. The server
 * plays it (apps/server/src/spire.ts), the screen says it from here.
 */

/** Seconds of countdown before the floor starts again: time to read why. */
export const SPIRE_SECOND_TRY_COUNTDOWN = 5;

/** How a floor was lost: everybody down, or its time ran out. */
export type SpireFloorLoss = "down" | "time";

export interface SpireSecondTry {
  /** The floor it was used on, and why (not there: still to use). */
  used?: { floor: number; loss: SpireFloorLoss };
}

/** The floor lost now: the try as it is after it, or null when none is left. */
export const useSecondTry = (
  tries: SpireSecondTry | undefined,
  floor: number,
  loss: SpireFloorLoss,
): SpireSecondTry | null =>
  tries && !tries.used ? { used: { floor, loss } } : null;

/** Is this floor being started again right now (between the loss and "Fight")? */
export const startingAgain = (
  climb: { floor: number; secondTry?: SpireSecondTry },
  phase: string,
) => phase === "countdown" && climb.secondTry?.used?.floor === climb.floor;
