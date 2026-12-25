import { expect, test, type Page } from "@playwright/test";
import { createRoom, openLobby, pushUntilBattle, openPlayPanel, openPlayModes, openRaidHall, pickRoomMode, settle, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { shopServer } from "../../tests/visual/shop-server";
import { themed } from "./variants";
const OUT = "/tmp/claude-0/s/960173730396/scratchpad/bg";
const W = Number(process.env.W ?? 852), H = W === 852 ? 393 : 375;
const room = async (page: Page, kind: string, o: object, mode?: string) => {
  await page.evaluate(({ kind, o }) => { (window as any).__room(kind, { phase: "lobby", ...o }); }, { kind, o });
  await openPlayPanel(page);
  if (mode) await pickRoomMode(page, mode);
  await createRoom(page);
  await expect.poll(async () => { await page.evaluate(() => (window as any).__push()); return page.locator(".room-screen.is-pick > .pick-room").count(); }).toBe(1);
};
const result = async (p: Page, winner: string) => {
  await p.evaluate(() => (window as any).__room("pvp", { mode: "duel", phase: "playing" }));
  await openPlayPanel(p); await createRoom(p); await pushUntilBattle(p);
  await p.evaluate((winner) => { const w = window as any, s = w.__snap; s.phase = "finished"; s.winner = winner; s.matchId = "m1"; s.scores = winner === "me" ? { me: 3, p2: 1 } : { me: 1, p2: 3 }; w.__push(); }, winner);
  await expect(p.locator("#arena-overlay .match-sheet")).toHaveClass(/is-(victory|defeat)/);
  await p.waitForTimeout(2500);
};
const SCREENS: Record<string, (p: Page) => Promise<unknown>> = {
  lobby: async (p) => p.waitForTimeout(1500),
  settings: async (p) => { await p.locator("#home-settings").click(); await expect(p.locator("#dialog .settings-screen")).toBeVisible(); },
  missions: async (p) => { await p.click('.lobby-rail [data-lobby-action="missions"]'); await expect(p.locator(".missions-row").first()).toBeVisible(); },
  shop: async (p) => { await p.click('.lobby-rail [data-lobby-action="shop"]'); await expect(p.locator(".fit-room")).toBeVisible(); await p.click('[data-ui-section="skins"]'); await p.waitForTimeout(2500); },
  play: async (p) => openPlayModes(p),
  raids: async (p) => openRaidHall(p),
  pick: async (p) => room(p, "pvp", { mode: "teams" }, "teams"),
  win: async (p) => result(p, "me"),
  loss: async (p) => result(p, "p2"),
  raidroom: async (p) => room(p, "raid", { boss: "prismatail" }),
};
for (const name of (process.env.SCREENS ?? Object.keys(SCREENS).join(",")).split(","))
  test(name, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
    if (name === "shop" || name === "raids") await shopServer(page, { balance: 6240, cost: 500 });
    await openLobby(page);
    if (W === 852) await setInsets(page, ISLAND);
    await SCREENS[name]!(page);
    await settle(page);
    await page.waitForTimeout(600);
    // The harness has no server: its own error line is no part of the game.
    await page.evaluate(() => { for (const e of document.querySelectorAll<HTMLElement>("#arena-overlay *")) if (!e.children.length && /offline harness/.test(e.textContent ?? "")) (e.parentElement!.childElementCount <= 2 ? e.parentElement! : e).style.visibility = "hidden"; });
    const css = await page.evaluate(() => document.getElementById("ui-theme-css")!.textContent!);
    for (const v of ["now", "A", "B", "C"]) {
      await page.evaluate((c) => { document.getElementById("ui-theme-css")!.textContent = c; }, themed(css, v));
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${name}-${W}-${v}.png` });
    }
    await context.close();
  });
