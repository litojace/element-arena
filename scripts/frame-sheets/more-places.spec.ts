import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  settle,
  skipTour,
} from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { BOSS_OF, ownEveryBossFrame } from "./account";
import { CHOSEN, OUT, loaded, wearInHeader } from "./stage";

// Where else a boss frame is worn: raid results (a champion's portrait), the
// item preview, a player's own photo, other languages, and the header under
// the Dynamic Island.
mkdirSync(OUT, { recursive: true });
const phone = {
  viewport: { width: 667, height: 375 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
const shot = (page: Page, name: string) =>
  page.screenshot({ path: `${OUT}/${name}.png` });
const PHOTO = "photo:01234567-89ab-cdef-0123-456789abcdef";

for (const [frame] of CHOSEN) {
  test(`${frame}: raid results`, async ({ browser }) => {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await skipTour(page);
    await openHub(page);
    await page.evaluate(
      ([frame, boss]) => {
        const w = window as any;
        w.__room("raid", { boss });
        w.__snap.phase = "briefing";
        w.__snap.players.forEach((p: any, i: number) => {
          p.raidLook = { frame };
          p.raidClears = { [boss]: 50 - i * 10 };
        });
      },
      [frame, BOSS_OF[frame]] as const,
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__push());
        return page.locator("#arena-overlay .bf").count();
      })
      .toBe(1);
    await expect(page.locator("#raid-instructions")).toHaveAttribute(
      "data-ready-state",
      "ready",
      {
        timeout: 60_000,
      },
    );
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.phase = "finished";
      w.__snap.raid.result = "victory";
      w.__push();
    });
    await expect(page.locator(".rc-card.is-victory")).toBeVisible();
    await page.waitForTimeout(3500);
    await page.locator(".raid-score-avatar").first().scrollIntoViewIfNeeded();
    await settle(page);
    await shot(page, `results-${frame}`);
    await context.close();
  });

  test(`${frame}: item preview and a photo`, async ({ browser }) => {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await page.route("**/api/avatar-photo/**", (route) =>
      route.fulfill({
        contentType: "image/webp",
        body: readFileSync("docs/readme/plaza.webp"),
      }),
    );
    await ownEveryBossFrame(page, frame);
    await openLobby(page);
    await page.evaluate(
      async ([module, frame]) => {
        const { openItemPreview } = await import(module);
        openItemPreview({
          art: { cosmetic: frame, champion: "tidefin", stars: 5 },
          kicker: "Raid reward",
          name: frame,
          kind: "Frame",
          facts: [],
        });
      },
      [await loaded(page, "item-preview.ts"), frame] as const,
    );
    await expect(page.locator(".ip-worn-frame")).toBeVisible();
    await settle(page);
    await shot(page, `preview-${frame}`);
    await page.keyboard.press("Escape");
    await wearInHeader(page, frame, 5, PHOTO);
    // The picture itself, not an empty disc.
    await expect
      .poll(() =>
        page
          .locator("#account-profile .portrait-avatar")
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    await shot(page, `photo-${frame}`);
    await context.close();
  });

  for (const lang of ["es", "vi"])
    test(`${frame}: the Lobby and the fitting room in ${lang}`, async ({
      browser,
    }) => {
      const context = await browser.newContext(phone);
      const page = await context.newPage();
      // As `?lang=` leaves it (i18n/index.ts): the language kept.
      await page.addInitScript(
        (id) => localStorage.setItem("ea-locale", id),
        lang,
      );
      await ownEveryBossFrame(page, frame);
      await openLobby(page);
      await expect(
        page.locator(`#account-profile [data-cosmetic="${frame}"]`),
      ).toBeVisible();
      await settle(page);
      await shot(page, `lobby-${lang}-${frame}`);
      await page.evaluate(() => void (window as any).__account.showWardrobe());
      await page.click("[data-fit-slot=frame]");
      await page.click(`.fit-grid [data-ui-item=${frame}]`);
      await settle(page);
      await shot(page, `fitting-${lang}-${frame}`);
      await context.close();
    });
}

test("the Lobby header under the Dynamic Island", async ({ browser }) => {
  const context = await browser.newContext({
    ...phone,
    viewport: { width: 852, height: 393 },
  });
  const page = await context.newPage();
  await openLobby(page);
  await setInsets(page, ISLAND);
  for (const [frame] of CHOSEN) {
    await wearInHeader(page, frame, 5);
    await page.waitForTimeout(300);
    await shot(page, `island-${frame}`);
  }
  await context.close();
});
