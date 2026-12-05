import { test } from "@playwright/test";
import { openHub, skipTour, openPlayPanel, pickRoomMode, createRoom } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const IDS = ["voltkit","cindrake","tidefin","auralynx","lumoth","mystowl","terradon","duskveil","coilemur","pyranda","glacelle","halcyra","sunbara","astrabun","wombolder","shadopus","pangrove","mossloth"];
for (const lang of ["en","vi","es","ja"])
for (const s of [{ w: 667, h: 375 }, { w: 852, h: 393, island: true }])
test(`detail ${lang} ${s.w}`, async ({ browser }) => {
  test.setTimeout(300_000);
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTour(page);
  if (lang !== "en") await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  await openHub(page);
  if ((s as any).island) await setInsets(page, ISLAND);
  await page.evaluate(() => { const w = window as any; w.__room("pvp", { mode: "teams", phase: "lobby" }); });
  await openPlayPanel(page);
  await pickRoomMode(page, "teams");
  await createRoom(page);
  for (let i = 0; i < 6; i++) { await page.evaluate(() => (window as any).__push()); await page.waitForTimeout(200); }
  const over: string[] = [];
  for (const id of IDS) {
    if (await page.locator(`[data-pick-focus="${id}"].is-taken`).count()) continue;
    await page.locator(`[data-pick-focus="${id}"]`).dispatchEvent("click");
    const co = await page.evaluate(() => { const d = document.querySelector<HTMLElement>(".pr-combo")!; return d.scrollHeight - d.clientHeight; });
    if (co > 1) over.push(`${id}/combo:+${co}`);
    for (const k of ["0","1","2","3","basic"]) {
      await page.locator(`.pr-skills [data-pick-skill="${k}"]`).dispatchEvent("click");
      await page.waitForTimeout(60);
      const o = await page.evaluate(() => { const d = document.querySelector<HTMLElement>(".pr-skill-detail")!.getBoundingClientRect(); return d.bottom - innerHeight; });
      if (o > -4) over.push(`${id}/${k}:offscreen+${o.toFixed(0)}`);
      await page.locator(`.pr-skills [data-pick-skill="${k}"]`).dispatchEvent("click");
    }
  }
  console.log("OVER", lang, s.w, over.length, over.join(" "));
});
