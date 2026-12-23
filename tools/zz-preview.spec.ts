import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const OUT = "/tmp/claude-0/s/602880262297/scratchpad/shots/";
const [ID, PAGE] = (process.env.COMIC ?? "ch4.opening:0").split(":");
for (const s of [
  { n: "667x375-vi", w: 667, h: 375, p: true, l: "vi" },
  { n: "844x390-es", w: 844, h: 390, p: true, l: "es" },
  { n: "852x393-island-vi", w: 852, h: 393, p: true, i: true, l: "vi" },
  { n: "1440x900-en", w: 1440, h: 900, p: false, l: "en" },
])
  test(`preview ${s.n}`, async ({ browser }) => {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h },
      isMobile: s.p,
      hasTouch: s.p,
      deviceScaleFactor: 2,
      ...(process.env.RM ? { reducedMotion: "reduce" as const } : {}),
      ...(process.env.FILM
        ? {
            recordVideo: {
              dir: OUT + "film-" + s.n,
              size: { width: s.w, height: s.h },
            },
          }
        : {}),
    });
    const page = await ctx.newPage();
    page.on(
      "console",
      (m) => m.type() === "error" && console.log(m.text().slice(0, 300)),
    );
    page.on("pageerror", (e) => console.log("PAGEERROR", (e.stack ?? e.message).slice(0, 600)));
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), s.l);
    await openLobby(page);
    if (s.i) await setInsets(page, ISLAND);
    const t0 = Date.now();
    void t0;
    await page.evaluate((id) => {
      void (window as any).__storyComic.open(id);
    }, ID);
    await page
      .locator(".story-comic .sc-panel.is-shown")
      .first()
      .waitFor({ timeout: 30000 });
    // One step finishes the playing panel, the next one leaves it.
    for (let i = 0; i < Number(PAGE); i++) {
      await page.waitForTimeout(300);
      const reply = page.locator(".story-comic .sc-reply").last();
      const next = page.locator(".story-comic .sc-next");
      if (await reply.isVisible()) await reply.click();
      else {
        await next.click();
        await page.waitForTimeout(300);
        await next.click();
      }
    }
    await page.waitForTimeout(6500);
    await page.screenshot({ path: `${OUT}${s.n}.png` });
    await ctx.close();
  });
