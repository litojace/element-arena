import { expect, test, type Page } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { exposeAccount, shopServer } from "./shop-server";
import { covered, mark, seen } from "./new-marks-page";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The NEW marks (docs/new-marks.md): an item that just
// came in says New on its tile until it is tapped, and a quiet mark leads
// there from the Lobby. Opening the Wardrobe or scrolling clears nothing.

const PETS = {
  pets: {
    sproutling: { adopted: true, trialUsed: true, powerUntil: null },
    quillpup: { adopted: true, trialUsed: true, powerUntil: null },
  },
  active: "sproutling",
};
const OWNED = ["voltkit-midnight", "galaxy-aura", "candy-aura", "candy-frame"];
const FRESH = ["voltkit-midnight", "galaxy-aura", "candy-frame"];
const PET = "pet-quillpup-classic";
const rail = '.lobby-rail [data-lobby-action="wardrobe"]';
const tile = (id: string) => `.fit-grid [data-ui-item="${id}"]`;
const slot = (id: string) => `[data-fit-slot="${id}"]`;
const tab = (id: string) => `[data-ui-mode="${id}"]`;
const start = async (page: Page, fresh: string[]) => {
  await shopServer(page, { owned: OWNED, fresh, pets: PETS });
  await skipTour(page);
  await exposeAccount(page);
  return openLobby(page);
};

test("a mark goes when its item is tapped, and only then", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await start(page, [...FRESH, PET]);
  await expect(mark(page, rail)).toBeVisible();
  await expect(page.locator(rail)).toHaveAttribute(
    "aria-label",
    `${MESSAGES.en["hub.rail.wardrobe"]}, ${MESSAGES.en["fighters.new"]}`,
  );

  // Opening it, its other slots and tab, and scrolling clear nothing.
  await page.click(rail);
  await page.click('[data-fit-fighter="voltkit"]');
  await expect(mark(page, tile("voltkit-midnight"))).toHaveText("New");
  for (const s of ["aura", "frame", "champion"]) await page.click(slot(s));
  await page.click(tab("pets"));
  await page.click(tab("wardrobe"));
  await page.locator(".fit-body").evaluate((b) => b.scrollTo(0, 9999));
  await page.waitForTimeout(2000);
  expect(await seen(page)).toEqual([]);
  for (const on of [slot("champion"), slot("aura"), slot("frame")])
    await expect(mark(page, on)).toHaveCount(1);
  await expect(mark(page, slot("entrance"))).toHaveCount(0);
  await expect(mark(page, '[data-fit-fighter="voltkit"]')).toHaveCount(1);
  await expect(mark(page, '[data-fit-fighter="tidefin"]')).toHaveCount(0);

  // The new aura leads its list, and stays there once tapped.
  await page.click(slot("aura"));
  const order = () =>
    page
      .locator(".fit-grid [data-ui-item]")
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.uiItem));
  expect(await order()).toEqual(["none", "galaxy-aura", "candy-aura"]);
  await page.click(tile("galaxy-aura"));
  await expect(mark(page, tile("galaxy-aura"))).toHaveCount(0);
  await expect(page.locator(`${tile("galaxy-aura")} .item-new`)).toBeHidden();
  await expect(mark(page, slot("aura"))).toHaveCount(0);
  expect(await order()).toEqual(["none", "galaxy-aura", "candy-aura"]);
  await expect(mark(page, tab("wardrobe"))).toHaveCount(1);

  // The rest, one by one: each place on the way clears with its last item.
  await page.click(slot("champion"));
  await page.click(tile("voltkit-midnight"));
  await expect(mark(page, '[data-fit-fighter="voltkit"]')).toHaveCount(0);
  await page.click(slot("frame"));
  await expect(mark(page, tile("candy-frame"))).toHaveCount(1);
  await page.click(tile("candy-frame"));
  await expect(mark(page, tab("wardrobe"))).toHaveCount(0);
  await expect(mark(page, rail)).toHaveCount(1);
  await page.click(tab("pets"));
  await expect(mark(page, '[data-pet-species="quillpup"]')).toHaveText("New");
  await page.click('[data-pet-species="quillpup"]');
  await expect(mark(page, tab("pets"))).toHaveCount(0);
  await expect(mark(page, rail)).toHaveCount(0);
  await expect(page.locator(`${rail} .lobby-badge`)).toBeHidden();
  await expect.poll(() => seen(page)).toEqual([...FRESH, PET].sort());
  expect(errors).toEqual([]);
});

test("with Reduce motion a tapped mark still fades, not blinks", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 844, height: 390 });
  await start(page, FRESH);
  await expect(page.locator(":root")).toHaveAttribute("data-motion", "reduced");
  await page.click(rail);
  await settle(page);
  const fading = page.evaluate(
    (on) =>
      new Promise((done) => {
        document.addEventListener("transitionrun", (e) => {
          const mark = (e.target as Element).closest(`${on} .item-new`);
          if (mark && (e as TransitionEvent).propertyName === "opacity")
            done("fades");
        });
        setTimeout(() => done("blinks"), 5000);
      }),
    tile("voltkit-midnight"),
  );
  await page.click(tile("voltkit-midnight"));
  expect(await fading).toBe("fades");
});

test("a failed send brings no mark back, and goes out again", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await start(page, ["galaxy-aura"]);
  await page.evaluate(() => {
    (window as unknown as { __shop: { seenFails: boolean } }).__shop.seenFails =
      true;
  });
  await page.click(rail);
  await page.click(slot("aura"));
  await page.click(tile("galaxy-aura"));
  await expect.poll(() => seen(page)).toEqual(["galaxy-aura"]);
  await page.click(".fit-room .ui-close");
  await expect(mark(page, rail)).toHaveCount(0);
  await page.click(rail);
  await expect.poll(() => seen(page)).toEqual(["galaxy-aura", "galaxy-aura"]);
  await expect(mark(page, rail)).toHaveCount(0);
});

test("putting it on from a reward counts as looking", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await start(page, ["candy-frame", "galaxy-aura"]);
  await expect(mark(page, rail)).toBeVisible();
  // What a reward's Equip and the Founder pack's Equip all call, per item.
  await page.evaluate(async () => {
    const account = (
      window as unknown as {
        __account: { wearLook(slot: string, item: string): Promise<void> };
      }
    ).__account;
    await account.wearLook("frame", "candy-frame");
    await account.wearLook("aura", "galaxy-aura");
  });
  await expect(mark(page, rail)).toHaveCount(0);
  await expect.poll(() => seen(page)).toEqual(["candy-frame", "galaxy-aura"]);
});

test("the Shop's own New never meets this one", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page, FRESH);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  for (const section of ["today", "skins", "collections", "pets"]) {
    await page.click(`[data-ui-section="${section}"]`);
    await expect(page.locator(".fit-room .item-new")).toHaveCount(0);
  }
  await page.click(rail);
  for (const s of ["champion", "aura", "frame"]) {
    await page.click(slot(s));
    expect(
      await page
        .locator(".fit-grid .ui-tile")
        .evaluateAll((els) =>
          els.map((e) => e.querySelectorAll(".ui-tag.is-new").length),
        )
        .then((n) => Math.max(...n)),
    ).toBe(1);
  }
});

test("a marked face past the row's end shows a mark at that end", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await start(page, FRESH);
  await page.click(rail);
  const face = page.locator('[data-fit-fighter="voltkit"]');
  const edge = (side: string) =>
    page.locator(`.row-edge-new.is-${side}:not(.is-gone)`);
  const scroll = (left: number) =>
    page.locator(".fit-fighters").evaluate((r, x) => r.scrollTo(x, 0), left);
  await expect(face).toBeInViewport();
  await expect(edge("left")).toHaveCount(0);
  await expect(edge("right")).toHaveCount(0);
  await scroll(9999);
  await expect(edge("left")).toHaveCount(1);
  await settle(page);
  await snap(page, info, "new-marks-row-edge-667x375");
  // Another tap in the row draws the screen again: the sign stays.
  await page.locator(".fit-fighter").last().click();
  await expect(edge("left")).toHaveCount(1);
  await scroll(0);
  await expect(edge("left")).toHaveCount(0);
});

const SIZES = [
  { width: 667, height: 375, langs: ["en", "es", "vi"] },
  { width: 844, height: 390, langs: ["en"] },
  { width: 852, height: 393, langs: ["en"], island: true },
  { width: 1440, height: 900, langs: ["en"] },
];
for (const size of SIZES)
  for (const lang of size.langs) {
    const name = `${size.width}x${size.height}-${lang}`;
    test(`the marks stand clear at ${name}`, async ({ browser }, info) => {
      const phone = size.height < 500;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (l) => localStorage.setItem("ea-locale", l),
          lang,
        );
        const errors = await start(page, [...FRESH, PET]);
        if (size.island) await setInsets(page, ISLAND);
        const inset = size.island ? ISLAND : undefined;
        const check = async (where: string) => {
          await settle(page);
          expect(await layoutProblems(page, { inset, phone })).toEqual([]);
          await expectMarksWhole(page, `${where} at ${name}`);
          expect(await covered(page), where).toEqual([]);
          await snap(page, info, `new-marks-${where}-${name}`);
        };
        await expect(mark(page, rail)).toBeVisible();
        await check("lobby");
        await page.click(rail);
        await page.click('[data-fit-fighter="voltkit"]');
        for (const s of ["champion", "aura", "frame"]) {
          await page.click(slot(s));
          await page
            .locator(".fit-grid .item-new")
            .evaluate((e) => e.scrollIntoView({ block: "center" }));
          await check(s);
        }
        await page.click(tab("pets"));
        await check("pets");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
