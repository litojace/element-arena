import { expect, test, type Page } from "@playwright/test";
import { askReducedMotion, openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

// A fighter's skills (owner, 2 Dec 2026: "make tapping to see a champion's
// skills sensible"). The Skills tab lists every skill as one row; tapping a
// row opens it large in the window rewards open in (skills-window.ts,
// item-preview.ts): its picture over its reach, key and cooldown, the whole
// description, the combo and raid notes, and ‹ › through the fighter's
// skills. Checked at the review sizes: in the safe areas, words whole,
// 44 px controls, the reach cast out as it shows (still with Reduce motion).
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
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
const WINDOW = "[data-item-preview] .item-preview";
const NAME = `${WINDOW} .ip-name`;

async function openSkills(page: Page) {
  await page.click('.lobby-rail [data-lobby-action="fighters"]');
  await page.click("[data-roster-details]");
  await expect(page.locator(".roster-skill")).toHaveCount(5);
  await settle(page);
}

/** The shared layout rules (tests/visual/ui-measure.ts). */
async function sharedRules(page: Page, size: (typeof SIZES)[number]) {
  return layoutProblems(page, { inset: size.inset, phone: size.phone });
}

/** The window is in the safe area, reads whole, its controls 44 px. */
async function checkWindow(page: Page, size: (typeof SIZES)[number]) {
  const win = page.locator(WINDOW);
  await expect(win).toBeVisible();
  await settle(page);
  const b = (await win.boundingBox())!;
  const inset = size.inset ?? { left: 0, right: 0, top: 0, bottom: 0 };
  expect(b.x).toBeGreaterThanOrEqual(inset.left - 0.5);
  expect(b.x + b.width).toBeLessThanOrEqual(size.width - inset.right + 0.5);
  expect(b.y + b.height).toBeLessThanOrEqual(size.height - inset.bottom + 0.5);
  for (const sel of [
    "[data-ip-close]",
    '[data-ip-step="-1"]',
    '[data-ip-step="1"]',
  ]) {
    const r = (await page.locator(`${WINDOW} ${sel}`).boundingBox())!;
    expect(r.width, sel).toBeGreaterThanOrEqual(44);
    expect(r.height, sel).toBeGreaterThanOrEqual(44);
    // In view, inside the window (the steps stay put over long words).
    expect(r.y + r.height, sel).toBeLessThanOrEqual(b.y + b.height + 0.5);
  }
  const problems = await win.evaluate((m) => {
    const out: string[] = [];
    for (const t of m.querySelectorAll(".ip-body *")) {
      if (t.closest("svg")) continue;
      if (t.scrollWidth > t.clientWidth + 1) out.push(`cut: ${t.textContent}`);
    }
    const art = m.querySelector(".ip-art")!.getBoundingClientRect();
    if (Math.min(art.width, art.height) < 160)
      out.push(`small art ${art.width}×${art.height}`);
    // The ‹ › and the count share one line, centred on it.
    const [prev, count, next] = [
      '[data-ip-step="-1"]',
      ".ip-count",
      '[data-ip-step="1"]',
    ].map((s) => m.querySelector(s)!.getBoundingClientRect());
    const mid = (r: DOMRect) => r.top + r.height / 2;
    if (
      Math.abs(mid(prev!) - mid(count!)) > 1 ||
      Math.abs(mid(next!) - mid(count!)) > 1
    )
      out.push("steps out of line");
    return out;
  });
  expect(problems).toEqual([]);
  expect(await sharedRules(page, size)).toEqual([]);
}

for (const size of SIZES)
  test(`a skill opens large at ${size.name}`, async ({ browser }, info) => {
    test.setTimeout(150_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (size.inset) await setInsets(page, size.inset);
      await openSkills(page);
      // The list: no second copy of a skill above it, rows 44 px or more.
      await expect(page.locator(".roster-skill-big")).toHaveCount(0);
      for (const row of await page.locator(".roster-skill").all())
        expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await sharedRules(page, size)).toEqual([]);
      // The foot's buttons are one width, on one line (owner, 2 Dec 2026:
      // at 667×375 they were 97, 107 and 107 px).
      const foot = await page
        .locator(".roster-room .ui-panel-foot .ui-actions > .ui-btn")
        .evaluateAll((bs) =>
          bs.map((b) => {
            const r = b.getBoundingClientRect();
            return {
              w: r.width,
              top: r.top,
              cut: b.scrollWidth > b.clientWidth + 1,
            };
          }),
        );
      expect(foot).toHaveLength(3);
      for (const b of foot) {
        expect(Math.abs(b.w - foot[0]!.w)).toBeLessThanOrEqual(1);
        expect(Math.abs(b.top - foot[0]!.top)).toBeLessThanOrEqual(1);
        expect(b.cut).toBe(false);
      }
      // Raid tricks show on a phone too: some aren't a skill's (Voltkit's
      // Electric affinity against the Storm Twins), so no window has them.
      await expect(page.locator(".roster-tricks")).toContainText(
        "Electric affinity",
      );
      await page.locator(".roster-tricks").scrollIntoViewIfNeeded();
      await expect(page.locator(".roster-tricks")).toBeVisible();
      expect(await sharedRules(page, size)).toEqual([]);
      await snap(page, info, `skills-tricks-${size.name}`);
      await page
        .locator("[data-roster-region=body]")
        .evaluate((b) => (b.scrollTop = 0));
      await snap(page, info, `skills-list-${size.name}`);

      // Lightning Rod (a zone with a reach): the window, its reach cast out.
      const row = page.locator('[data-roster-skill="1"]');
      const name = (await row.locator(".roster-skill-text b").textContent())!;
      if (size.phone) await row.tap();
      else await row.click();
      await expect(page.locator(NAME)).toHaveText(name);
      await expect(page.locator(`${WINDOW} .ip-count`)).toHaveText("2 / 5");
      await expect(page.locator(`${WINDOW} .ip-reach`)).toHaveCount(1);
      await expect(page.locator(`${WINDOW} .ip-reach-hit`)).toHaveCSS(
        "animation-name",
        "ip-skill-cast",
      );
      await expect(page.locator(`${WINDOW} .ip-facts`)).toContainText(
        "What it does",
      );
      await checkWindow(page, size);
      await snap(page, info, `skill-window-${size.name}`);

      // ‹ › step through the five, and wrap.
      const names: string[] = [];
      for (let i = 0; i < 5; i++) {
        await page.locator(`${WINDOW} [data-ip-step="1"]`).click();
        names.push((await page.locator(NAME).textContent())!);
      }
      expect(names.at(-1)).toBe(name);
      expect(new Set(names).size).toBe(5);
      // The ultimate (Thunderstorm covers the whole court: nothing to aim)
      // shows its picture alone, large.
      await page.locator(`${WINDOW} [data-ip-step="1"]`).click();
      await page.locator(`${WINDOW} [data-ip-step="1"]`).click();
      await expect(page.locator(`${WINDOW} .ip-count`)).toHaveText("4 / 5");
      await expect(page.locator(`${WINDOW} .is-icon-only`)).toHaveCount(1);
      await checkWindow(page, size);
      await snap(page, info, `skill-window-ultimate-${size.name}`);

      // The ✕ closes it; the roster stays, on the Skills tab.
      await page.locator(`${WINDOW} [data-ip-close]`).click();
      await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      await expect(page.locator(".roster-skill")).toHaveCount(5);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("skills by keyboard: arrows move along the list, Enter opens, arrows step, Escape closes", async ({
  page,
}) => {
  const errors = await openLobby(page);
  await openSkills(page);
  await page.locator('[data-roster-skill="0"]').focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-roster-skill="1"]')).toBeFocused();
  // Moving along the list opens nothing.
  await expect(page.locator("[data-item-preview]")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.locator(`${WINDOW} .ip-count`)).toHaveText("2 / 5");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(`${WINDOW} .ip-count`)).toHaveText("1 / 5");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(`${WINDOW} .ip-count`)).toHaveText("5 / 5");
  // Escape closes the window only, and focus goes back to the row.
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-item-preview]")).toHaveCount(0);
  await expect(page.locator('[data-roster-skill="1"]')).toBeFocused();
  await expect(page.locator(".roster-skill")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("Reduce motion: the reach is a still", async ({ page }) => {
  const errors = await openLobby(page);
  await askReducedMotion(page, true);
  await openSkills(page);
  await page.click('[data-roster-skill="0"]');
  await expect(page.locator(`${WINDOW} .ip-reach-hit`)).toHaveCSS(
    "animation-name",
    "none",
  );
  // A still that shows the whole reach, not a frame of the cast.
  await expect(page.locator(`${WINDOW} .ip-reach-hit`)).toHaveCSS(
    "opacity",
    "1",
  );
  expect(errors).toEqual([]);
});
