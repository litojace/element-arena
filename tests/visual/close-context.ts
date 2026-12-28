import type { Browser, BrowserContext } from "@playwright/test";
import { answers } from "./in-time";

/** How long a context may take to close (ms). */
const CLOSE_MS = 20_000;

/**
 * Closes a test's own context at its end, and keeps the error that ended it.
 * When a test runs out of time Playwright closes the context itself, and
 * closing it again throws, in several wordings. From a `finally` that took
 * the place of the first error, the one that says what hung
 * (stickers.spec.ts on CI, 25 Dec 2026): so here it is only a line in the log.
 * So is a context that never closes, which would hold the test until its
 * whole budget is gone.
 */
export async function closeContext(context: BrowserContext, ms = CLOSE_MS) {
  const closing = context.close();
  try {
    if (await answers(closing, ms)) return;
    // Given up on: its late failure is no news.
    closing.catch(() => undefined);
    console.warn(`closing the context: no answer in ${ms / 1000} s`);
  } catch (error) {
    console.warn(`closing the context: ${String(error).split("\n")[0]}`);
  }
}

/** Closes every context a test opened in `browser`, for a `test.afterEach`. */
export const closeContexts = (browser: Browser) =>
  Promise.all(browser.contexts().map((context) => closeContext(context)));
