import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  openPlayModes,
  playMode,
  settle,
  skipTour,
  snap,
} from "./helpers";

// 2v2 and Free-for-all on your own (docs/pvp-plan.md, "Bots fill in"):
// PLAY's mode screen offers them to a lone player and says bots fill in;
// picking one opens a search sheet that says when bots take the empty
// seats, counts down to it, and starts at once on "Start with bots".
const SIZES = [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  {
    width: 852,
    height: 393,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
  { width: 1440, height: 900, desktop: true },
];
/** Answer the queue as the server does for a lone searcher; record emits. */
async function lonelyQueue(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__emitted = [];
    w.__emit = (ev: string, data: unknown) => w.__emitted.push({ ev, data });
    const base = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "quick-join"
        ? { ok: true, queued: true, online: 1 }
        : ev === "quick-leave" || ev === "quick-fill"
          ? { ok: true }
          : base?.(ev, data);
  });
}
const sent = (page: Page, ev: string) =>
  page.evaluate(
    (ev) => (window as any).__emitted.filter((e: any) => e.ev === ev),
    ev,
  );

for (const size of SIZES) {
  const name = `${size.width}x${size.height}${size.inset ? "-notch" : ""}`;
  test(`a lone player searches 2v2 and bots fill in (${name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: !size.desktop,
      hasTouch: !size.desktop,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      const errors = await openHub(page);
      if (size.inset)
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, size.inset);
      await lonelyQueue(page);

      // PLAY's mode screen offers both to a lone player, and says bots
      // fill in, in full.
      await openPlayModes(page);
      const teams = page.locator('.play-modes .pm-card[data-play="teams"]'),
        ffa = page.locator('.play-modes .pm-card[data-play="ffa"]');
      await expect(teams).toBeVisible();
      await expect(ffa).toBeVisible();
      await expect(teams).not.toHaveAttribute("aria-disabled", "true");
      await expect(ffa).not.toHaveAttribute("aria-disabled", "true");
      await expect(teams.locator(".pm-line")).toHaveText(
        "Team up · bots fill empty seats",
      );
      await expect(ffa.locator(".pm-line")).toHaveText(
        "Everyone vs everyone · bots fill in",
      );
      await settle(page);
      for (const line of [teams.locator(".pm-line"), ffa.locator(".pm-line")])
        expect(
          await line.evaluate(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 &&
              el.scrollHeight <= el.clientHeight + 1,
          ),
        ).toBe(true);
      await snap(page, info, `fill-modes-${name}`);

      // 2v2: the search, with your fighter. From here the page's clock is
      // ours and stands still between steps, so the countdown reads the
      // same however slow the runner is (running beside real time it read
      // "5" where "9" was expected on CI, 26 Nov 2026). The long steps jump
      // (fastForward: due timers fire once) rather than run every frame of
      // the Lobby on the way, which takes minutes on a slow renderer.
      await page.clock.install();
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000));
      await teams.click();
      const sheet = page.locator("#quick-search");
      // The queue's answer comes on a timer: step until the sheet is up.
      await expect(async () => {
        await page.clock.runFor(20);
        await expect(sheet).toBeVisible({ timeout: 250 });
        await expect(page.locator(".play-modes")).toHaveCount(0, {
          timeout: 250,
        });
      }).toPass({ timeout: 30_000 });
      await expect(sheet.locator(".ui-kicker")).toHaveText("2v2 Teams");
      await expect(sheet).toContainText("Searching for players");
      await expect(sheet).toContainText("1 other player online");
      // A step or two of the clock may have passed since it opened.
      await expect(sheet.locator(".quick-fill")).toHaveText(
        /^Bots take the empty seats in 1[45] s\. They're labeled \(Bot\)\.$/,
      );
      expect((await sent(page, "quick-join"))[0].data).toMatchObject({
        mode: "teams",
        character: "voltkit",
      });
      // The sheet is whole, inside the safe area, its buttons a finger tall.
      const box = (await sheet.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(size.inset?.left ?? 0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(
        size.width - (size.inset?.right ?? 0),
      );
      expect(box.y + box.height).toBeLessThanOrEqual(
        size.height - (size.inset?.bottom ?? 0),
      );
      expect(
        await sheet.evaluate((el) => el.scrollHeight - el.clientHeight),
      ).toBeLessThanOrEqual(1);
      for (const b of await sheet.locator("button").all()) {
        const r = (await b.boundingBox())!;
        expect(r.height).toBeGreaterThanOrEqual(44);
        expect(
          await b.evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1);
      }
      await snap(page, info, `fill-search-${name}`);

      // It counts down in place...
      const width = (await sheet.locator(".quick-fill").boundingBox())!.width;
      const shown = Number(
        await sheet.locator("[data-quick-count]").textContent(),
      );
      await page.clock.fastForward(6_000);
      await expect(sheet.locator("[data-quick-count]")).toHaveText(
        String(shown - 6),
      );
      expect(
        Math.abs(
          (await sheet.locator(".quick-fill").boundingBox())!.width - width,
        ),
      ).toBeLessThan(1);
      expect(await sent(page, "quick-fill")).toHaveLength(0);
      // ...and asks for bots when the wait runs out, once.
      await page.clock.fastForward(10_000);
      await expect(sheet).toHaveAttribute("data-state", "starting");
      await expect(sheet).toContainText("Starting your match");
      const asked = await sent(page, "quick-fill");
      expect(asked).toHaveLength(1);
      // No level: fill bots are Hard and the server decides (FILL_BOT_LEVEL).
      expect(asked[0].data).toEqual({});
      await page.clock.fastForward(5_000);
      expect(await sent(page, "quick-fill")).toHaveLength(1);
      await snap(page, info, `fill-starting-${name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("Start with bots skips the wait; Cancel leaves the search", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  const errors = await openHub(page);
  await lonelyQueue(page);
  await playMode(page, "ffa");
  const sheet = page.locator("#quick-search");
  await expect(sheet.locator(".ui-kicker")).toHaveText("Free-for-all");
  await sheet.locator("[data-quick-cancel]").click();
  await expect(sheet).toHaveCount(0);
  expect(await sent(page, "quick-leave")).toHaveLength(1);
  expect(await sent(page, "quick-fill")).toHaveLength(0);

  // PLAY again: the mode screen marks Free-for-all as last played.
  await openPlayModes(page);
  const ffa = page.locator('.play-modes .pm-card[data-play="ffa"]');
  await expect(ffa.locator(".pm-last")).toHaveText("Last played");
  await expect(page.locator(".play-modes .pm-last")).toHaveCount(1);
  await ffa.click();
  await expect(sheet).toBeVisible();
  await sheet.locator("[data-quick-fill]").click();
  await expect(sheet).toHaveAttribute("data-state", "starting");
  expect(await sent(page, "quick-fill")).toHaveLength(1);
  // A second tap does nothing: the buttons are off while it starts.
  await expect(sheet.locator("[data-quick-fill]")).toBeDisabled();
  expect(errors).toEqual([]);
});
