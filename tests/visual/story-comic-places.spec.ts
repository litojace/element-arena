import { expect, test, type Page } from "@playwright/test";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { openComic, stepOnce } from "./comic-reading";

// Where the people of a panel stand when its place isn't shown from its
// middle, or they stand aside of their spot: whoever is painted into a layer
// stays on its picture, and a bubble points at where its speaker really is,
// or was: one who goes down a hole before the panel ends is aimed at where it
// stood to say it (22 Dec: "Me first!" pointed past the panel's edge).

/** `root-east` shows its hall 78% of the way across. */
const EAST: Comic = {
  id: "test.places",
  place: { before: "t1" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: [
    {
      id: "east",
      panels: [
        {
          backdrop: "root-east",
          width: 1,
          ms: 2000,
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              layer: "mid",
              spot: { x: 70, bottom: 20, height: 24 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              spot: { x: 50, bottom: 8, height: 44, aside: -0.8 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.title",
              left: 10,
              right: 40,
              top: 8,
              at: 200,
            },
          ],
        },
      ],
    },
    {
      id: "goes",
      panels: [
        {
          backdrop: "root-east",
          width: 1,
          ms: 3000,
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              spot: { x: 72, bottom: 8, height: 40 },
              leaves: { at: 2200, ms: 100 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.goodWhile.title",
              left: 10,
              right: 40,
              top: 8,
              at: 200,
              until: 1800,
            },
          ],
        },
      ],
    },
  ],
};

/** On the current page, px across the window: where the bubble's tail ends
 *  (its lowest point), and its speaker's box. */
const aimed = (page: Page) =>
  page.evaluate(() => {
    const now = document.querySelector(".sc-page.is-current")!;
    const tail = now.querySelector<SVGPathElement>(
      ".sc-part.is-paper .sc-tail",
    )!;
    const left = tail.ownerSVGElement!.getBoundingClientRect().left;
    let tip = tail.getPointAtLength(0);
    for (let d = 0; d < tail.getTotalLength(); d++) {
      const p = tail.getPointAtLength(d);
      if (p.y > tip.y) tip = p;
    }
    const speaker = now
      .querySelector('.sc-actor[data-who="wombolder"]')!
      .getBoundingClientRect();
    return { tip: left + tip.x, speaker };
  });
const expectAimed = async (page: Page) => {
  const { tip, speaker } = await aimed(page);
  expect(tip).toBeGreaterThan(speaker.left);
  expect(tip).toBeLessThan(speaker.left + speaker.width);
};

test("a bubble points at where its speaker stands, or stood", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(browser, EAST, "en", {
    width: 844,
    height: 390,
    phone: true,
  });
  const now = page.locator(".sc-page.is-current");
  await expect(now.locator(".sc-bubble")).toBeVisible();
  await page.waitForTimeout(2600);
  const at = await page.evaluate(() =>
    [".sc-layer.is-mid img", ".sc-layer.is-mid .sc-figures"].map((s) => {
      const { left, width } = document
        .querySelector(s)!
        .getBoundingClientRect();
      return { left, width };
    }),
  );
  expect(at[1].left).toBeCloseTo(at[0].left, 0);
  expect(at[1].width).toBeCloseTo(at[0].width, 0);
  await expectAimed(page);
  await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
  await expect(now.locator(".sc-bubble")).toBeVisible();
  await expectAimed(page);
  expect(errors).toEqual([]);
  await context.close();
});
