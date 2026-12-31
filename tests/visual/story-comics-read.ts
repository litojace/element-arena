import type { Page } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";

/**
 * This device has read every story comic but `unread`. A comic not read yet
 * opens by itself when its trail leads to it (story/world/world-map.ts), so
 * a spec about anything else on the trail starts with them read.
 */
export async function comicsRead(page: Page, unread: readonly string[] = []) {
  await page.addInitScript(
    (ids) => localStorage.setItem("ea-story-comics-read", JSON.stringify(ids)),
    COMICS.map((c) => c.id).filter((id) => !unread.includes(id)),
  );
}
/** The same, as the map's model takes it. */
export const ALL_READ: ReadonlySet<string> = new Set(COMICS.map((c) => c.id));
