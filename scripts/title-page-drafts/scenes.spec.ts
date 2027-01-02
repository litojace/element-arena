import { test, type Browser } from "@playwright/test";
import {
  createRoom,
  openLobby,
  openPlayPanel,
  openPlaza,
  pushUntilBattle,
  skipTour,
} from "../../tests/visual/helpers";

/** What the drafts are judged against: a real fight and the real Plaza with
 *  a title worn, the two bare floors of the drafts' stage (`bare-*`, cropped
 *  by scenes.py), and today's Titles tab. */
const OUT = process.env.OUT || "test-results/title-page-drafts";
const WORN = { title: "Lone Mountain", titleColor: "#c9a46a" };
async function phone(browser: Browser, w = 852, h = 393, patch?: object) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((p) => {
    localStorage.setItem("ea-locale", "vi");
    if (p) (window as any).__accountPatch = p;
  }, patch);
  return { context, page };
}
test("a fight", async ({ browser }) => {
  const { context, page } = await phone(browser);
  await openLobby(page);
  await page.evaluate((worn) => {
    const w = window as any;
    w.__room("pvp", { mode: "duel", phase: "playing" });
    Object.assign(w.__snap.players[0], worn);
  }, WORN);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  for (let i = 0; i < 10; i++) {
    await page.evaluate(() => (window as any).__push());
    await page.waitForTimeout(250);
  }
  await page.screenshot({ path: `${OUT}/scene-fight.png` });
  await context.close();
});
test("the Plaza", async ({ browser }) => {
  const { context, page } = await phone(browser, 852, 393, WORN);
  await openPlaza(page);
  // The entrance plays out first; then a walk down, clear of the fountain.
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}/scene-plaza.png` });
  await page.addStyleTag({
    content:
      ".plaza-layer > :not(#pz-cv):not(:has(#pz-cv)), #hub-ui, .hub-top { visibility: hidden !important }",
  });
  await page.keyboard.down("ArrowDown");
  for (let i = 0; i < 3; i++) {
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/bare-plaza-${i}.png` });
  }
  await page.keyboard.up("ArrowDown");
  await context.close();
});
test("the Lobby", async ({ browser }) => {
  const { context, page } = await phone(browser);
  await openLobby(page);
  await page.addStyleTag({
    content:
      "body * { visibility: hidden !important } .lobby-backdrop, .lobby-backdrop * { visibility: visible !important }",
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/scene-lobby.png` });
  await context.close();
});
test("today", async ({ browser }) => {
  const { context, page } = await phone(browser, 667, 375);
  await openLobby(page);
  await page.click("#account-profile");
  await page.locator('[data-ui-profile-tab="titles"]').click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/today.png` });
  await context.close();
});
