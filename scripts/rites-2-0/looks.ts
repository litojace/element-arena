import type { Page } from "@playwright/test";

export type Look = "today" | "a" | "b";

/** Puts a look on the open screen. */
export async function wearLook(page: Page, look: Look) {
  if (look === "today") return;
  throw new Error(`rites-2-0: no look "${look}" yet`);
}
