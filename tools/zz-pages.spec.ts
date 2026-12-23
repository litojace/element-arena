import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
// Every page of the comics in COMIC at rest (ids by comma), one picture each.
const OUT = "/tmp/claude-0/s/602880262297/scratchpad/pages/";
const ONLY = process.env.PAGES?.split(",");
const LANG = process.env.LANG2 ?? "en";
for (const [n, w, h, i] of [
  ["667x375", 667, 375, false],
  ...(process.env.ONE ? [] : [["844x390", 844, 390, false]]),
] as [string, number, number, boolean][])
  for (const id of (process.env.COMIC ?? "ch4.evening").split(","))
    test(`${id} ${n}`, async ({ browser }) => {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      });
      const page = await ctx.newPage();
      page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 300)));
      page.on("pageerror", (e) => console.log("PAGEERROR", (e.stack ?? e.message).slice(0, 600)));
      await skipTour(page);
      await page.addInitScript((l) => localStorage.setItem("ea-locale", l), LANG);
      await openLobby(page);
      if (i) await setInsets(page, ISLAND);
      await page.evaluate((c) => void (window as any).__storyComic.open(c), id);
      const comic = page.locator(".story-comic");
      await comic.locator(".sc-panel.is-shown").first().waitFor({ timeout: 40000 });
      const order = process.env.REPLY === "first" ? "first" : "last";
      for (let k = 0; k < Number(process.env.UPTO ?? 24); k++) {
        const next = comic.locator(".sc-next");
        await page.waitForTimeout(250);
        const reply = comic.locator(".sc-reply");
        // Ends the playing panel: everything where it comes to rest.
        if (await next.isVisible()) await next.click({ trial: false });
        else await page.waitForTimeout(4500);
        if (k >= Number(process.env.FROM ?? 0)) await page.waitForTimeout(700);
        const name = (await comic.getAttribute("data-page")) ?? "";
        await page.screenshot({ path: `${OUT}${id}-${String(k).padStart(2, "0")}${name ? "-" + name : ""}-${n}.png` });
        if (await reply.first().isVisible()) await reply[order]().click();
        else await next.click();
        await page.waitForTimeout(300);
        if (!(await comic.count()) || !(await comic.isVisible())) break;
      }
      await ctx.close();
    });
