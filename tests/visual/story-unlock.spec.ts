import { expect, test } from "@playwright/test";
import { hubMenu, openHub, openPlaza, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { playerAt } from "./player-level";
import { alreadyTold, storyAfter, storyIs } from "./story-told";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

// The story opens at level 7 (feature-unlocks.ts): its "Unlocked" sheet on
// the Lobby, whose Open begins with the story's film, and the Plaza's gate,
// which stands there from level 4 and says when.
type Size = {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
const SMALL: Size = { name: "667x375", width: 667, height: 375, phone: true };
const RUNS: { size: Size; lang: string }[] = [
  ...["en", "es", "vi", "zh-Hans", "ja", "ko"].map((lang) => ({
    size: SMALL,
    lang,
  })),
  {
    size: { name: "844x390", width: 844, height: 390, phone: true },
    lang: "en",
  },
  {
    size: {
      name: "852x393-island",
      width: 852,
      height: 393,
      phone: true,
      inset: ISLAND,
    },
    lang: "en",
  },
  {
    size: { name: "1440x900", width: 1440, height: 900, phone: false },
    lang: "en",
  },
];

for (const { size, lang } of RUNS)
  test.describe(`${size.name} in ${lang}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    test("level 7 unlocks the story, and Open begins with its film", async ({
      page,
    }, info) => {
      await playerAt(page, 7, { matches: 12, seen: 6 });
      await page.addInitScript((l) => {
        localStorage.setItem("ea-locale", l);
      }, lang);
      await alreadyTold(page, {});
      await storyIs(page, storyAfter(0));
      const errors = await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      const sheet = page.locator("[data-ui-confirm] .ui-modal");
      await expect(sheet).toBeVisible({ timeout: 20_000 });
      await settle(page);
      if (lang === "en")
        await expect(sheet.locator(".ui-title")).toHaveText(
          "Unlocked: Story Mode",
        );
      expect(await layoutProblems(page, size)).toEqual([]);
      await expectMarksWhole(page, `the story's sheet ${size.name} ${lang}`);
      await snap(page, info, `story-unlock-${size.name}-${lang}`);
      await sheet.locator("[data-ui-confirm-ok]").click();
      const asked = Date.now();
      await expect(page.locator(".story-comic.is-premiere")).toBeVisible({
        timeout: 30_000,
      });
      info.annotations.push({
        type: "film after Open (ms)",
        description: String(Date.now() - asked),
      });
      await expect(page.locator(".wm-screen")).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  });

test("Later on the story's sheet means later: its film comes the next time the game opens", async ({
  page,
}) => {
  await page.setViewportSize({ width: SMALL.width, height: SMALL.height });
  await playerAt(page, 7, { matches: 12, seen: 6 });
  await alreadyTold(page, {});
  await storyIs(page, storyAfter(0));
  const errors = await openHub(page);
  const sheet = page.locator("[data-ui-confirm] .ui-modal"),
    film = page.locator(".story-comic.is-premiere");
  await sheet.locator("[data-ui-cancel]").click();
  await expect(sheet).toHaveCount(0);
  // As a match or a screen would bring them back to a free Lobby.
  await hubMenu(page, "fighters");
  await expect(page.locator(".roster-room")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(8000);
  await expect(film).toHaveCount(0);

  await openHub(page);
  await expect(film).toBeVisible({ timeout: 30_000 });
  await expect(sheet).toHaveCount(0);
  expect(errors).toEqual([]);
});

test.describe("the Plaza's gate", () => {
  test.use({
    viewport: { width: SMALL.width, height: SMALL.height },
    isMobile: true,
    hasTouch: true,
  });
  for (const level of [5, 7] as const)
    test(`at level ${level} ${level < 7 ? "says when the story opens" : "opens its map"}`, async ({
      page,
    }, info) => {
      await playerAt(page, level, { matches: 12, seen: level });
      await alreadyTold(page, { premiere: true });
      await storyIs(page, storyAfter(0));
      const errors = await openPlaza(page);
      await page.evaluate(() => (window as any).__plazaPosition(1350, 1600));
      const button = page.locator("#pz-interact");
      await expect(button).toHaveAttribute("data-id", "story", {
        timeout: 20_000,
      });
      await button.click();
      if (level < 7) {
        await expect(
          page.getByText("Story Mode opens at Lv 7").first(),
        ).toBeVisible();
        await snap(page, info, "story-gate-says-when");
        await expect(page.locator(".wm-screen")).toHaveCount(0);
      } else
        await expect(page.locator(".wm-screen")).toBeVisible({
          timeout: 30_000,
        });
      expect(errors).toEqual([]);
    });
});
