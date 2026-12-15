import { expect, test, type Page } from "@playwright/test";
import { createRoom, openHub, openPlayPanel, pickRoomMode, pushUntilBattle, skipTour } from "./helpers";
import { shopServer } from "./shop-server";
/** SCRATCH: the pick room's stage and a battle court, the halo today / (a) / (b), and the Void Knight III. OUT=<folder>. */
const E = process.env;
const OUT = E.OUT ?? ".";
const CHAMP = E.CHAMP ?? "voltkit";
const B = Number(E.B ?? 0.82);
const ALL = {
  today: ["today", `${CHAMP}-goldmend`, {}],
  a: ["a", `${CHAMP}-goldmend`, { at: "seal" }],
  b: ["b", `${CHAMP}-goldmend`, { at: "seal", scale: B }],
  c: ["c", `${CHAMP}-goldmend`, { at: "seal", scale: 0.75 }],
  d: ["d", `${CHAMP}-goldmend`, { at: "seal", scale: 0.64 }],
  void: ["void", E.VOID ?? "voltkit-stormcrown", {}],
} as const;
const VARIANTS = (E.VARIANTS ?? "today,a,b,void").split(",").map((k) => ALL[k as keyof typeof ALL]);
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
    // The other fighter wears the look and stands near: it faces where the
    // snapshot says (front = toward the camera).
    for (const [view, angle] of [["front", Math.PI / 2], ["side", Math.PI], ["back", -Math.PI / 2]] as const) {
      await page.evaluate(([skin, champ, angle]) => {
        const w = window as any;
        const me = w.__snap.players.find((p: any) => p.id === "me");
        const p = w.__snap.players.find((p: any) => p.id !== "me");
        me.championLooks = { [me.character]: { skin, stage: 3 } };
        p.character = champ; p.championLooks = { [champ]: { skin, stage: 3 } };
        p.x = me.x + 170; p.y = me.y - 95; p.vx = 0; p.vy = 0; p.angle = angle;
        for (let i = 0; i < 4; i++) w.__push();
      }, [skin, CHAMP, angle] as const);
      for (let i = 0; i < 6; i++) { await page.waitForTimeout(250); await page.evaluate(() => (window as any).__push()); }
      await page.waitForTimeout(500);
      const plate = await page.evaluate(() => {
        const e = [...document.querySelectorAll<HTMLElement>(".battle-nameplate")].filter((e) => !e.hidden && !/YOU/.test(e.textContent ?? ""))[0];
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return { cx: r.left + r.width / 2, bottom: r.bottom, t: e.textContent };
      });
      console.log(`BATTLE3 ${name} ${view} plate=${JSON.stringify(plate)}`);
      if (!plate) { await page.screenshot({ path: `${OUT}/battle3-${CHAMP}-${name}-${view}-full.png` }); continue; }
      // Native pixels: the page is drawn at 3x, the clip is in CSS px.
      await page.screenshot({ path: `${OUT}/battle3-${CHAMP}-${name}-${view}.png`, clip: { x: Math.round(plate.cx - 62), y: Math.round(plate.bottom - 34), width: 124, height: 128 } });
    }
  });
}
