import { expect, test, type Browser, type Page } from "@playwright/test";
import { writeFileSync } from "node:fs";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
} from "./helpers";
import { pictureDiff } from "./picture-diff";

/**
 * The enemy arrow's own layer on Android (docs/network-performance.md,
 * section 31). It shows as the fight starts and moves every frame; without a
 * layer the browser drew it into a neighbour's and painted that one again
 * each time, about 50 paint tasks in the fight's first second, just where
 * the owner's Moto froze; with it, 16. Counted from Chromium's trace, not
 * timed. iPhone keeps the page as it was, and no pixel at rest may change.
 */
const ANDROID =
  "Mozilla/5.0 (Linux; Android 16; moto g stylus - 2025) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
/** Paint tasks in the fight's first second: 50 without the layer, 16 with. */
const START_PAINTS = 32;

type Look = {
  width: number;
  height: number;
  touch: boolean;
  dpr?: number;
  inset?: number;
};
async function duel(browser: Browser, userAgent: string, look: Look) {
  const context = await browser.newContext({
    viewport: { width: look.width, height: look.height },
    deviceScaleFactor: look.dpr ?? 2,
    isMobile: look.touch,
    hasTouch: look.touch,
    userAgent,
  });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await openHub(page);
  if (look.inset)
    await page.addStyleTag({
      content: `:root{--safe-left:${look.inset}px!important;--safe-right:${look.inset}px!important;--safe-bottom:21px!important}`,
    });
  await page.evaluate(async () => {
    const w = window as any,
      m = await import("/rooms.ts" as string);
    w.__room("pvp", { mode: "duel", phase: "briefing" });
    const a = new m.Arena("PVP123", "duel");
    a.add("me", "Player 1", "voltkit");
    a.add("p2", "Player 2", "glacelle");
    a.start();
    w.__arena = a;
    w.__pack = () => m.packSnapshot(a.snapshot());
    w.__snap = w.__pack();
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  return { context, page };
}

/**
 * The loading screen done and the page at rest, then "I'm ready", the real
 * countdown and the fight, 30 steps a second.
 */
async function ready(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__brief = setInterval(() => {
      w.__snap = w.__pack();
      w.__push();
    }, 1000 / 30);
  });
  await expect(page.locator(".rv-load.is-loading")).toHaveCount(0, {
    timeout: 70_000,
  });
  await expect(page.locator("#instructions-ready")).toBeEnabled({
    timeout: 70_000,
  });
  // The cards have turned over and the Lobby's last pictures are in.
  await page.waitForTimeout(4000);
  await page.evaluate(() => {
    const w = window as any,
      a = w.__arena;
    clearInterval(w.__brief);
    for (const p of a.players) a.acknowledgeInstructions(p.id);
    let phase = "";
    setInterval(() => {
      if (a.phase !== phase)
        performance.mark(`phase:${(phase = w.__phase = a.phase)}`);
      a.tick();
      w.__snap = w.__pack();
      w.__push();
    }, 1000 / 30);
  });
}
const reach = (page: Page, phase: string) =>
  page.waitForFunction((p) => (window as any).__phase === p, phase, {
    timeout: 60_000,
  });

test("Android: the fight's start paints little of the page again", async ({
  browser,
}, info) => {
  const { context, page } = await duel(browser, ANDROID, {
    width: 965,
    height: 434,
    touch: true,
    dpr: 2.8125,
  });
  await ready(page);
  await reach(page, "countdown");
  const path = info.outputPath("start-trace.json");
  await browser.startTracing(page, {
    path,
    categories: ["cc", "blink.user_timing"],
  });
  await reach(page, "playing");
  await page.waitForTimeout(1500);
  const { traceEvents } = JSON.parse(
    (await browser.stopTracing()).toString(),
  ) as { traceEvents: { name: string; ph: string; ts: number }[] };
  const start = traceEvents.find((e) => e.name === "phase:playing")!.ts;
  const paints = traceEvents.filter(
    (e) =>
      e.name === "RasterTask" &&
      e.ph === "X" &&
      e.ts > start - 1e5 &&
      e.ts < start + 9e5,
  ).length;
  console.log(`paint tasks as the fight starts: ${paints}`);
  expect(paints, "the trace saw the page painted").toBeGreaterThan(0);
  expect(paints).toBeLessThan(START_PAINTS);
  await context.close();
});

/**
 * The most one pixel may differ (levels of 255). Drawn in other layers, the
 * arrow's glow rounds a level differently, and at 3× a dozen pixels on the
 * edges of the menu's and the chat's icons smooth up to 23 apart. Anything
 * moved by part of a pixel shows 128 or more (the score badge on a layer of
 * its own, tried first).
 */
const EDGE_SMOOTHING = 32;

const LOOKS: Record<string, Look> = {
  "667x375": { width: 667, height: 375, touch: true },
  "844x390": { width: 844, height: 390, touch: true },
  "852x393 with the inset": {
    width: 852,
    height: 393,
    touch: true,
    dpr: 3,
    inset: 59,
  },
  desktop: { width: 1440, height: 900, touch: false, dpr: 1 },
};
for (const [name, look] of Object.entries(LOOKS))
  test(`the page looks and sits the same with the layer: ${name}`, async ({
    browser,
  }, info) => {
    const { context, page } = await duel(browser, ANDROID, look);
    await page.evaluate(() => {
      const w = window as any,
        a = w.__arena;
      a.phase = "playing";
      a.deadline = a.time + 100;
      w.__snap = w.__pack();
      w.__push();
    });
    // The court moves and is not the page's, and the ping's dot changes
    // colour by itself: hidden. The arrow stands still
    // in the middle, on whole pixels, so only its layer can change it.
    await page.addStyleTag({
      content:
        "#game,.player-nameplate,.ping-badge{visibility:hidden!important}" +
        ".enemy-bearing{display:flex!important;transform:translate(300px,150px)!important}" +
        ".enemy-bearing span{transform:rotate(0.4rad)!important}" +
        "*{animation:none!important;transition:none!important}",
    });
    await settle(page);
    const arrow = page.locator(".enemy-bearing");
    await arrow.evaluate((e) => e.classList.add("is-orbit"));
    await expect(arrow).toHaveClass(/own-layer/);
    const read = () =>
      page.evaluate(() => ({
        layer: getComputedStyle(document.querySelector(".enemy-bearing")!)
          .willChange,
        boxes: [
          ".enemy-bearing",
          ".enemy-bearing span",
          "#hud",
          "#battle-menu",
          ".touch-pad",
        ].map((s) => {
          const r = document.querySelector(s)?.getBoundingClientRect();
          return r && [s, r.x, r.y, r.width, r.height];
        }),
      }));
    const on = await read(),
      shotOn = await page.screenshot();
    await arrow.evaluate((e) => e.classList.remove("own-layer"));
    const off = await read(),
      shotOff = await page.screenshot();
    await info.attach("own layer", { body: shotOn, contentType: "image/png" });
    await info.attach("without", { body: shotOff, contentType: "image/png" });
    if (process.env.VISUAL_SHOTS) {
      const file = `${process.env.VISUAL_SHOTS}/layer-${look.width}`;
      writeFileSync(`${file}-on.png`, shotOn);
      writeFileSync(`${file}-off.png`, shotOff);
    }
    expect([on.layer, off.layer]).toEqual(["transform", "auto"]);
    expect(on.boxes).toEqual(off.boxes);
    const diff = await pictureDiff(page, shotOn, shotOff);
    console.log(`${name}: ${JSON.stringify(diff)}`);
    expect(diff.sizes).toBeUndefined();
    expect(diff.largest, JSON.stringify(diff)).toBeLessThan(EDGE_SMOOTHING);
    await context.close();
  });

test("iPhone keeps its page as it was", async ({ browser }) => {
  const { context, page } = await duel(browser, IPHONE, LOOKS["844x390"]);
  await expect(page.locator(".enemy-bearing")).not.toHaveClass(/own-layer/);
  await context.close();
});
