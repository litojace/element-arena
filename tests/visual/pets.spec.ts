import { expect, test, type Page } from "@playwright/test";
import { box, openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";

// The Shop's Pets tab (docs/pets.md, screens/pets-view.ts): the three pets,
// the picked pet's power plans and its 21 skins, at the review sizes. Every
// control takes a finger, nothing overlaps, and a whole flow (the free day,
// a skin bought and taken along, put away) sends the calls the server owns.
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1280x720", width: 1280, height: 720, phone: false },
];
const calls = (page: Page) =>
  page.evaluate(() => (window as any).__shop.calls as unknown[]);

async function openPets(page: Page, island = false) {
  const errors = await openLobby(page);
  if (island) await setInsets(page, ISLAND);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  await page.click('[data-ui-section="pets"]');
  await expect(page.locator(".pet-grid .ui-tile")).toHaveCount(21);
  await settle(page);
  return errors;
}

for (const size of SIZES)
  test(`the Pets tab at ${size.name}`, async ({ browser }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, {
        balance: 5000,
        pets: {
          pets: {
            quillpup: {
              adopted: true,
              trialUsed: true,
              powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
            },
          },
          skins: ["pet-quillpup-dj"],
          active: "quillpup",
          wearing: { quillpup: "pet-quillpup-dj" },
        },
      });
      const errors = await openPets(page, size.island);
      const inset = size.island ? ISLAND : undefined;
      // The pet following you is the one shown, in the skin it wears.
      await expect(
        page.locator('.pet-card[aria-pressed="true"]'),
      ).toHaveAttribute("data-pet-species", "quillpup");
      await expect(page.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        "pet-quillpup-dj",
      );
      await expect(page.locator(".pet-stage-power")).toContainText("Awake");
      await snap(page, info, `pets-${size.name}-open`);
      // No live fighter on a pet's stage.
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveCount(0);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "Pets, opened",
      ).toEqual([]);
      // Every button a finger can take; plans one size.
      const sizes = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            ".pet-card, .pet-plans > .ui-btn",
          ),
        ].map((b) => {
          const r = b.getBoundingClientRect();
          return {
            name: b.textContent!.trim().replace(/\s+/g, " "),
            w: r.width,
            h: r.height,
            plan: b.matches(".pet-plans > *"),
            clipped: b.scrollWidth > b.clientWidth + 1,
          };
        }),
      );
      for (const s of sizes) {
        expect(s.h, `${s.name} tall enough`).toBeGreaterThanOrEqual(44);
        expect(s.clipped, `${s.name} reads in full`).toBe(false);
      }
      const plans = sizes.filter((s) => s.plan);
      expect(plans).toHaveLength(3);
      expect(new Set(plans.map((p) => Math.round(p.w))).size).toBe(1);

      // Another pet: Sproutling's free day, then a skin bought and worn.
      await page.click('[data-pet-species="sproutling"]');
      await expect(page.locator(".pet-plans > .ui-btn")).toHaveCount(4);
      await settle(page);
      await snap(page, info, `pets-${size.name}-free-day`);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "Sproutling, its free day offered",
      ).toEqual([]);
      await page.click('.pet-plans [data-pet-try="sproutling"]');
      await expect(page.locator(".pet-plans > .ui-btn")).toHaveCount(3);
      const skin = "pet-sproutling-grove";
      await page.click(`.pet-grid [data-pet-skin="${skin}"]`);
      await expect(page.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        skin,
      );
      await expect(page.locator(".fit-room .ui-panel-foot")).toBeVisible();
      await settle(page);
      await snap(page, info, `pets-${size.name}-skin`);
      await page.click(`[data-pet-buy="${skin}"]`);
      await page.locator("[data-ui-confirm-ok]").click();
      await expect(page.locator("[data-pet-hide]")).toBeVisible();
      expect(await calls(page)).toEqual([
        ["pets", "try", { species: "sproutling" }],
        ["pets", "skin", { skin }],
        ["pets", "choose", { species: "sproutling", skin }],
      ]);
      await expect(
        page.locator(`.pet-grid [data-pet-skin="${skin}"] .ui-tile-foot`),
      ).toContainText("Out");
      // Put away: no pet follows you.
      await page.click("[data-pet-hide]");
      await expect(page.locator(`[data-pet-wear="${skin}"]`)).toBeVisible();
      expect((await calls(page)).at(-1)).toEqual([
        "pets",
        "choose",
        { species: null, skin: null },
      ]);
      await settle(page);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "after the flow",
      ).toEqual([]);
      // Back to a fighter's tab: the fighter is on the stage again.
      await page.click('[data-ui-section="skins"]');
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveCount(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a pet plan asks first, and the 120-day limit greys out a plan", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await shopServer(page, {
      balance: 3000,
      pets: {
        pets: {
          shellkin: {
            adopted: true,
            trialUsed: true,
            // 100 days ahead: a 30-day plan would pass 120.
            powerUntil: new Date(Date.now() + 100 * 86_400_000).toISOString(),
          },
        },
        active: "shellkin",
      },
    });
    const errors = await openPets(page);
    await expect(page.locator('[data-pet-rent="month"]')).toBeDisabled();
    await expect(page.locator('[data-pet-rent="week"]')).toBeEnabled();
    await page.click('[data-pet-rent="week"]');
    const modal = page.locator("[data-ui-confirm] .ui-modal");
    await expect(modal).toContainText("Shellkin");
    await expect(modal).toContainText("7 days");
    // Cancelled: nothing sent.
    await page.locator("[data-ui-cancel]").click();
    expect(await calls(page)).toEqual([]);
    await page.click('[data-pet-rent="week"]');
    await page.locator("[data-ui-confirm-ok]").click();
    await expect(page.locator(".pet-power-left")).toContainText("106d");
    expect(await calls(page)).toEqual([
      ["pets", "rent", { species: "shellkin", plan: "week" }],
    ]);
    // The coins in the header follow.
    expect(await page.evaluate(() => (window as any).__shop.balance)).toBe(
      2400,
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the stage's pet stands still with Reduce motion", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await shopServer(page, {
      pets: { skins: [], active: null },
    });
    await openPets(page);
    // A Mythical: the liveliest pet there is.
    await page.click('[data-pet-species="quillpup"]');
    await page.click('.pet-grid [data-pet-skin="pet-quillpup-cometking"]');
    const running = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) =>
            (a.effect as KeyframeEffect | null)?.target?.closest?.(
              ".pet-stage-show",
            ),
          ).length,
    );
    expect(running).toBe(0);
    expect((await box(page, ".pet-stage-show .pet-art")).width).toBeGreaterThan(
      80,
    );
  } finally {
    await context.close();
  }
});

test("the stage's pet fidgets once at a time, never for ever", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  try {
    const page = await context.newPage();
    await shopServer(page, { pets: { skins: [], active: null } });
    await openPets(page);
    await page.click('[data-pet-species="quillpup"]');
    await page.click('.pet-grid [data-pet-skin="pet-quillpup-cometking"]');
    const running = () =>
      page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) =>
            (a.effect as KeyframeEffect | null)?.target?.closest?.(
              ".pet-stage-show",
            ),
          )
          .map((a) => a.effect!.getTiming().iterations),
      );
    // A picked skin moves at once: its motion, glow, shimmer and particles.
    await expect.poll(async () => (await running()).length).toBeGreaterThan(3);
    expect((await running()).every((n) => Number.isFinite(n))).toBe(true);
    // Then it rests until the next fidget.
    await expect
      .poll(async () => (await running()).length, { timeout: 6000 })
      .toBe(0);
  } finally {
    await context.close();
  }
});
