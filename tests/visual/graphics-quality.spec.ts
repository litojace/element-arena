import { expect, test } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  openPlaza,
  pushUntilBattle,
  snap,
  startPractice,
} from "./helpers";

// Settings → Graphics (Auto / High / Low) and Auto's own switch.
const canvas = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const c = document.querySelector(
      ".plaza-layer #pz-cv",
    ) as HTMLCanvasElement;
    return { width: c.width, css: c.clientWidth };
  });

test("Auto switches a slow device to Low and remembers it", async ({
  browser,
}) => {
  test.setTimeout(150_000);
  // This machine draws on the CPU at a few frames a second: a slow device.
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => ((window as any).__graphicsAuto = true));
    const errors = await openPlaza(page);
    const host = page.locator(".plaza-layer");
    await expect(host).toHaveAttribute("data-graphics", "high");
    // Slow it whatever the machine: each frame spends 40 ms in script, as
    // on a slow phone. A CI runner draws Poster's Plaza at 60 fps (29 Nov
    // 2026: no glass blur over the canvas any more), so Auto rightly kept
    // High there, and a 6x CPU throttle didn't slow the drawing, which
    // runs outside the page's thread.
    await page.evaluate(() => {
      const w = window as any;
      w.__busy = true;
      const burn = () => {
        if (!w.__busy) return;
        const t = performance.now();
        while (performance.now() - t < 40);
        requestAnimationFrame(burn);
      };
      requestAnimationFrame(burn);
    });
    // Two steps, each about 12 s of slow frames (graphics-quality.ts): first
    // back to 1.5x (where the Plaza is drawn sharper), then Low. On CI's
    // renderer the two together ran past 30 s.
    try {
      await expect(host).toHaveAttribute("data-graphics", "low", {
        timeout: 60_000,
      });
    } catch (e) {
      console.log(
        "AUTO_DIAG",
        JSON.stringify(
          await page.evaluate(() => ({
            storage: Object.fromEntries(
              Object.keys(localStorage)
                .filter((k) => k.startsWith("ea-"))
                .map((k) => [k, localStorage.getItem(k)]),
            ),
            covers: [
              "dialog[open]",
              ".home-drawer:not([hidden])",
              ".plaza-layer .pz-album:not([hidden])",
              ".plaza-layer > .ui-panel-host:not([data-ui-leaving])",
            ].filter((sel) => document.querySelector(sel)),
            hidden: document.hidden,
            canvas: (() => {
              const c = document.querySelector(
                ".plaza-layer #pz-cv",
              ) as HTMLCanvasElement;
              return [c.width, c.height, c.clientWidth, c.clientHeight];
            })(),
          })),
        ),
      );
      throw e;
    }
    await page.evaluate(() => ((window as any).__busy = false));
    expect(
      await page.evaluate(() => localStorage.getItem("ea-graphics-auto")),
    ).toBe("low");
    // It says where and how slow (Settings, the frame-rate read-out).
    expect(
      await page.evaluate(() => localStorage.getItem("ea-graphics-auto-why")),
    ).toMatch(/^Plaza ran at \d+ fps$/);
    // The canvas drops to 1× (one pixel per CSS pixel).
    await expect
      .poll(async () => {
        const c = await canvas(page);
        return c.width / c.css;
      })
      .toBeCloseTo(1, 1);
    // Next visit starts Low straight away.
    await page.reload();
    await page.waitForFunction(() => !!(window as any).__sock);
    await expect
      .poll(
        async () => {
          await page.evaluate(() => (window as any).__sock.fire("connect"));
          return page.locator("#lobby-play").isVisible();
        },
        { timeout: 30_000 },
      )
      .toBe(true);
    await page.click('#hub-scenes [data-hub-scene="plaza"]');
    await expect(page.locator(".plaza-layer")).toHaveAttribute(
      "data-graphics",
      "low",
    );
    await page.evaluate(() =>
      document.getElementById("home-settings")!.click(),
    );
    await expect(page.locator(".prefs-graphics-note")).toContainText(
      /Auto picked Low .*the Plaza ran at \d+ fps/,
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("Settings picks the Plaza's graphics; the Plaza reloads at once", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  const errors = await openPlaza(page);
  await expect(page.locator(".plaza-layer")).toHaveAttribute(
    "data-graphics",
    "high",
  );
  await page.evaluate(() => document.getElementById("home-settings")!.click());
  const choice = page.locator(".prefs-choice");
  await expect(choice).toBeVisible();
  await expect(choice.locator('[data-graphics="high"]')).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await choice.locator('[data-graphics="low"]').click();
  await expect(choice.locator('[data-graphics="low"]')).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(page.locator(".prefs-graphics-note")).toContainText(
    "your whole look stay",
  );
  await snap(page, info, "settings-graphics-low");
  await expect(page.locator(".plaza-layer")).toHaveAttribute(
    "data-graphics",
    "low",
    { timeout: 30_000 },
  );
  expect(await page.evaluate(() => localStorage.getItem("ea-graphics"))).toBe(
    "low",
  );
  await choice.locator('[data-graphics="high"]').click();
  await expect(page.locator(".plaza-layer")).toHaveAttribute(
    "data-graphics",
    "high",
    { timeout: 30_000 },
  );
  expect(errors).toEqual([]);
});

test("Low draws an Android battle at 1.25×, High at 2×, switching mid-battle", async ({
  browser,
}, info) => {
  // An Android phone (no iPhone user agent) with a 3× screen.
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  });
  try {
    const page = await context.newPage();
    const errors = await openHub(page);
    await page.evaluate(() => (window as any).__room("practice"));
    await openPlayPanel(page);
    await startPractice(page);
    await pushUntilBattle(page);
    const battle = () =>
      page.evaluate(() => {
        const c = document.querySelector("#game canvas") as HTMLCanvasElement;
        const box = document.getElementById("game")!;
        return {
          density: c.width / c.clientWidth,
          css: c.clientWidth,
          frame: box.clientWidth,
        };
      });
    const density = async () => (await battle()).density;
    // High (the harness's default): the screen's density, capped at 2.
    await expect.poll(density).toBeCloseTo(2, 1);
    const high = await battle();
    // Low, picked in the middle of the battle: 1.25 from the next frames on.
    await page.evaluate(() => localStorage.setItem("ea-graphics", "low"));
    await expect.poll(density, { timeout: 20_000 }).toBeCloseTo(1.25, 1);
    const low = await battle();
    // Still fills the same box: only the pixels per CSS pixel change.
    expect(low.css).toBe(high.css);
    expect(Math.abs(low.css - low.frame)).toBeLessThanOrEqual(1);
    await snap(page, info, "battle-low-android");
    // And back to High.
    await page.evaluate(() => localStorage.setItem("ea-graphics", "high"));
    await expect.poll(density, { timeout: 20_000 }).toBeCloseTo(2, 1);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
