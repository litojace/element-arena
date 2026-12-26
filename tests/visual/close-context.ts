import type { BrowserContext } from "@playwright/test";

/**
 * Closes a test's own context at its end, and keeps the error that ended it.
 * When a test runs out of time Playwright closes the context itself, and
 * closing it again throws, in several wordings. From a `finally` that took
 * the place of the first error, the one that says what hung
 * (stickers.spec.ts on CI, 25 Dec 2026): so here it is only a line in the log.
 */
export async function closeContext(context: BrowserContext) {
  try {
    await context.close();
  } catch (error) {
    console.warn(`closing the context: ${String(error).split("\n")[0]}`);
  }
}
