import { expect, test, type CDPSession, type Page } from "@playwright/test";
import { openLobby } from "./helpers";

/**
 * Closing a screen at Low graphics doesn't style the screen again on its way
 * out (ui/hub-panel.ts close). With no leave to play, the screen goes at
 * once; it used to be put out of reach first (inert, pointer-events: both
 * inherited), and the focus that follows then styled every element in it
 * again: 1,258 elements to close the Shop, 1,718 the Wardrobe, about
 * 100-400 ms of a 4× slowed CPU on each close (the owner's Moto G Stylus
 * 2025 on Low, 21 Dec 2026: "lag đủ chỗ").
 *
 * Counted, not timed: the elements the browser restyles in the close are the
 * same on a fast machine or a slow one. A close still styles the Lobby parts
 * it uncovers, but fewer elements than the closing screen holds.
 */
test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
});

/** Elements the browser restyled while `act` ran and a second after. */
async function restyled(page: Page, cdp: CDPSession, act: () => Promise<void>) {
  const events: { name: string; ph: string; args?: any }[] = [];
  const collect = (e: { value: typeof events }) => events.push(...e.value);
  cdp.on("Tracing.dataCollected", collect);
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.start", {
    categories: "devtools.timeline,disabled-by-default-devtools.timeline",
    transferMode: "ReportEvents",
  });
  await act();
  await page.waitForTimeout(1000);
  await cdp.send("Tracing.end");
  await done;
  cdp.off("Tracing.dataCollected", collect);
  return events
    .filter((e) => e.name === "UpdateLayoutTree" && e.ph === "X")
    .reduce((n, e) => n + (e.args?.elementCount ?? 0), 0);
}

for (const screen of ["shop", "wardrobe"]) {
  test(`closing the ${screen} at Low doesn't style it again`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem("ea-graphics", "low");
      localStorage.setItem(
        "arena-tour:11111111-1111-4111-8111-111111111111",
        "done",
      );
    });
    await openLobby(page);
    const cdp = await page.context().newCDPSession(page);
    const panel = page.locator(".ui-panel:not([data-ui-leaving])");
    await page.click(`.lobby-rail [data-lobby-action="${screen}"]`);
    await expect(panel).toBeVisible();
    // Its pictures and late parts in place.
    await page.waitForTimeout(2000);
    const held = await panel.evaluate(
      (el) => el.getElementsByTagName("*").length + 1,
    );
    const count = await restyled(page, cdp, () =>
      panel.locator("[data-ui-close]").first().click(),
    );
    await expect(panel).toHaveCount(0);
    console.log(`${screen}: closed ${held} elements, restyled ${count}`);
    expect(count).toBeLessThan(held);
  });
}
