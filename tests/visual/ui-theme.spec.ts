import { expect, test, type Page } from "@playwright/test";
import { openHub, skipTour } from "./helpers";

// The game's look (ui-theme.ts): Poster, the only one. Showcase, the picker
// and Settings' Look row went on 27 Nov 2026, the look underneath on 29 Nov
// (the checks below guard against their return). Poster itself:
// poster.spec.ts.
/** The page's address gains a query before the game reads it. */
const withQuery = (page: Page, query: string) =>
  page.addInitScript((q) => {
    if (!location.search) history.replaceState(null, "", `/${q}`);
  }, query);
async function newPlayer(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__economyPatch = {
      journey: {
        xp: 0,
        recent: [],
        season: {
          id: "2026-10",
          xp: 0,
          week: "2026-W43",
          goals: {},
          completed: [],
        },
        unlocked: [],
      },
    };
    w.__accountPatch = { title: null, titleColor: null };
  });
}
const picker = (page: Page) => page.locator("[data-look-picker]");
const look = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.ui ?? null);

test.describe("phone", () => {
  test.use({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });

  test("a new player gets Poster from the first frame: nobody is asked, and the tour is still their first dialog", async ({
    page,
  }) => {
    await newPlayer(page);
    // The look is on the page before the game draws anything: read it the
    // moment the game's markup first appears.
    await page.addInitScript(() => {
      const seen: (string | null)[] = [];
      (window as any).__lookSeen = seen;
      new MutationObserver(() => {
        if (document.querySelector(".topbar") && !seen.length)
          seen.push(document.documentElement.dataset.ui ?? null);
      }).observe(document, { childList: true, subtree: true });
    });
    const errors = await openHub(page);
    expect(await page.evaluate(() => (window as any).__lookSeen)).toEqual([
      "poster",
    ]);
    expect(await look(page)).toBe("poster");
    await expect(page.locator("#ui-theme-css")).toHaveCount(1);
    await expect(page.locator(".hub-tour")).toBeVisible({ timeout: 30_000 });
    await expect(picker(page)).toHaveCount(0);
    await page.locator("[data-tour=skip]").click();
    await page.waitForTimeout(1500);
    await expect(picker(page)).toHaveCount(0);
    // One look: Settings has nothing to choose.
    await page.evaluate(() =>
      document.getElementById("home-settings")!.click(),
    );
    await expect(page.locator("#dialog .settings-screen")).toBeVisible();
    await expect(page.locator("#dialog .st-look")).toHaveCount(0);
    // Nothing was saved for it: the default is the game's, not the device's.
    expect(await page.evaluate(() => localStorage.getItem("ea-ui"))).toBeNull();
    expect(errors).toEqual([]);
  });

  test("an account that was here before gets Poster too, with no dialog; a saved look, or the address, changes nothing", async ({
    page,
    browser,
  }) => {
    await skipTour(page);
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ea-ui", "classic");
      } catch {
        /* No storage. */
      }
    });
    const errors = await openHub(page);
    expect(await look(page)).toBe("poster");
    // What the look underneath (and a tester's Showcase) left is forgotten.
    expect(await page.evaluate(() => localStorage.getItem("ea-ui"))).toBeNull();
    await page.waitForTimeout(1500);
    await expect(picker(page)).toHaveCount(0);
    expect(errors).toEqual([]);
    for (const query of ["?ui=classic", "?ui=showcase"]) {
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      });
      try {
        const other = await context.newPage();
        await skipTour(other);
        await withQuery(other, query);
        const more = await openHub(other);
        expect(await look(other), query).toBe("poster");
        await expect(other.locator("#ui-theme-css")).toHaveCount(1);
        expect(more).toEqual([]);
      } finally {
        await context.close();
      }
    }
  });

  test("the Lobby fighter's colour reaches only the places that show it, and coins stay gold", async ({
    page,
  }) => {
    await skipTour(page);
    const errors = await openHub(page);
    const colours = () =>
      page.evaluate(() => ({
        // Never on the root: a custom property there restyles every element.
        el: document.documentElement.style.getPropertyValue("--el"),
        sheet: document.getElementById("ui-fighter-colour")?.textContent ?? "",
        // The Lobby's name plate, the one thing there that shows it.
        lobby: getComputedStyle(
          document.querySelector(".lobby-layer .lobby-name")!,
        )
          .getPropertyValue("--fighter")
          .trim(),
      }));
    const first = await colours();
    expect(first.el).toBe("");
    expect(first.sheet).toMatch(/--fighter:#[0-9a-f]{3,8}/i);
    expect(first.lobby).toMatch(/^#[0-9a-f]{3,8}$/i);
    await page.evaluate(() =>
      document
        .querySelector<HTMLElement>('.lobby-step[data-lobby-step="1"]')!
        .click(),
    );
    await expect
      .poll(async () => (await colours()).lobby)
      .not.toBe(first.lobby);
    expect((await colours()).el).toBe("");
    // A look may re-point the accent; the coin in the top bar doesn't follow.
    const coin = () =>
      page.evaluate(() => {
        const icon = document.querySelector(".coin-chip .button-icon");
        return icon ? getComputedStyle(icon).color : null;
      });
    const gold = await coin();
    expect(gold).not.toBeNull();
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--ui-accent", "#3aa0ff"),
    );
    expect(await coin()).toBe(gold);
    expect(errors).toEqual([]);
  });
});
