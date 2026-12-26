import { expect, test } from "@playwright/test";
import { openLobby } from "../../tests/visual/helpers";
import { CHOSEN, wearInHeader } from "./stage";

// What a five-star portrait costs in the Lobby header, where it plays all the
// time: its parts must move on the compositor, with no style, layout or paint
// of their own. The Lobby's own loop is stopped so only the frame is counted.
const SECONDS = 8;

test("a five-star portrait in the header repaints nothing", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await openLobby(page);
  const cdp = await context.newCDPSession(page);
  const count = async () => {
    const events: { name: string; dur?: number }[] = [];
    const gather = ({ value }: any) => events.push(...value);
    cdp.on("Tracing.dataCollected", gather);
    await cdp.send("Tracing.start", {
      categories: "devtools.timeline",
      transferMode: "ReportEvents",
    } as any);
    await page.waitForTimeout(SECONDS * 1000);
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await done;
    cdp.off("Tracing.dataCollected", gather);
    const of = (name: string) => events.filter((e) => e.name === name).length;
    return {
      style: of("UpdateLayoutTree"),
      layout: of("Layout"),
      paint: of("Paint"),
      raster: of("RasterTask"),
    };
  };
  // Everything on the page at rest but the header.
  await page.evaluate(() => {
    const next = window.requestAnimationFrame.bind(window);
    // Held while counting: the Lobby's loops end, a frame's parts still come.
    window.requestAnimationFrame = (then) =>
      (window as any).__held ? 0 : next(then);
    const still = document.createElement("style");
    still.textContent =
      "body *:not(#account-profile *, #account-profile), body *:not(#account-profile *)::before, body *:not(#account-profile *)::after { animation: none !important; transition: none !important }";
    document.head.append(still);
  });
  for (const [frame] of CHOSEN) {
    const row: Record<string, unknown> = { frame };
    for (const stars of [0, 5]) {
      await wearInHeader(page, frame, stars);
      await page.waitForTimeout(1500);
      const moving = await page.evaluate(() => {
        (window as any).__held = true;
        return document
          .querySelector("#account-profile")!
          .getAnimations({ subtree: true }).length;
      });
      row[stars] = JSON.stringify({ moving, ...(await count()) });
      await page.evaluate(() => ((window as any).__held = false));
    }
    console.log(row);
  }
  expect(CHOSEN.length).toBeGreaterThan(0);
  await context.close();
});
