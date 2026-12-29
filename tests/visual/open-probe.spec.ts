import { test } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { openLobby, skipTour } from "./helpers";
const want = (process.env.OPEN ?? "c8.").split(",");
const ids = COMICS.map((c) => c.id).filter((id) => want.some((w) => id.startsWith(w)));
const sizes = (process.env.SIZES ?? "1440x900").split(",");
for (const size of sizes)
test(`open ${size}`, async ({ browser }) => {
  test.setTimeout(900_000);
  const [width, height] = size.split("x").map(Number) as [number, number];
  const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 1000, hasTouch: width < 1000, deviceScaleFactor: width < 1000 ? 2 : 1 });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() !== "log" && m.type() !== "debug") console.log("SAYS", m.type(), m.text().slice(0, 300)); });
  page.on("pageerror", (e) => console.log("THROWS", String(e).slice(0, 300)));
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "es"));
  await openLobby(page);
  for (const id of ids) {
    await page.evaluate((id) => { const w = window as any; w.__t0 = performance.now(); w.__max = 0; let last = w.__t0; w.__shown = 0;
      const tick = () => { const n = performance.now(); w.__max = Math.max(w.__max, n - last); last = n; if (document.querySelector(".story-comic")) w.__shown = n - w.__t0; else setTimeout(tick, 5); }; tick(); w.__said = []; w.__storyComic.open(id).catch((e: any) => { w.__said.push(String(e?.stack ?? e)); w.__shown = -1; }); }, id);
    await page.waitForFunction(() => (window as any).__shown, null, { timeout: 200_000 });
    console.log("OPEN", size, id, await page.evaluate(() => { const w = window as any; return `${Math.round(w.__shown)} ms, longest block ${Math.round(w.__max)} ${w.__said.join(" ")}`; }));
    await page.reload(); await openLobby(page);
  }
  await context.close();
});
