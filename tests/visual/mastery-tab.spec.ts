import { expect, test, type Locator, type Page } from "@playwright/test";
import { settle, snap } from "./helpers";
import { MASTERY_PLAYERS, openMasteryTab } from "./mastery-players";
import { expectMarksWhole } from "./marks-cut";
import { spills } from "./ui-checks";
import { ISLAND, layoutProblems } from "./ui-measure";
import { measure } from "./word-contrast";

// The player card's Mastery tab (screens/mastery/) for a new, a middling and
// a veteran player. Its languages: players-languages.spec.ts.
const PHONE = { width: 844, height: 390 };
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { ...PHONE, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1024, height: 768, phone: false, island: false },
  { width: 1180, height: 820, phone: false, island: false },
  { width: 1440, height: 900, phone: false, island: false },
];
const tile = (panel: Locator, id: string) =>
  panel.locator(`.ms-tile[data-mastery-fighter="${id}"]`);

/** Rings that run into the name under them (the glow and leading aside). */
const ringsOnNames = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll(".ms-tile")].flatMap((t) => {
      const ring = t.querySelector(".ms-ring-line")!.getBoundingClientRect();
      const name = t.querySelector(".ms-name")!;
      const box = name.getBoundingClientRect();
      const size = parseFloat(getComputedStyle(name).fontSize);
      // Anton's capitals are 0.86 em tall, in the middle of the line.
      const capTop = box.top + (box.height - size * 0.86) / 2;
      return ring.bottom <= capTop
        ? []
        : [`${name.textContent} ${(ring.bottom - capTop).toFixed(1)}px`];
    }),
  );

/** What the open road covers of the row above it, or cuts of its title. */
const roadProblems = (panel: Locator) =>
  panel.evaluate((p) => {
    const box = p.querySelector(".ms-detail")!.getBoundingClientRect();
    const title = p.querySelector(".ms-step-title")!.getBoundingClientRect();
    const covered = [...p.querySelectorAll(".ms-tile .ui-bar")].filter((b) => {
      const r = b.getBoundingClientRect();
      return r.bottom > box.top && r.top < box.bottom;
    });
    return [
      ...covered.map((b) => `covers ${b.closest("button")!.ariaLabel}`),
      ...(title.right > box.right ? ["the title runs out of the road"] : []),
    ];
  });

/** How far the tapped fighter's tile and road stick out of what is seen. */
const outOfSight = (panel: Locator) =>
  panel.locator("[data-profile-main]").evaluate((main) => {
    const seen = main.getBoundingClientRect();
    const at = (s: string) => main.querySelector(s)!.getBoundingClientRect();
    const stand = at('.ms-tile[aria-expanded="true"] .ms-stand');
    const road = at(".ms-road");
    return Math.max(0, seen.top - stand.top, road.bottom - seen.bottom);
  });

for (const size of SIZES)
  for (const who of MASTERY_PLAYERS)
    test(`a ${who} player's mastery fits ${size.width}x${size.height}`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const { errors, panel } = await openMasteryTab(page, who, size);
        const at = `mastery-${who}-${size.width}`;
        const fits = async (state: string) => {
          await settle(page);
          await snap(page, info, `${at}-${state}`);
          await expectMarksWhole(page, `${at}-${state}`);
          expect(
            await layoutProblems(page, {
              inset: size.island ? ISLAND : undefined,
              phone: size.phone,
            }),
            state,
          ).toEqual([]);
          expect(await spills(page, ".profile-panel"), state).toEqual([]);
        };
        await expect(panel.locator(".ms-tile")).toHaveCount(18);
        await expect(panel.locator(".ms-goal")).toHaveCount(
          { new: 1, middling: 3, veteran: 2 }[who],
        );
        await expect(panel.locator(".ms-tally .ui-num")).toHaveText(
          {
            new: ["0", "0", "0", "0"],
            middling: ["1", "2", "3", "3"],
            veteran: ["16", "2", "0", "0"],
          }[who],
        );
        await fits("open");
        expect(await ringsOnNames(page)).toEqual([]);
        // Every row's road opens in sight: the first, and the last one.
        for (const id of ["cindrake", "wombolder"]) {
          await tile(panel, id).click();
          await fits(`road-${id}`);
          expect(await roadProblems(panel)).toEqual([]);
          expect(await outOfSight(panel), `${id}'s road`).toBeLessThanOrEqual(
            1,
          );
          await tile(panel, id).click();
          await expect(panel.locator(".ms-road")).toHaveCount(0);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("a tap opens a fighter's road, and its button the fighter's page", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  const { errors, panel } = await openMasteryTab(page, "middling");
  // A goal opens the same road as its tile.
  await panel.locator('.ms-goal[data-mastery-fighter="cindrake"]').click();
  await expect(tile(panel, "cindrake")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const road = panel.locator(".ms-road");
  await expect(road.locator(".ms-step")).toHaveCount(4);
  await expect(road.locator(".is-reached")).toHaveCount(2);
  await panel.locator('[data-mastery-page="cindrake"]').click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(".roster-room.is-split")).toContainText("Cindrake");
  await expect(page.locator("[data-roster-back]")).toBeVisible();
  expect(errors).toEqual([]);
});

test("its words keep AA contrast, with a road open", async ({ page }) => {
  await page.setViewportSize(PHONE);
  const { panel } = await openMasteryTab(page, "middling");
  await tile(panel, "cindrake").click();
  const low = await measure(page, "mastery");
  expect(low.filter((w) => w.includes(".ms-"))).toEqual([]);
});

test("Low and Reduce motion show all of it, standing still", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { panel } = await openMasteryTab(page, "veteran");
  await tile(panel, "cindrake").click();
  await settle(page);
  await expect(panel.locator(".ms-tile .ms-ring-line")).toHaveCount(18);
  await expect(panel.locator(".ms-tile .ms-ring-glow")).toHaveCount(18);
  await expect(panel.locator(".ms-road .is-reached")).toHaveCount(4);
  expect(
    await panel.evaluate(
      (p) =>
        p
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === "running").length,
    ),
  ).toBe(0);
});
