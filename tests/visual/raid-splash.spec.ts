import { test, expect } from "@playwright/test";
import {
  box,
  inside,
  openHub,
  snap,
  hubMenu,
  settle,
  leaveRaids,
} from "./helpers";
import { bossFraming } from "./raid-frames";
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 844, height: 390 },
  { width: 844, height: 280 },
  { width: 568, height: 320 },
]) {
  test(`boss splash art stays readable and controls work at ${viewport.width}x${viewport.height}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120000);
    const context = await browser.newContext({
      viewport,
      isMobile: viewport.width < 1000 && viewport.width > viewport.height,
      hasTouch: viewport.width < 1000 && viewport.width > viewport.height,
    });
    try {
      const page = await context.newPage();
      const errors = await openHub(page);
      await page.evaluate(() => {
        const fetch = window.fetch.bind(window);
        window.fetch = async (input, init) =>
          String(input).includes("/api/raids")
            ? new Response(
                JSON.stringify({
                  clears: 10,
                  highestPeril: 3,
                  totalClears: 35,
                  bestSeconds: 60,
                  bosses: Object.fromEntries(
                    [
                      "grumblecrag",
                      "tidewyrm",
                      "gloomshade",
                      "somnara",
                      "prismatail",
                      "emberwing",
                      "storm-twins",
                    ].map((id) => [
                      id,
                      { clears: 5, highestPeril: 2, bestSeconds: 90 },
                    ]),
                  ),
                  titles: [],
                  cosmetics: [],
                  earned: [],
                  loadout: {},
                }),
                { headers: { "Content-Type": "application/json" } },
              )
            : fetch(input, init);
      });
      await hubMenu(page, "raids");
      // The boss list's cards (UI remodel step 5) use the small pictures.
      const room = page.locator(".rh-room");
      // Seven boss cards (the Spire's card has its own painting).
      await expect(
        room.locator("[data-raid-card] .rh-card-art img"),
      ).toHaveCount(7);
      for (const boss of [
        "grumblecrag",
        "tidewyrm",
        "gloomshade",
        "somnara",
        "prismatail",
        "emberwing",
        "storm-twins",
      ] as const) {
        const card = room.locator(`[data-raid-card="${boss}"]`);
        await card.scrollIntoViewIfNeeded();
        await card.click();
        await room.locator('[data-ui-raid-tab="attacks"]').click();
        await expect(room.locator("[data-raid-attack]")).toHaveCount(6);
        // Boss page and tab changes glide in (51a08969): measure where they
        // land, not mid-glide.
        await settle(page);
        const narrow = viewport.width <= 700;
        const art = room.locator(".rh-poster img");
        if (!narrow) {
          await expect(art).toBeVisible();
          await art.evaluate(async (img: HTMLImageElement) => {
            await img.decode();
          });
        }
        await page.evaluate(() => document.fonts.ready);
        const body = await box(page, ".rh-room .rh-body");
        const foot = await box(page, ".rh-room .ui-panel-foot");
        if (viewport.width > viewport.height) {
          for (const skill of await room.locator("[data-raid-attack]").all()) {
            await skill.scrollIntoViewIfNeeded();
            const rect = await skill.boundingBox();
            expect(
              rect && inside(rect, body),
              `${boss}: attack stays above the action bar ${JSON.stringify({ rect, body })}`,
            ).toBe(true);
            expect(rect!.height).toBeGreaterThanOrEqual(44);
          }
        }
        if (!narrow) {
          const stage = await box(page, ".rh-stage");
          expect(inside(stage, { x: 0, y: 0, ...viewport })).toBe(true);
          // The stage and the action bar sit side by side, never on top.
          expect(stage.x + stage.width).toBeLessThanOrEqual(foot.x + 1);
          // The vertical picture fills the stage, and no face is cut or
          // under the caption.
          const f = await bossFraming(page, boss);
          expect(f.size, `${boss}: its vertical picture`).toEqual([600, 900]);
          expect(f.covers, `${boss} fills its stage`).toBe(true);
          for (const face of f.faces) {
            expect(face.x, `${boss}: left edge`).toBeGreaterThan(0.17);
            expect(face.x, `${boss}: right edge`).toBeLessThan(0.83);
            expect(face.y, `${boss}: top edge`).toBeGreaterThan(0.12);
            expect(face.y, `${boss}: caption`).toBeLessThan(0.7);
          }
        }
        expect(
          await room.evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1);
        await expect(page.locator(".splash-caption")).toHaveCount(0);
        if (boss === "grumblecrag" || boss === "storm-twins")
          await snap(
            page,
            info,
            `splash-${boss}-${viewport.width}x${viewport.height}`,
          );
        await room.locator("[data-raid-back]").click();
      }
      await room.locator('[data-raid-card="grumblecrag"]').click();
      await expect(room.locator("[data-raid-start]")).toBeEnabled();
      await expect(room.locator("[data-raid-practice]")).toHaveCount(0);
      const actions = await box(page, ".rh-room .ui-panel-foot");
      await room.locator('[data-ui-raid-tab="guide"]').click();
      await expect(room.locator(".rh-chapters > li")).toHaveCount(3);
      await room
        .locator(".rh-body")
        .evaluate((el) => (el.scrollTop = el.scrollHeight));
      expect(await box(page, ".rh-room .ui-panel-foot")).toEqual(actions);
      await room.locator('[data-ui-raid-tab="rewards"]').click();
      await expect(
        room.locator('[data-ui-raid-tab="rewards"]'),
      ).toHaveAttribute("aria-selected", "true");
      await expect(room.locator(".rh-reward").first()).toBeVisible();
      await snap(page, info, `rewards-${viewport.width}x${viewport.height}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("locked bosses keep their navigation and unlock instruction visible", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openHub(page);
    await page.evaluate(() => {
      const fetch = window.fetch.bind(window);
      window.fetch = async (input, init) =>
        String(input).includes("/api/raids")
          ? new Response(
              JSON.stringify({
                clears: 0,
                highestPeril: 0,
                titles: [],
                cosmetics: [],
                earned: [],
                bosses: {},
                doors: { level: 6, clears: {}, story: [], kept: [] },
              }),
              { headers: { "Content-Type": "application/json" } },
            )
          : fetch(input, init);
    });
    await hubMenu(page, "raids");
    const room = page.locator(".rh-room");
    // Locked cards say why (UI remodel step 5).
    await expect(room.locator("[data-raid-card].is-locked")).toHaveCount(6);
    // Not the Spire, the last tile: its first floors are open to everyone
    // (spire-gate.ts; its page without the clear: spire.spec.ts).
    const spire = room.locator("[data-raid-spire]");
    await expect(spire).not.toHaveClass(/is-locked/);
    await expect(spire.locator(".rh-card-line")).toHaveText(
      "Floors 1–4 are open to everyone",
    );
    await expect(
      room.locator('[data-raid-card="emberwing"] .rh-card-door'),
    ).toHaveText("Clear Prismell's raid to open");
    await room.locator('[data-raid-card="emberwing"]').click();
    await expect(room.locator(".rh-stage-name")).toHaveText("Lumiwick");
    await expect(room.locator("[data-raid-start]")).toBeDisabled();
    const notice = room.locator(".rh-foot-note.is-reason");
    await expect(notice).toHaveText("Clear Prismell's raid to open");
    await expect(notice).toBeInViewport();
    await room.locator('[data-ui-raid-tab="attacks"]').click();
    // A locked boss's attacks can still be read before the fight.
    for (const skill of await room.locator("[data-raid-attack]").all())
      await expect(skill).toBeEnabled();
    await expect(
      room.locator(".rh-attack-big [data-attack-art]"),
    ).toBeVisible();
    await room.locator('[data-ui-raid-tab="guide"]').click();
    await room
      .locator(".rh-body")
      .evaluate((el) => (el.scrollTop = el.scrollHeight));
    await expect(notice).toBeInViewport();
    await snap(page, info, "hub-locked-mobile");
    await leaveRaids(page);
    await page.evaluate(() =>
      document.getElementById("home-settings")!.click(),
    );
    await expect(page.locator(".settings-screen")).toBeVisible();
    await expect(page.locator(".rh-room")).toHaveCount(0);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
