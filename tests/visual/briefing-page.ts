import { expect, type Page } from "@playwright/test";
import { settle } from "./helpers";

/** A raid's, the Spire's and a story stage's briefing (briefing/page.ts). */
export const BRIEFING = "#arena-overlay .bf";
/** Its words and controls: each stands on the screen, whole. */
export const BRIEFING_PARTS = [".bf-head", ".bf-goal", ".bf-foot"].map(
  (part) => `${BRIEFING} > ${part}`,
);
/** "How to play" over it: the steps, or the rules. */
export const GUIDE = "#briefing-guide";

/** Opens the guide, as a player does, if it isn't up. */
export async function openGuide(page: Page) {
  if (!(await page.locator(GUIDE).isVisible()))
    await page.locator("#briefing-more").click();
  await expect(page.locator(GUIDE)).toBeVisible();
  await settle(page);
}
export async function closeGuide(page: Page) {
  await page.locator("#briefing-guide-close").click();
  await expect(page.locator(GUIDE)).toBeHidden();
}
