import { expect, test, type Page } from "@playwright/test";
import { createRoom, openHub, openPlayPanel, pickRoomMode, pushUntilBattle, skipTour } from "./helpers";
import { shopServer } from "./shop-server";
/** SCRATCH: the pick room's stage and a battle court, the halo today / (a) / (b), and the Void Knight III. OUT=<folder>. */
const E = process.env;
const OUT = E.OUT ?? ".";
const CHAMP = E.CHAMP ?? "voltkit";
const VARIANTS = [
  ["today", `${CHAMP}-goldmend`, {}],
  ["a", `${CHAMP}-goldmend`, { at: "seal" }],
  ["b", `${CHAMP}-goldmend`, { at: "seal", scale: Number(E.B ?? 0.82) }],
  ["void", E.VOID ?? "voltkit-stormcrown", {}],
] as const;
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
async function start(page: Page, skin: string, t: object, phase: string) {
  await page.addInitScript(([t, champ]) => { (globalThis as any).__haloTest = t; (window as any).__savedFighter = champ; }, [t, CHAMP] as const);
  await shopServer(page, { looks: { [CHAMP]: { skin, stage: 3 } }, owned: [skin] } as any);
  await skipTour(page);
  await openHub(page);
  await page.evaluate((phase) => (window as any).__room("pvp", { mode: "duel", phase }), phase);
  await openPlayPanel(page);
  if (phase === "lobby") await pickRoomMode(page, "duel");
  await createRoom(page);
}
for (const [name, skin, t] of VARIANTS) {
  test(`pick room ${name}`, async ({ page }) => {
    test.setTimeout(240_000);
    await start(page, skin, t, "lobby");
    await expect.poll(async () => { await page.evaluate(() => (window as any).__push()); return page.locator(".room-screen.is-pick > section.pick-room").count(); }, { timeout: 60_000 }).toBe(1);
    const me = await page.evaluate(([skin, champ]) => {
      const w = window as any;
      const p = w.__snap.players.find((p: any) => p.id === "me") ?? w.__snap.players[0];
      p.character = champ; p.championLooks = { [champ]: { skin, stage: 3 } }; p.skin = skin; p.skinStage = 3;
      w.__push();
      return Object.keys(p).join(",");
    }, [skin, CHAMP] as const);
    console.log("PICK me keys " + me);
    await page.waitForTimeout(6000);
    const info = await page.evaluate(() => { const s = document.querySelector<HTMLElement>(".pr-rig"); return s ? { cls: s.className, item: s.dataset.previewItem, champ: s.dataset.previewChampion, canvas: !!s.querySelector("canvas") } : null; });
    console.log(`PICK ${name} ` + JSON.stringify(info));
    const stage = page.locator(".pr-stage").first();
    await stage.screenshot({ path: `${OUT}/pick-${CHAMP}-${name}.png` });
  });
  test(`battle ${name}`, async ({ page }) => {
    test.setTimeout(300_000);
    await start(page, skin, t, "playing");
    await pushUntilBattle(page);
    for (const [view, angle] of [["front", Math.PI / 2], ["side", Math.PI], ["back", -Math.PI / 2]] as const) {
      const at = await page.evaluate(([skin, champ, angle]) => {
        const w = window as any;
        const p = w.__snap.players.find((p: any) => p.id === "me") ?? w.__snap.players[0];
        p.character = champ; p.championLooks = { [champ]: { skin, stage: 3 } };
        p.angle = angle; p.aim = angle; p.vx = 0; p.vy = 0;
        for (let i = 0; i < 6; i++) w.__push();
        return { x: p.x, y: p.y, n: w.__snap.players.length };
      }, [skin, CHAMP, angle] as const);
      await page.waitForTimeout(1800);
      await page.evaluate(() => (window as any).__push());
      await page.waitForTimeout(400);
      console.log(`BATTLE ${name} ${view} ` + JSON.stringify(at));
      await page.screenshot({ path: `${OUT}/battle-${CHAMP}-${name}-${view}.png` });
    }
  });
}
