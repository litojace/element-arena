import { expect, test } from "@playwright/test";
import { openOver } from "./comic-reading";
import { closeContexts } from "./close-context";
import { countPictures, mostPicturesHeld } from "./pictures-held";
import { BEFORE, lobby } from "./story-lobby";

/*
 * What the heaviest comics and the premiere hold of pictures on a phone with
 * a sharp screen, the Lobby's among them (docs/story-comics.md, "What a comic
 * holds"): they were 650, 566 and 460 MB (2 Jan 2027).
 */
test.use({
  viewport: { width: 852, height: 393 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 3,
});
/** MB, for a champion in its own look. They hold 296 to 325, by what is
 *  handed over (canvas to bitmap) at the moment that is looked at. */
const MOST = 350;
test.afterEach(({ browser }) => closeContexts(browser));

for (const id of ["c8.reveal", "c8.evening"])
  test(`${id} keeps to its memory, made and read there and back`, async ({
    page,
  }) => {
    test.setTimeout(420_000);
    await countPictures(page);
    await lobby(page, BEFORE);
    const made = await mostPicturesHeld(page, openOver(page, id));
    const pages = page.locator(".story-comic .sc-page");
    const last = (await pages.count()) - 1;
    const read = async () => {
      for (const key of ["ArrowRight", "ArrowLeft"])
        for (let i = 0; i < last; i++) {
          await page.keyboard.press(key);
          await page.waitForTimeout(300);
        }
    };
    const turned = await mostPicturesHeld(page, read());
    await expect(pages.first()).toHaveClass(/is-current/);
    console.log(`${id}: ${made} MB while made, ${turned} while read`);
    expect(made, "MB while it is made").toBeLessThan(MOST);
    expect(turned, "MB while it is read").toBeLessThan(MOST);
  });

test("the premiere keeps to its memory", async ({ page }) => {
  test.setTimeout(420_000);
  await countPictures(page);
  await lobby(page, BEFORE, { told: {} });
  const title = page.locator(".sp-title").waitFor({
    state: "attached",
    timeout: 300_000,
  });
  const most = await mostPicturesHeld(page, title);
  console.log(`the premiere: ${most} MB`);
  expect(most, "MB until its title").toBeLessThan(MOST);
});
