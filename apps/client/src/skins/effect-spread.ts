import { EFFECT_SPREADS } from "./effect-spreads";

/** One step of a spread, in seconds. */
export const SPREAD_STEP = 0.1;
/**
 * The heights a spread is measured in: each row's top, in rig units over the
 * floor. The first is what lies on the floor; INVITE stands within the
 * second alone and the third in a party.
 */
export const SPREAD_ROWS = [4, 60, 90, Infinity] as const;

/** For each row, how far each step is seen from the fighter's middle. */
export interface Spread {
  left: number[][];
  right: number[][];
}

/** Where something stands beside the fighter, in rig units. */
export interface Beside {
  side: keyof Spread;
  /** How far from the fighter's middle it starts. */
  room: number;
  /** Where it begins and ends over the floor. */
  low: number;
  tall: number;
}

/**
 * When an entrance or victory is seen where something stands: seconds from
 * its start, from the first step to the end of the last one. Undefined when
 * it stays clear. A dip in between counts as reaching it, so whoever makes
 * way does so once.
 */
export function spreadPast(id: string | null | undefined, place: Beside) {
  const past = stepsPast(id, place);
  if (!past.length) return undefined;
  return {
    from: Math.min(...past) * SPREAD_STEP,
    to: (Math.max(...past) + 1) * SPREAD_STEP,
  };
}

/** The same for its still version, which holds its moment `at` for all the
 *  `seconds` it shows (still-piece.ts). */
export const heldPast = (
  id: string | null | undefined,
  place: Beside,
  { at, seconds }: HeldMoment,
) =>
  stepsPast(id, place).includes(Math.round(at / SPREAD_STEP))
    ? { from: 0, to: seconds }
    : undefined;
export interface HeldMoment {
  at: number;
  seconds: number;
}

/** The steps at which it is seen there. */
const stepsPast = (
  id: string | null | undefined,
  { side, room, low, tall }: Beside,
) =>
  (EFFECT_SPREADS[id ?? ""]?.[side] ?? [])
    .filter(
      (_, row) =>
        low < SPREAD_ROWS[row] && (row === 0 || tall > SPREAD_ROWS[row - 1]),
    )
    .flatMap((steps) =>
      steps.flatMap((reach, step) => (reach > room ? [step] : [])),
    );
