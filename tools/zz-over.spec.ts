import { bubbleOverProblems } from "./comic-bubble-over";
import { bubbleProblems } from "./comic-bubble-problems";
import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
// Bubbles whose middle hangs over someone who isn't their speaker.
const IDS = (process.env.COMIC ?? "").split(",");
for (const LANG of (process.env.LANGS ?? "en").split(","))
  test(`over ${LANG}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const [w, h] = (process.env.SIZE ?? "667x375").split("x").map(Number);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w! < 1000, hasTouch: w! < 1000 });
    const page = await ctx.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), LANG);
    await openLobby(page);
    for (const id of IDS) {
      await page.evaluate((c) => void (window as any).__storyComic.open(c), id);
      const comic = page.locator(".story-comic:not(.is-closing)");
      await comic.locator(".sc-panel.is-shown").first().waitFor({ state: "attached", timeout: 40000 });
      for (let k = 0; k < 60; k++) {
        await comic.locator(".sc-reply:visible, .sc-next:visible").first().waitFor({ timeout: 20000 });
        await page.waitForTimeout(+(process.env.WAIT ?? 2600));
        const name = await comic.getAttribute("data-page");
        console.log("AT", id, name); const out = [...(await bubbleOverProblems(page)), ...(await bubbleProblems(page))];
        if (process.env.SHOTS?.split(",").includes(name!)) await page.screenshot({ path: `${process.env.OUT}/${id.slice(4)}-${name}-${LANG}.png` });
        for (const o of out) console.log(`OVER ${LANG} ${id}/${name} ${o}`);
        const reply = comic.locator(".sc-reply");
        if (await reply.first().isVisible()) await reply.first().click();
        else await comic.locator(".sc-next").click();
        await page.waitForTimeout(350);
        if (!(await comic.count()) || !(await comic.isVisible())) break;
      }
      await page.locator(".story-comic").waitFor({ state: "detached", timeout: 15000 });
    }
    await ctx.close();
  });
