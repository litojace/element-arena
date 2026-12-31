import type { Page } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const KEY = "ea-story-comics-read";
const allBut = (unread: readonly string[]) =>
  COMICS.map((c) => c.id).filter((id) => !unread.includes(id));

/**
 * This device has read every story comic but `unread`. A comic not read yet
 * opens by itself when its trail leads to it (story/world/world-map.ts), so
 * a spec about anything else on the trail starts with them read.
 */
export async function comicsRead(page: Page, unread: readonly string[] = []) {
  await page.addInitScript(([key, ids]) => localStorage.setItem(key, ids), [
    KEY,
    JSON.stringify(allBut(unread)),
  ] as const);
}

/** Every comic read, unless the spec has said which are (`comicsRead`). */
export async function comicsReadByDefault(page: Page) {
  await page.addInitScript(
    ([key, ids]) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, ids);
    },
    [KEY, JSON.stringify(allBut([]))] as const,
  );
}

/** The same, as the map's model takes it. */
export const ALL_READ: ReadonlySet<string> = new Set(COMICS.map((c) => c.id));
