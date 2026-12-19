import type { Page } from "@playwright/test";

/**
 * Hold the page's requests matching `pattern` until the returned release is
 * called: a module or picture that comes late, as on a slow connection or a
 * slow phone. Call it before the page asks for them.
 */
export async function holdRequests(page: Page, pattern: RegExp) {
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(pattern, async (route) => {
    await held;
    await route.continue();
  });
  return release;
}
