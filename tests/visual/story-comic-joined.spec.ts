import { expect, test } from "@playwright/test";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import {
  checkEveryPage,
  label,
  openComic,
  stepOnce,
  type Size,
} from "./comic-reading";

// One speaker's two bubbles in a row are one: the first has the name, the
// last the tail (the leads' notes on chapter 3's first panel, 22 Dec: the
// first's tail ran into the second and left broken pieces by its name tag).
// A comic of its own: no line's length or chapter's layout can hide a case.
const SECOND_AT = 1500;
const panel = (
  backdrop: "arena-day",
  second: { left: number; right: number; top: number },
  firstTop = 12,
) => ({
  backdrop,
  width: 1,
  ms: 3000,
  actors: [
    {
      who: "wombolder" as const,
      pose: "idle" as const,
      facing: "right" as const,
      spot: { x: 17, bottom: 5, height: 28 },
    },
  ],
  bubbles: [
    {
      who: "wombolder" as const,
      line: "story.ch1.goodWhile.withYourFace" as const,
      left: 2,
      right: 62,
      top: firstTop,
      at: 300,
    },
    {
      who: "wombolder" as const,
      line: "story.ch1.goodWhile.everyone" as const,
      ...second,
      at: SECOND_AT,
    },
  ],
});
const JOINED: Comic = {
  id: "test.joined",
  place: { before: "t1" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: [
    // One over the other, its top far too low: it comes up to the first.
    {
      id: "stacked",
      panels: [panel("arena-day", { left: 2, right: 66, top: 55 })],
    },
    // Its top over the first's foot, as a longer language would have it.
    {
      id: "crowded",
      panels: [panel("arena-day", { left: 6, right: 66, top: 16 })],
    },
    {
      id: "beside",
      panels: [panel("arena-day", { left: 42, right: 30, top: 12 })],
    },
  ],
};
const SIZES: Size[] = [
  { width: 667, height: 375, phone: true },
  { width: 1440, height: 900, phone: false },
];

for (const size of SIZES)
  for (const lang of ["vi", "es"] as const)
    test(`two bubbles in a row are one in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      const { context, page } = await openComic(browser, JOINED, lang, size);
      try {
        const pages = await checkEveryPage(
          page,
          `joined-${lang}-${label(size)}`,
          size,
          { info },
        );
        expect(pages).toEqual(JOINED.pages.map((p) => p.id));
      } finally {
        await context.close();
      }
    });

// Heights in percent land between pixels. Rounded to whole ones on the way,
// they left a gap (or a double edge) between the two.
const STACKED: Comic = {
  ...JOINED,
  id: "test.stacked",
  pages: [10, 10.7, 11.4, 12.1, 12.8, 13.5].map((top) => ({
    id: `top-${top}`,
    panels: [panel("arena-day", { left: 2, right: 66, top: 55 }, top)],
  })),
};
test("two stacked bubbles share one edge wherever the first stands", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, STACKED, "vi", SIZES[0]);
  try {
    for (const { id } of STACKED.pages) {
      const shared = await page
        .locator(".story-comic .sc-page.is-current .sc-panel")
        .evaluate((panel) => {
          for (const a of panel.getAnimations({ subtree: true })) a.finish();
          const [first, second] = [...panel.querySelectorAll(".sc-bubble")].map(
            (b) => b.getBoundingClientRect(),
          );
          return first.bottom - second.top;
        });
      expect(shared, `${id}: px of edge the two share`).toBeGreaterThan(2.8);
      expect(shared, id).toBeLessThan(3.2);
      await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
    }
  } finally {
    await context.close();
  }
});

test("the first of two has the tail until the second comes in", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, JOINED, "en", SIZES[0]);
  try {
    /** The first bubble's tail and the second bubble, how solid each is. */
    const at = (ms: number) =>
      page
        .locator(".story-comic .sc-page.is-current .sc-panel")
        .evaluate((panel, ms) => {
          for (const a of panel.getAnimations({ subtree: true })) {
            a.pause();
            a.currentTime = ms;
          }
          const [first, second] = panel.querySelectorAll(".sc-bubble");
          return [
            Number(getComputedStyle(first, "::after").opacity),
            Number(getComputedStyle(second).opacity),
          ];
        }, ms);
    expect(await at(SECOND_AT - 50)).toEqual([1, 0]);
    expect(await at(SECOND_AT + 600)).toEqual([0, 1]);
    await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
  } finally {
    await context.close();
  }
});
