import { expect, test, type Page } from "@playwright/test";
import { box, openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";

// The Shop's Pets tab (docs/pets.md, screens/pets-view.ts): the three pets,
// the picked pet's power plans (a pet you have is renewed in My Pets:
// my-pets.spec.ts) and its 21 skins, at the review sizes. Every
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
      // A pet you have is renewed in My Pets (my-pets.spec.ts): here, no
      // second set of plans, only where they are.
      await expect(page.locator(".pet-power-mine")).toBeVisible();
      await expect(page.locator("[data-pet-rent]")).toHaveCount(0);

      // Another pet: Sproutling's free day, then a skin bought and worn.
      await page.click('[data-pet-species="sproutling"]');
      await expect(page.locator(".pet-plans > .ui-btn")).toHaveCount(4);
      await settle(page);
      await snap(page, info, `pets-${size.name}-free-day`);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "Sproutling, its free day offered",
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
      expect(plans).toHaveLength(4);
      expect(new Set(plans.map((p) => Math.round(p.w))).size).toBe(1);
      await page.click('.pet-plans [data-pet-try="sproutling"]');
      // Adopted: its plans are now My Pets' (one place to renew).
      await expect(page.locator(".pet-power-mine")).toBeVisible();
      await expect(page.locator(".pet-plans")).toHaveCount(0);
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
      // Bought and taken along; dressing and putting away are My Pets'.
      await expect(
        page.locator(".ui-panel-foot [data-fit-pets]"),
      ).toBeVisible();
      await expect(
        page.locator("[data-pet-hide], [data-pet-wear]"),
      ).toHaveCount(0);
      expect(await calls(page)).toEqual([
        ["pets", "try", { species: "sproutling" }],
        ["pets", "skin", { skin }],
        ["pets", "choose", { species: "sproutling", skin }],
      ]);
      await expect(
        page.locator(`.pet-grid [data-pet-skin="${skin}"] .ui-tile-foot`),
      ).toContainText("Out");
      // Put away, in My Pets: no pet follows you.
      await page.click(".ui-panel-foot [data-fit-pets]");
      await expect(page.locator(".fit-room")).toHaveAttribute(
        "data-fit-mode",
        "pets",
      );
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
      await page.click('.fit-room [data-ui-mode="shop"]');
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
    // Renewed in My Pets (the Shop's Pets tab adopts).
    await page.click('.fit-room [data-ui-mode="pets"]');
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

test("the stage's pet stands still with Reduce motion", async ({ browser }) => {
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
    // ...and the svg's pet shows, not the moving one (pet-stage-rig.ts).
    await expect(page.locator(".pet-stage-show .pet-stage-rig")).toHaveCount(0);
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

/**
 * The stage's canvas, read: the lowest row its pet's solid pixels reach
 * (its feet, in the box's 100 units: the ground is at 92), and a hash of
 * what it draws (to tell it moves).
 */
const stageRig = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>(
      ".pet-stage-show .pet-stage-rig",
    );
    if (!c || !c.width) return null;
    const g = c.getContext("2d")!,
      d = g.getImageData(0, 0, c.width, c.height).data;
    let low = -1,
      sum = 0;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        const a = d[(y * c.width + x) * 4 + 3];
        sum = (sum + a * (x + 1) * (y + 7)) % 1e9;
        if (a > 200) low = y;
      }
    const k = c.width / 100;
    return { feet: low / k - 30, sum };
  });

// Owner, 5 Dec: "trong shop pet cứng đờ, tay chân body mắt mũi bộ phận cơ
// thể ko cử động được sinh động như ở ngoài plaza". The stage's pet moves
// part by part as in the Plaza (screens/pet-stage-rig.ts): it breathes and
// blinks standing on its floor, turns to show a side, and a flier takes off
// and lands; a Shellkin stays on the ground.
for (const size of SIZES)
  test(`the stage's pet moves part by part, like the Plaza's (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { pets: { skins: [], active: null } });
      const errors = await openPets(page, size.island);
      await page.click('[data-pet-species="sproutling"]');
      await page.click('.pet-grid [data-pet-skin="pet-sproutling-sakura"]');
      await expect(page.locator(".pet-stage-show .pet-art")).toHaveClass(
        /is-rigged/,
      );
      // Its acts held, past its hop on being picked: standing on its floor.
      await page.evaluate(() => (window as any).__petStage.hold(60));
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__petStage.state().trick),
        )
        .toBe(null);
      await page.waitForTimeout(400);
      const a = (await stageRig(page))!;
      // (Its shadow lies from 88.5 to 97.5: its feet stand on it.)
      expect(a.feet, "feet on the floor").toBeGreaterThan(87);
      expect(a.feet, "feet on the floor").toBeLessThan(95);
      // Alive: what it draws changes as it breathes and looks about.
      await page.waitForTimeout(700);
      expect((await stageRig(page))!.sum).not.toBe(a.sum);
      await settle(page);
      await snap(page, info, `pets-rig-${size.name}-standing`);
      // Its side.
      await page.evaluate(() =>
        (window as any).__petStage.act({
          kind: "turn",
          view: "side",
          flip: false,
          seconds: 3,
        }),
      );
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__petStage.state().view),
        )
        .toBe("side");
      await page.waitForTimeout(300);
      await snap(page, info, `pets-rig-${size.name}-side`);
      // A flight: up off its floor, wings beating, then down again.
      await page.evaluate(() =>
        (window as any).__petStage.act({ kind: "fly", seconds: 2 }),
      );
      await expect
        .poll(() => page.evaluate(() => (window as any).__petStage.state().air))
        .toBeGreaterThan(0.9);
      const up = (await stageRig(page))!;
      expect(up.feet, "aloft").toBeLessThan(a.feet - 8);
      await snap(page, info, `pets-rig-${size.name}-flying`);
      await expect
        .poll(
          () => page.evaluate(() => (window as any).__petStage.state().air),
          { timeout: 6000 },
        )
        .toBe(0);
      await page.waitForTimeout(400);
      expect(
        Math.abs((await stageRig(page))!.feet - a.feet),
        "landed",
      ).toBeLessThan(1.5);

      // A Shellkin: on the ground, even asked to fly.
      await page.click('[data-pet-species="shellkin"]');
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__petStage.state().skin),
        )
        .toMatch(/^pet-shellkin/);
      await page.evaluate(() => {
        const s = (window as any).__petStage;
        s.hold(60);
        s.act({ kind: "fly", seconds: 2 });
      });
      await page.waitForTimeout(1500);
      expect(
        await page.evaluate(() => (window as any).__petStage.state().air),
      ).toBe(0);
      await settle(page);
      await snap(page, info, `pets-rig-${size.name}-shellkin`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
