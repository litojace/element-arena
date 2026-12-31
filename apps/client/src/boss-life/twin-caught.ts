// How long a Storm Twin has been caught out (its core open, or staggered), or
// back on its guard: the battle says only whether it is.

export interface Caught {
  now: boolean;
  /** Seconds since that changed; endless if nobody saw it change. */
  age: number;
}
export function caughtAfter(
  was: Caught | undefined,
  now: boolean,
  passed: number,
  missed = false,
): Caught {
  if (!was || missed) return { now, age: Infinity };
  return now === was.now ? { now, age: was.age + passed } : { now, age: 0 };
}
