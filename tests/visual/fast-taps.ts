import type { JSHandle, Page } from "@playwright/test";
import {
  TAP_LONGEST_MS,
  TAP_QUIET_MS,
} from "../../apps/client/src/wearing/outbox";

/** As fast as a thumb can. */
const TAP_EVERY_MS = 60;
/** A timer may go off this much before its time by the page's clock. */
const TIMER_EARLY_MS = 2;

/**
 * Taps through `choices` in turn, `count` times, inside the page: a tap sent
 * from the test waits for the runner, which on a slow one made 40 taps last
 * 32 s (31 Dec 2026). `tap` (a function in the page) makes one tap and throws
 * if it doesn't show at once. Resolves to the moment of each tap.
 */
export const tapFast = (
  page: Page,
  tap: JSHandle<(choice: string) => void>,
  choices: readonly string[],
  count: number,
): Promise<number[]> =>
  page.evaluate(
    async ({ tap, choices, count, every }) => {
      const taps: number[] = [];
      for (let i = 0; i < count; i++) {
        taps.push(performance.now());
        try {
          tap(choices[i % choices.length]);
        } catch (error) {
          throw new Error(`tap ${i}: ${(error as Error).message}`);
        }
        await new Promise((r) => setTimeout(r, every));
      }
      return taps;
    },
    { tap, choices, count, every: TAP_EVERY_MS },
  );

/**
 * The saves the game had no reason to send yet, in words: one may leave once
 * the tapping has paused for TAP_QUIET_MS, or TAP_LONGEST_MS after the one
 * before it (the first: after the first tap). Judged by the moments things
 * happened, not by a count: how many fit depends on how slow the runner is.
 */
export function hastySaves(
  taps: readonly number[],
  saves: readonly number[],
): string[] {
  return saves.flatMap((at, i) => {
    const paused = at - Math.max(...taps.filter((tap) => tap <= at));
    const waited = at - (i ? saves[i - 1] : taps[0]);
    return paused >= TAP_QUIET_MS - TIMER_EARLY_MS ||
      waited >= TAP_LONGEST_MS - TIMER_EARLY_MS
      ? []
      : [
          `save ${i + 1} of ${saves.length}: ${Math.round(paused)} ms after a tap, ${Math.round(waited)} ms after the save before it`,
        ];
  });
}
