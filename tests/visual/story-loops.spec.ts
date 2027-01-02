import { expect, test, type Page } from "@playwright/test";
import { LOOPS } from "../../apps/client/src/story/comic/backdrops/loops";
import { openComic } from "./comic-reading";

/*
 * Fires in a comic's backdrop (story/comic/loop-nodes.ts): each burns on,
 * drawing by drawing, for as long as its panel is read. Low graphics plays
 * half the drawings; with Reduce motion each is one still drawing.
 */

const PHONE = { width: 852, height: 393, phone: true } as const;

/** Which drawing each fire on the page shows now. */
const showing = (page: Page) =>
  page.evaluate(
    (drawings) =>
      [
        ...document.querySelectorAll<HTMLImageElement>(
          ".sc-page.is-current .sc-loop > img",
        ),
      ].map((img) => {
        const moved = new DOMMatrix(getComputedStyle(img).transform).e;
        return (-moved / img.offsetWidth) * drawings;
      }),
    LOOPS["fire-loop"].drawings,
  );

/** Every drawing each of the fires shows in about two seconds. */
async function shown(page: Page) {
  const seen: Set<number>[] = [];
  for (let i = 0; i < 60; i++) {
    (await showing(page)).forEach((at, n) =>
      (seen[n] ??= new Set()).add(Math.round(at * 100) / 100),
    );
    await page.waitForTimeout(30);
  }
  return seen;
}

test("the Terrace's fires burn, drawing by drawing", async ({ browser }) => {
  const { context, page, errors } = await openComic(
    browser,
    "ch6.landing",
    "en",
    PHONE,
  );
  const seen = await shown(page);
  expect(seen).toHaveLength(3);
  for (const drawings of seen) {
    expect(drawings.size).toBeGreaterThan(4);
    // Whole drawings only, never between two.
    for (const at of drawings) expect(at % 1).toBeCloseTo(0, 1);
  }
  expect(errors).toEqual([]);
  await context.close();
});

test("Low graphics plays every second drawing", async ({ browser }) => {
  const { context, page } = await openComic(
    browser,
    "ch6.landing",
    "en",
    PHONE,
    { saved: { "ea-graphics": "low" } },
  );
  for (const drawings of await shown(page)) {
    expect(drawings.size).toBeGreaterThan(1);
    for (const at of drawings) expect(at % 2).toBeCloseTo(0, 1);
  }
  await context.close();
});

test("with Reduce motion each fire is one still drawing", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    "ch6.landing",
    "en",
    PHONE,
    { saved: { "ea-reduce-motion": "on" } },
  );
  for (const drawings of await shown(page)) expect(drawings.size).toBe(1);
  await context.close();
});
