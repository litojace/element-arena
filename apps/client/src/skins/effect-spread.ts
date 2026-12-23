import { EFFECT_SPREADS } from "./effect-spreads";

/** One step of a spread, in seconds. */
export const SPREAD_STEP = 0.1;

/**
 * When an entrance or victory is seen further left of the fighter than
 * `room` (rig units): seconds from its start, from the first step to the end
 * of the last one. Undefined when it stays inside. A dip in between counts
 * as past it, so whoever makes way does so once.
 */
export function spreadPast(id: string | null | undefined, room: number) {
  const past = (EFFECT_SPREADS[id ?? ""] ?? []).flatMap((left, step) =>
    left > room ? [step] : [],
  );
  if (!past.length) return undefined;
  return { from: past[0] * SPREAD_STEP, to: (past.at(-1)! + 1) * SPREAD_STEP };
}
