import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, skipTour, snap } from "./helpers";
import { fontFallbacks } from "./font-fallback";
import { expectMarksWhole } from "./marks-cut";

// The Photo Spot's caption is drawn in the game's own font. It asked for
// "Caveat", which the game never shipped, so every phone drew another one
// (docs/ui-themes.md, "Fonts: no fallback"). In every language, and with
// friends whose names have Vietnamese marks: our font, whole, on one line.

const FRIENDS = [
  ["friend-1", "Đỗ_Quỳnh", "mossloth", -90],
  ["friend-2", "bigbun", "astrabun", 80],
  ["friend-3", "zappykit", "voltkit", 150],
] as const;
/** Where the page's own player stands for the photo (plaza-album.spec.ts). */
const PHOTO_SPOT = { x: 1010, y: 520 };

const RUNS = [
  { width: 667, height: 375, langs: ["vi", "es", "en", "ja"] },
  { width: 844, height: 390, langs: ["vi", "es", "ko"] },
  { width: 1440, height: 900, langs: ["vi", "es", "zh-Hans"] },
];

/** The friends beside the player, and the photo they are in. */
async function photoWithFriends(page: Page) {
  await page.evaluate(
    ({ friends, at }) => {
      const w = window as any;
      w.__plazaPosition(at.x, at.y);
      for (const [key, name, character, dx] of friends) {
        w.__plazaWorld.join(key, `acct-${key}`, {
          name,
          title: null,
          titleColor: null,
          level: 9,
          character,
          skin: null,
        });
        Object.assign(w.__plazaWorld.bodyOf(key), { x: at.x + dx, y: at.y });
      }
    },
    { friends: FRIENDS, at: PHOTO_SPOT },
  );
  const button = page.locator('#pz-interact[data-id="photo"]');
  await expect(button).toBeVisible({ timeout: 20_000 });
  // Taken again until the page has heard of all three.
  await expect(async () => {
    const close = page.locator('#pz-photo [data-ph="close"]');
    if (await close.isVisible()) await close.click();
    await button.click();
    const caption = page.locator("#pz-photo .polaroid p");
    for (const [, name] of FRIENDS)
      await expect(caption).toContainText(name, { timeout: 1500 });
  }).toPass({ timeout: 30_000 });
  await settle(page);
}

for (const { width, height, langs } of RUNS)
  for (const lang of langs)
    test.describe(`the photo's caption at ${width}x${height} in ${lang}`, () => {
      const phone = width < 1000;
      test.use({
        viewport: { width, height },
        isMobile: phone,
        hasTouch: phone,
      });
      test("is drawn whole, in the game's font", async ({ page }, info) => {
        await skipTour(page);
        await page.addInitScript(
          (l) => localStorage.setItem("ea-locale", l),
          lang,
        );
        const errors = await openPlaza(page);
        await photoWithFriends(page);
        const caption = page.locator("#pz-photo .polaroid p");
        expect(
          await caption.evaluate((p) => p.scrollWidth - p.clientWidth),
          "the caption is cut",
        ).toBeLessThanOrEqual(0);
        expect(await fontFallbacks(page, { root: "#pz-photo" })).toEqual([]);
        // An OS that has a handwritten font would pass the check above.
        expect(
          await caption.evaluate((p) => getComputedStyle(p).fontFamily),
        ).toMatch(/^"?Archivo"?,/);
        // Its buttons: an icon keeps clear of its label (they touched), and
        // no label is cut. (The card leans a little on a desktop.)
        const buttons = await page
          .locator("#pz-photo .acts > *")
          .evaluateAll((all) =>
            all.map((b) => {
              const icon = b.querySelector("svg")?.getBoundingClientRect(),
                label = b.querySelector("span")?.getBoundingClientRect();
              return {
                cut: b.scrollWidth - b.clientWidth,
                gap: icon && label ? label.left - icon.right : null,
              };
            }),
          );
        expect(buttons.filter((b) => b.gap !== null)).toHaveLength(2);
        for (const { cut, gap } of buttons) {
          expect(cut, "a button's label is cut").toBeLessThanOrEqual(0);
          if (gap !== null)
            expect(gap, "an icon touches its label").toBeGreaterThan(4);
        }
        const name = `photo-caption-${width}x${height}-${lang}`;
        await snap(page, info, name);
        await expectMarksWhole(page, name);
        expect(errors).toEqual([]);
      });
    });
