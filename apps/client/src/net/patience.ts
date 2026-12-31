import { ApiProblem } from "./api-problem";

/*
 * Asking the server again, quietly, when it said "too many requests" (429)
 * or didn't answer: the player sees nothing unless it keeps failing. Only
 * for what may safely be asked twice: a read, or a choice of what to wear.
 * Never a purchase or a claim.
 */

/** How long to wait before asking again (ms), or null: give up. */
export type Patience = (problem: ApiProblem, attempt: number) => number | null;

const waitOr = (problem: ApiProblem, otherwise: number) =>
  problem.retryAfterMs ?? otherwise;

/** A read: a screen is waiting, so not for long. */
export const readPatience: Patience = (problem, attempt) => {
  if (problem.status !== 429 || attempt > 3) return null;
  const wait = waitOr(problem, 1500 * attempt);
  return wait <= 5000 ? wait : null;
};
/**
 * A choice already on screen: worth up to a minute (servers before 2.0
 * count by the minute, and don't say how long is left of it).
 */
export const choicePatience: Patience = (problem, attempt) => {
  if (problem.status === 429)
    return attempt <= 6 ? waitOr(problem, 2000 * 2 ** (attempt - 1)) : null;
  // No answer, or the server's own failure (not a refusal).
  if (problem.status === undefined) return attempt <= 2 ? 1500 * attempt : null;
  return problem.status >= 500 && attempt === 1 ? 1000 : null;
};

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function patiently<T>(
  ask: () => Promise<T>,
  patience: Patience,
  sleep: (ms: number) => Promise<void> = pause,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await ask();
    } catch (error) {
      const wait =
        error instanceof ApiProblem ? patience(error, attempt) : null;
      if (wait === null) throw error;
      await sleep(wait);
    }
  }
}
