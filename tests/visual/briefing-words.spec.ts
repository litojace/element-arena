import { expect, test, type Page } from "@playwright/test";
import { STAGE_PLACES } from "../../apps/client/src/briefing/stage-places";
import { settle } from "./helpers";
import { briefingReady, openStageRoom } from "./story-stage-open";

/*
 * A briefing's words stand over its picture, never over anybody in it: the
 * title and the reason of every stage with a place of its own, on the phone
 * where one line of words reaches furthest into the picture.
 */
const PHONE = { width: 844, height: 390 };
// Chapter 2's court and its boss take CI the longest to load: 47 to 84 s a
// test (2 Jan 2027), the other chapters' 22 to 31 s.
test.setTimeout(180_000);

/** Each line of `of`'s words that lies over somebody. */
const overSomebody = (page: Page, of: string) =>
  page.evaluate((of) => {
    const words = document.createRange();
    words.selectNodeContents(document.querySelector(of)!);
    const cast = [...document.querySelectorAll(".bf-cast .sc-actor")];
    if (!cast.length) throw new Error(`${of}: nobody in the picture`);
    return [...words.getClientRects()].flatMap((line) =>
      cast
        .map((one) => one.getBoundingClientRect())
        .filter(
          (one) =>
            line.left < one.right &&
            line.right > one.left &&
            line.bottom > one.top,
        )
        .map(
          (one) =>
            `words to ${Math.round(line.right)}, ${Math.round(line.bottom)} over one from ${Math.round(one.left)}, ${Math.round(one.top)}`,
        ),
    );
  }, of);

for (const lang of ["vi", "es"] as const)
  for (const stageId of Object.keys(STAGE_PLACES))
    test(`${stageId}'s words lie over nobody (${lang})`, async ({
      browser,
    }) => {
      const page = await browser.newPage({
        viewport: PHONE,
        isMobile: true,
        hasTouch: true,
      });
      await openStageRoom(page, stageId, lang);
      await briefingReady(page);
      await expect(page.locator(".bf-comic.is-drawn")).toBeAttached();
      await settle(page);
      for (const words of [".bf-title", ".bf-why"])
        expect(
          await overSomebody(page, `.bf-head ${words}`),
          `${stageId} ${words}`,
        ).toEqual([]);
      await page.close();
    });
