import { expect, test, type Page } from "@playwright/test";
import { askReducedMotion, openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

// The large preview a tapped reward opens (item-preview.ts; owner, 2 Dec
// 2026: "a bigger window to see the item, not the tiny preview cell"): from
// the Journey, a Raid Hall reward and a Spire floor, at the review sizes.
// It sits inside the safe areas, its words read whole, its close is 44 px,
// it plays the item's effect (still with Reduce motion), and the ✕, a tap
// outside and Escape close it, leaving the screen under it open.
const SIZES: {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
}[] = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    inset: ISLAND,
  },
  { name: "1280x720", width: 1280, height: 720, phone: false },
];
const PREVIEW = "[data-item-preview] .item-preview";
const BIG = `${PREVIEW} .ip-art .raid-cosmetic-preview`;

async function withRecords(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__raids = {
      clears: 2,
      highestPeril: 3,
      bestSeconds: 200,
      titles: [],
      cosmetics: [],
      earned: [],
      bosses: {
        grumblecrag: { clears: 2, highestPeril: 3, bestSeconds: 200, runs: 3 },
      },
    };
    w.__spire = {
      season: 0,
      highestFloor: 3,
      checkpoint: 1,
      attempts: 2,
      claimed: [1, 2, 3],
      clears: { grumblecrag: 2 },
    };
  });
}

/** What the preview's effect canvases show now. */
const ink = (page: Page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    return [...(el?.querySelectorAll("canvas") ?? [])]
      .map((c) => (c as HTMLCanvasElement).toDataURL())
      .join("|");
  }, BIG);

/** The preview's canvases are drawn at the size of the picture's box. */
const sized = (page: Page) =>
  page.evaluate((sel) => {
    const el = document.querySelector<HTMLElement>(sel);
    const canvases = [...(el?.querySelectorAll("canvas") ?? [])];
    if (!el || !canvases.length) return false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(el.offsetWidth * dpr);
    return canvases.every((c) => Math.abs(c.width - w) <= 1);
  }, BIG);

/** The preview is in the safe area, reads whole, and has a 44 px close. */
async function checkPreview(
  page: Page,
  size: (typeof SIZES)[number],
  /** Judge the screen under it too (the shared layout rules). */
  screen = true,
) {
  const preview = page.locator(PREVIEW);
  await expect(preview).toBeVisible();
  await settle(page);
  const b = (await preview.boundingBox())!;
  const inset = size.inset ?? { left: 0, right: 0, top: 0, bottom: 0 };
  expect(b.x).toBeGreaterThanOrEqual(inset.left - 0.5);
  expect(b.x + b.width).toBeLessThanOrEqual(size.width - inset.right + 0.5);
  expect(b.y).toBeGreaterThanOrEqual(inset.top - 0.5);
  expect(b.y + b.height).toBeLessThanOrEqual(size.height - inset.bottom + 0.5);
  const close = (await page.locator("[data-ip-close]").boundingBox())!;
  expect(close.width).toBeGreaterThanOrEqual(44);
  expect(close.height).toBeGreaterThanOrEqual(44);
  // Inside the window, clear of the words.
  expect(close.x + close.width).toBeLessThanOrEqual(b.x + b.width + 0.5);
  const problems = await preview.evaluate((m) => {
    const out: string[] = [];
    const close = m.querySelector("[data-ip-close]")!.getBoundingClientRect();
    for (const t of m.querySelectorAll(".ip-body *")) {
      if (t.closest(".ui-bar, svg, .sr-only")) continue;
      // Cut: wider than its box, or taller where the box clips (a display
      // face's glyphs reach past a line box and show whole).
      const s = getComputedStyle(t);
      if (
        t.scrollWidth > t.clientWidth + 1 ||
        (s.overflowY !== "visible" && t.scrollHeight > t.clientHeight + 1)
      )
        out.push(`cut: ${t.textContent}`);
      const r = t.getBoundingClientRect();
      if (
        r.width &&
        r.right > close.left + 0.5 &&
        r.left < close.right &&
        r.bottom > close.top &&
        r.top < close.bottom - 0.5
      )
        out.push(`under the close: ${t.textContent}`);
    }
    // The picture is large: at least 160 px (the cells' are 44–64).
    const art = m.querySelector(".ip-art")!.getBoundingClientRect();
    if (Math.min(art.width, art.height) < 160)
      out.push(`small art ${art.width}×${art.height}`);
    return out;
  });
  expect(problems).toEqual([]);
  if (screen)
    expect(
      await layoutProblems(page, { inset: size.inset, phone: size.phone }),
    ).toEqual([]);
}

for (const size of SIZES)
  test(`the reward preview at ${size.name}`, async ({ browser }, info) => {
    test.setTimeout(150_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await withRecords(page);
      const errors = await openLobby(page);
      if (size.inset) await setInsets(page, size.inset);

      // The Journey: a level reward plays large; its tile keeps still.
      await page.click("#lobby-journey-card");
      await page.click('[data-ui-jtab="levels"]');
      const tile = page.locator('[data-journey-item="solar-aura"]');
      await tile.click();
      await expect(page.locator(BIG)).toHaveAttribute(
        "data-cosmetic",
        "solar-aura",
      );
      await expect(page.locator(PREVIEW)).toContainText("Level reward");
      await expect(page.locator(`${PREVIEW} .ip-state`)).toHaveText(/Locked/i);
      await checkPreview(page, size);
      await expect.poll(() => ink(page)).not.toBe("");
      const first = await ink(page);
      await expect.poll(() => ink(page), { timeout: 3000 }).not.toBe(first);
      await snap(page, info, `item-preview-journey-${size.name}`);
      // Focus stays inside: Tab goes round the window's buttons.
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(
          () => !!document.activeElement?.closest("[data-item-preview]"),
        ),
      ).toBe(true);
      // Escape closes the preview only; focus comes back to the tile.
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      await expect(page.locator(".journey-room")).toBeVisible();
      await expect(tile).toBeFocused();

      // A frame, then a title (a tap outside closes it).
      await page.click('[data-journey-item="element-master-frame"]');
      await checkPreview(page, size);
      await snap(page, info, `item-preview-frame-${size.name}`);
      await page.locator("[data-ip-close]").click();
      await page.locator("[data-journey-title]").first().click();
      await expect(
        page.locator(`${PREVIEW} .ip-title-plate .title-tag`),
      ).toBeVisible();
      await checkPreview(page, size);
      await snap(page, info, `item-preview-title-${size.name}`);
      await page.mouse.click(2, size.height / 2);
      await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      await expect(page.locator(".journey-room")).toBeVisible();
      await page.locator(".journey-room .ui-close").click();

      // A Raid Hall reward.
      await page.click('.lobby-rail [data-lobby-action="raids"]');
      await page.click('[data-raid-card="grumblecrag"]');
      await page.click('[data-ui-raid-tab="rewards"]');
      await page.click('[data-raid-reward="cragstone"]');
      await expect(page.locator(PREVIEW)).toContainText("Raid reward");
      await checkPreview(page, size);
      await snap(page, info, `item-preview-raid-${size.name}`);
      await page.locator("[data-ip-close]").click();
      await expect(page.locator(".rh-room")).toBeVisible();

      // A Spire floor: its boss and its whole first-clear reward.
      await page.locator(".rh-room [data-raid-back]").click();
      await page.click("[data-raid-spire]");
      const boss = page.locator('[data-spire-preview="10"]');
      await boss.scrollIntoViewIfNeeded();
      await boss.click();
      await expect(page.locator(PREVIEW)).toContainText(
        "Earthshaker of the Spire",
      );
      await checkPreview(page, size);
      await snap(page, info, `item-preview-spire-${size.name}`);
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      await expect(page.locator(".rh-room")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of SIZES)
  test(`Ranks, Spire floors and Roster looks open the preview at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(150_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await withRecords(page);
      const errors = await openLobby(page);
      if (size.inset) await setInsets(page, size.inset);
      const closed = () =>
        expect(page.locator("[data-item-preview]")).toHaveCount(0);

      // Ranks: a tier's row opens its title as worn and its coins.
      await page.click('.lobby-rail [data-lobby-action="ranks"]');
      const legend = page.locator('[data-rank-tier="6"]');
      await legend.click();
      await expect(page.locator(`${PREVIEW} .ip-name`)).toHaveText(
        /Legend title/i,
      );
      await expect(
        page.locator(`${PREVIEW} .ip-title-plate .title-tag`),
      ).toContainText("Legend");
      await checkPreview(page, size);
      await snap(page, info, `item-preview-rank-${size.name}`);
      // ‹ › step down the road (a row is 30 px on a small phone, so a tap
      // that lands on a neighbour is one step from the tier meant).
      await expect(page.locator(`${PREVIEW} .ip-count`)).toHaveText("1 / 7");
      await page.locator(`${PREVIEW} [data-ip-step="1"]`).click();
      await expect(page.locator(`${PREVIEW} .ip-name`)).toHaveText(
        /Nova title/i,
      );
      await page.keyboard.press("ArrowLeft");
      await expect(page.locator(`${PREVIEW} .ip-name`)).toHaveText(
        /Legend title/i,
      );
      await checkPreview(page, size);
      await page.keyboard.press("Escape");
      await closed();
      await expect(page.locator(".ranks-panel")).toBeVisible();
      await expect(legend).toBeFocused();
      await page.keyboard.press("Escape");

      // The Spire's Floors tab: a row opens that floor.
      await page.click('.lobby-rail [data-lobby-action="raids"]');
      await page.click("[data-raid-spire]");
      await page.locator('[data-ui-spire-tab="floors"]').click();
      await page.locator('[data-spire-floor-open="2"]').click();
      await expect(page.locator(`${PREVIEW} .ip-kicker`)).toHaveText(
        /Floor 2/i,
      );
      await checkPreview(page, size);
      await snap(page, info, `item-preview-floor-${size.name}`);
      await page.locator("[data-ip-close]").click();
      await closed();
      await page.keyboard.press("Escape");

      // The Roster's looks: a skin opens the fighter wearing it, with the
      // way to the Shop.
      await page.click('.lobby-rail [data-lobby-action="fighters"]');
      await page.click("[data-roster-details]");
      await page.click("[data-ui-rtab=skins]");
      const look = page.locator("[data-roster-look]").nth(1);
      await look.click();
      await expect(page.locator(`${PREVIEW} .ip-kind`)).toContainText("Skin");
      await expect(page.locator(`${PREVIEW} [data-ip-action]`)).toHaveText(
        /Shop/i,
      );
      // The window only: on a 667 px phone the Roster's own bar under it
      // has three buttons of unequal widths, as on main (reported apart).
      await checkPreview(page, size, false);
      await snap(page, info, `item-preview-look-${size.name}`);
      await page.mouse.click(2, size.height / 2);
      await closed();
      await expect(page.locator(".roster-room")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("with Reduce motion the preview shows one still moment", async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await withRecords(page);
    const errors = await openLobby(page);
    await askReducedMotion(page, true);
    await page.click("#lobby-journey-card");
    await page.click('[data-ui-jtab="levels"]');
    await page.click('[data-journey-item="solar-aura"]');
    // Wait for the still drawn at the canvas's final size: a canvas is
    // 300×150 until the preview sizes it, and the window's open animation
    // can draw it again once it has settled (CI's slow renderer read the
    // first moment too early, #820).
    await expect.poll(() => sized(page), { timeout: 10_000 }).toBe(true);
    await expect.poll(() => ink(page)).not.toBe("");
    await settle(page);
    const first = await ink(page);
    await page.waitForTimeout(600);
    expect(await ink(page)).toBe(first);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// A title as worn reads whole in every language: a long one ("Stormbreaker
// of the Spire", "Rompetormentas de la Torre") goes onto a second line in
// the preview's plate, never cut to "…" (owner, 5 Dec: titles match
// everywhere; CLAUDE.md, no "…" on what matters).
for (const lang of ["en", "es", "vi"] as const)
  for (const size of [SIZES[0], SIZES[3]])
    test(`every Spire title reads whole in its preview, ${lang} at ${size.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await withRecords(page);
        await page.addInitScript((l) => {
          localStorage.setItem("ea-locale", l);
        }, lang);
        const errors = await openLobby(page);
        await page.click('.lobby-rail [data-lobby-action="raids"]');
        await page.click("[data-raid-spire]");
        await page.locator('[data-ui-spire-tab="floors"]').click();
        const cut: string[] = [];
        for (const floor of [10, 20, 30, 40, 50, 60, 70]) {
          const node = page.locator(`[data-spire-floor-open="${floor}"]`);
          await node.scrollIntoViewIfNeeded();
          await node.click();
          // The title in the preview, as worn (the plate) or as the
          // floor's reward (the reward row).
          const tag = page.locator(`${PREVIEW} .title-tag`).first();
          await expect(tag).toBeVisible();
          await settle(page);
          cut.push(
            ...(await tag.evaluate((el, floor) => {
              const plate = el
                .closest(".ip-title-plate, .ip-reward-row, .ip-body")!
                .getBoundingClientRect();
              const words = el.querySelector(":scope > span") as HTMLElement;
              const out: string[] = [];
              const range = document.createRange();
              range.selectNodeContents(el);
              for (const r of range.getClientRects())
                if (r.left < plate.left - 0.5 || r.right > plate.right + 0.5)
                  out.push(
                    `floor ${floor}: outside its plate: ${words.textContent}`,
                  );
              if (
                el.scrollWidth > el.clientWidth + 1 ||
                words.scrollWidth > words.clientWidth + 1
              )
                out.push(`floor ${floor}: cut: ${words.textContent}`);
              return out;
            }, floor)),
          );
          if (floor === 70)
            await snap(page, info, `item-preview-title-${lang}-${size.name}`);
          await page.keyboard.press("Escape");
          await expect(page.locator("[data-item-preview]")).toHaveCount(0);
        }
        expect(cut).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// The same for every raid title as worn (the preview's plate, its
// narrowest place): no "…", nothing outside the plate.
for (const lang of ["en", "es", "vi"] as const)
  for (const size of [SIZES[0], SIZES[3]])
    test(`every raid title reads whole as worn, ${lang} at ${size.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await withRecords(page);
        await page.addInitScript((l) => {
          localStorage.setItem("ea-locale", l);
        }, lang);
        const errors = await openLobby(page);
        await page.click('.lobby-rail [data-lobby-action="raids"]');
        const cut: string[] = [];
        let longest = { boss: "", id: "", width: 0 };
        for (const boss of [
          "grumblecrag",
          "tidewyrm",
          "gloomshade",
          "somnara",
          "prismatail",
          "emberwing",
          "storm-twins",
        ]) {
          await page.click(`[data-raid-card="${boss}"]`);
          await page.click('[data-ui-raid-tab="rewards"]');
          const ids = await page
            .locator('[data-reward-kind="title"]')
            .evaluateAll((els) =>
              els.map((e) => (e as HTMLElement).dataset.raidReward!),
            );
          for (const id of ids) {
            const card = page.locator(`[data-raid-reward="${id}"]`);
            await card.scrollIntoViewIfNeeded();
            await card.click();
            const tag = page.locator(`${PREVIEW} .ip-title-plate .title-tag`);
            await expect(tag).toBeVisible();
            await settle(page);
            const r = await tag.evaluate((el) => {
              const plate = el
                .closest(".ip-title-plate")!
                .getBoundingClientRect();
              const words = el.querySelector(":scope > span") as HTMLElement;
              const range = document.createRange();
              range.selectNodeContents(el);
              const outside = [...range.getClientRects()].some(
                (r) => r.left < plate.left - 0.5 || r.right > plate.right + 0.5,
              );
              return {
                text: words.textContent ?? "",
                outside,
                cut:
                  el.scrollWidth > el.clientWidth + 1 ||
                  words.scrollWidth > words.clientWidth + 1,
                // Inline words (a wrapped title) have no scroll width:
                // the longest is the one with the most letters.
                width: (words.textContent ?? "").length,
              };
            });
            if (r.cut || r.outside)
              cut.push(
                `${boss}/${id}: ${r.cut ? "cut" : "outside"}: ${r.text}`,
              );
            if (r.width > longest.width) longest = { boss, id, width: r.width };
            await page.keyboard.press("Escape");
            await expect(page.locator("[data-item-preview]")).toHaveCount(0);
          }
          await page.locator(".rh-room [data-raid-back]").click();
        }
        // The longest title, as worn, for the PR's pictures.
        await page.click(`[data-raid-card="${longest.boss}"]`);
        await page.click('[data-ui-raid-tab="rewards"]');
        await page.locator(`[data-raid-reward="${longest.id}"]`).click();
        await settle(page);
        await snap(page, info, `item-preview-raid-title-${lang}-${size.name}`);
        expect(cut).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
