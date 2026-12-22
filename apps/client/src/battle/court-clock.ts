import type { Snapshot } from "@arena/shared";

/** Seconds into the live round, as the court's hazards count it (-1: not live). */
export const courtClock = (
  state: Pick<Snapshot, "phase" | "time" | "hazardClock">,
) => (state.phase === "playing" ? state.time - (state.hazardClock ?? 0) : -1);
