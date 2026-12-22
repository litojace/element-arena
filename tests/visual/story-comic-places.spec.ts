import { expect, test } from "@playwright/test";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { openComic } from "./comic-reading";

// Where the people of a panel stand when its place isn't shown from its
// middle, or they stand aside of their spot: whoever is painted into a layer
// stays on its picture, and a bubble points at where its speaker really is.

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
  ],
};

test("whoever stands in a layer or aside of a spot is where the panel draws and points at them", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(browser, EAST, "en", {
    width: 844,
    height: 390,
    phone: true,
  });
  await expect(page.locator(".sc-bubble")).toBeVisible();
  await page.waitForTimeout(2600);
  const at = await page.evaluate(() => {
    const box = (selector: string) =>
      document.querySelector(selector)!.getBoundingClientRect();
    const [picture, people, speaker, bubble] = [
      ".sc-layer.is-mid img",
      ".sc-layer.is-mid .sc-figures",
      '.sc-actor[data-who="wombolder"]',
      ".sc-bubble",
    ].map(box);
    const node = document.querySelector<HTMLElement>(".sc-bubble")!;
    return {
      picture: { left: picture.left, width: picture.width },
      people: { left: people.left, width: people.width },
      speaker: speaker.left + speaker.width / 2,
      tail:
        bubble.left +
        Number.parseFloat(getComputedStyle(node).getPropertyValue("--tail")),
    };
  });
  expect(at.people.left).toBeCloseTo(at.picture.left, 0);
  expect(at.people.width).toBeCloseTo(at.picture.width, 0);
  expect(Math.abs(at.tail - at.speaker)).toBeLessThan(20);
  expect(errors).toEqual([]);
  await context.close();
});
