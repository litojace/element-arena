import { expect, test, type Browser, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { drawn, expectTidy } from "./bought-tidy";
import { buy, KINDS, openRich, purchases, worn } from "./bought-kinds";
import {
  box,
  dismissBought,
  inside,
  settle,
  snap,
  wearBought,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// "It's yours!" (screens/bought/): after a purchase that went through, the
// item on its stage and a button that puts it on. The same popup for every
// kind of item; nothing is worn, and nothing bought again, without a press.
const kind = (name: string) => KINDS.find((k) => k.name === name)!;
const PHONE = { width: 667, height: 375 };

async function phone(browser: Browser, viewport = PHONE) {
  const context = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
  });
  return { context, page: await context.newPage() };
}
for (const k of KINDS)
  test(`bought, shown and put on: ${k.name}`, async ({ browser }, info) => {
    test.setTimeout(150_000);
    const { context, page } = await phone(browser);
    try {
      const errors = await openRich(page, k, { lang: "vi" });
      const popup = await buy(page, k);
      await drawn(page);
      await expectTidy(page, k.name);
      await expect(popup.locator(".bought-piece")).toHaveCount(k.pieces ?? 0);
      await expect(popup.locator(".bought-name")).not.toBeEmpty();
      // Bought once, and nothing worn yet.
      const paid = await purchases(page);
      expect(await worn(page)).toEqual([]);
      await snap(page, info, `bought-${k.name}`);
      await expectMarksWhole(page, `bought ${k.name}`);
      if (k.wears) {
        await wearBought(page);
        // Said in a few words, once.
        await expect(page.locator("#toast")).toBeVisible();
      } else {
        await expect(popup.locator("[data-bought-wear]")).toHaveCount(0);
        await dismissBought(page);
      }
      expect(await worn(page)).toEqual(k.wears ?? []);
      expect(await purchases(page)).toBe(paid);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("closing it any way leaves the item for later, still new, and the Shop as it was", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const { context, page } = await phone(browser);
  try {
    const k = kind("skin");
    const errors = await openRich(page, k);
    const ways: [string, (page: Page) => Promise<unknown>][] = [
      ["frame", (p) => p.click(".bought-close")],
      ["entrance", (p) => p.mouse.click(8, 8)],
      ["victory", (p) => p.keyboard.press("Escape")],
      ["aura", (p) => p.click(".bought-actions [data-bought-later]")],
    ];
    for (const [name, close] of ways) {
      const popup = await buy(page, kind(name));
      await close(page);
      await expect(popup, name).toHaveCount(0);
      // The Shop is still there, its own fighter back on its stage.
      await expect(page.locator(".fit-room")).toBeVisible();
      await expect(
        page.locator(`[data-fit-to-wardrobe="galaxy-${name}"]`),
      ).toBeVisible();
    }
    // The live fighter is back on the room's own stage.
    await expect(
      page.locator(".fit-stage > .shop-live-stage canvas"),
    ).toBeVisible();
    expect(await worn(page)).toEqual([]);
    expect(await purchases(page)).toBe(ways.length);
    // Never looked at: what marks an item seen wasn't called for any.
    const seen = await page.evaluate(() =>
      (window as any).__shop.calls
        .filter(([call]: string[]) => call === "seen")
        .flatMap(([, items]: [string, string[]]) => items),
    );
    expect(seen.filter((id: string) => id.startsWith("galaxy-"))).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a double tap that closes it opens nothing behind it", async ({
  browser,
}) => {
  const { context, page } = await phone(browser);
  try {
    const k = kind("skin");
    await openRich(page, k);
    const popup = await buy(page, k);
    // The two taps of one double tap, both on the ×; what the second one hit.
    const hit = await popup.locator(".bought-close").evaluate((close) => {
      const { x, y, width, height } = close.getBoundingClientRect();
      const at = [x + width / 2, y + height / 2] as const;
      const tap = () => {
        const target = document.elementFromPoint(...at) as HTMLElement;
        target.click();
        return !!target.closest(".bought");
      };
      return [tap(), tap()];
    });
    expect(hit).toEqual([true, true]);
    await expect(popup).toHaveCount(0);
    await expect(
      page.locator(".fit-room:not([data-ui-leaving])"),
    ).toBeVisible();
    expect(await worn(page)).toEqual([]);
  } finally {
    await context.close();
  }
});

test("wearing it fails: it is still theirs, the popup says so, and a second press works", async ({
  browser,
}, info) => {
  const { context, page } = await phone(browser);
  try {
    const k = kind("set");
    const errors = await openRich(page, k, { lang: "es" });
    const popup = await buy(page, k);
    await page.evaluate(() =>
      Object.assign((window as any).__shop, {
        refuseWear: "Offline",
        refuseWearAll: true,
      }),
    );
    await popup.locator("[data-bought-wear]").click();
    await expect(popup.getByRole("alert")).toBeVisible();
    await expect(popup.getByRole("alert")).toContainText("Ya es tuyo");
    await expectTidy(page, "failed");
    await snap(page, info, "bought-wear-failed");
    await page.evaluate(() => ((window as any).__shop.refuseWear = null));
    await wearBought(page);
    expect(await worn(page)).toEqual(k.wears);
    expect(await purchases(page)).toBe(1);
    expect(errors.filter((e) => !/400|couldn't wear/.test(e))).toEqual([]);
  } finally {
    await context.close();
  }
});

test("dressing all 18 stops cleanly, says how many are dressed, and goes on from there", async ({
  browser,
}, info) => {
  test.setTimeout(150_000);
  const { context, page } = await phone(browser);
  try {
    const k = kind("roster");
    await openRich(page, k, { lang: "vi" });
    const popup = await buy(page, k);
    await expect(popup.locator("[data-bought-wear]")).toHaveText(/18/);
    await page.evaluate(() => {
      const shop = (window as any).__shop;
      shop.refuseWear = "Offline";
      shop.refuseWearAfter = 7;
      shop.refuseWearAll = true;
    });
    await popup.locator("[data-bought-wear]").click();
    await expect(popup.getByRole("alert")).toContainText("7/18");
    expect(await worn(page)).toEqual(k.wears!.slice(0, 7));
    await expectTidy(page, "stopped");
    await expectMarksWhole(page, "stopped");
    await snap(page, info, "bought-wear-stopped");
    await page.evaluate(() => ((window as any).__shop.refuseWear = null));
    await wearBought(page);
    // Nobody dressed twice.
    expect(await worn(page)).toEqual(k.wears);
  } finally {
    await context.close();
  }
});

test("a purchase that failed shows no popup", async ({ page }) => {
  const k = kind("skin");
  await openRich(page, k);
  await page.evaluate(
    () => ((window as any).__shop.refuse = "Not enough coins."),
  );
  await k.ask(page);
  await page.click("[data-ui-confirm-ok]");
  await expect(page.locator("#toast")).toHaveText("Not enough coins.");
  await expect(page.locator(".bought")).toHaveCount(0);
  expect(await worn(page)).toEqual([]);
});

test("a second tap on Buy lands on nothing as the popup opens", async ({
  page,
}) => {
  const k = kind("skin");
  await openRich(page, k);
  await k.ask(page);
  // Press everything in the popup's very first moment, as it is put in.
  await page.evaluate(() => {
    new MutationObserver((_, watch) => {
      const popup = document.querySelector<HTMLElement>(".bought");
      if (!popup) return;
      watch.disconnect();
      popup
        .querySelectorAll<HTMLElement>("button")
        .forEach((button) => button.click());
      popup.click();
      (window as any).__pressed = popup.querySelectorAll("button").length;
    }).observe(document.body, { childList: true });
  });
  await page.click("[data-ui-confirm-ok]");
  await page.waitForFunction(() => (window as any).__pressed === 3);
  await expect(page.locator(".bought")).toBeVisible();
  expect(await worn(page)).toEqual([]);
  await wearBought(page);
  expect(await worn(page)).toEqual(k.wears);
});

for (const how of ["low", "medium", "still"] as const)
  test(`the item shows with ${how === "still" ? "Reduce motion" : `${how} graphics`}`, async ({
    browser,
  }, info) => {
    test.setTimeout(200_000);
    const { context, page } = await phone(browser);
    try {
      if (how === "still") await page.emulateMedia({ reducedMotion: "reduce" });
      const errors = await openRich(
        page,
        kind("pet"),
        how === "still" ? {} : { graphics: how },
      );
      for (const name of ["aura", "entrance", "victory", "frame", "pet"]) {
        await buy(page, kind(name));
        await drawn(page);
        if (how !== "medium" && (name === "entrance" || name === "victory"))
          // One still moment of it, painted round the fighter.
          await expect(
            page.locator(".bought-stage .shop-preview-fallback image").first(),
          ).toBeVisible();
        await page.waitForTimeout(600);
        await snap(page, info, `bought-${how}-${name}`);
        await dismissBought(page);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

const SCREENS: [Locale, { width: number; height: number }][] = [
  ["en", PHONE],
  ["es", PHONE],
  ["zh-Hans", PHONE],
  ["ja", PHONE],
  ["ko", PHONE],
  ["es", { width: 844, height: 390 }],
  ["vi", { width: 852, height: 393 }],
];
for (const [lang, size] of SCREENS)
  test(`its words fit in ${lang} at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    test.setTimeout(200_000);
    const { context, page } = await phone(browser, size);
    try {
      const errors = await openRich(page, kind("pet"), { lang });
      const island = size.width === 852;
      if (island) await setInsets(page, ISLAND);
      for (const name of ["den", "entrance", "set", "roster", "pet-asleep"]) {
        await buy(page, kind(name));
        const at = `bought-${lang}-${size.width}-${name}`;
        await expectTidy(page, at);
        await expectMarksWhole(page, at);
        if (island) {
          const card = await box(page, ".bought-modal");
          expect(card.x).toBeGreaterThanOrEqual(ISLAND.left);
        }
        await snap(page, info, at);
        await dismissBought(page);
        if (name === "den") await page.locator("#den-picker .ui-close").click();
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("on a desktop", async ({ browser }, info) => {
  test.setTimeout(150_000);
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  try {
    const errors = await openRich(page, kind("skin"));
    for (const name of ["skin", "set", "roster"]) {
      const popup = await buy(page, kind(name));
      await drawn(page);
      await expectTidy(page, name);
      // The gold button has the keyboard, and Tab stays in the popup.
      await expect(popup.locator("[data-bought-wear]")).toBeFocused();
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press("Tab");
        await expect(popup.locator(":focus")).toHaveCount(1);
      }
      expect(await layoutProblems(page)).toEqual([]);
      await snap(page, info, `bought-desktop-${name}`);
      await dismissBought(page);
    }
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
});
