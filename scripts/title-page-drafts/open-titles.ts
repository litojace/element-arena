import type { Page } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

/** Where the harness serves the drafts from. */
export const HERE = `/@fs${process.cwd()}/scripts/title-page-drafts`;
/** The Profile, open at its Titles tab: the drafts are put in its place. */
export async function openTitles(page: Page, lang: string, island = false) {
  await skipTour(page);
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  await openLobby(page);
  if (island) await setInsets(page, ISLAND);
  await page.click("#account-profile");
  await page.locator('[data-ui-profile-tab="titles"]').click();
  await page.waitForTimeout(800);
}
