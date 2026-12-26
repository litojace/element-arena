import { expect, test, type Page } from "@playwright/test";
import type {
  Comic,
  ComicActor,
} from "../../apps/client/src/story/comic/comic-types";
import { openComic, type Size } from "./comic-reading";

// A figure turned over in a panel (docs/story-comics.md): washed up on its
// head, or its own picture in the water. Its still and its live figure are
// drawn by different code, and must lie in the same place.
const PHONE: Size = { width: 667, height: 375, phone: true };
/** (One with fins and a tail: a round one is much the same upside down.) */
const FIGURE: ComicActor = {
  who: "tidefin",
  pose: "idle",
  facing: "right",
  noShadow: true,
  spot: { x: 28, bottom: 25, height: 40 },
};
const comicOf = (actors: ComicActor[]): Comic => ({
  id: "test.turned",
  place: { before: "t1" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: [
    {
      id: "one",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 9000,
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 0, y: 0, zoom: 1 },
            ms: 1000,
          },
          actors,
        },
      ],
    },
  ],
});

/** The shown panel's figures alone, on white, as a data URL. */
async function castOf(page: Page) {
  await page.addStyleTag({
    content: `.sc-panel.is-shown .sc-layer, .sc-panel.is-shown .sc-ground { visibility: hidden !important }
      .sc-panel.is-shown :is(.sc-live, .sc-actor) { visibility: visible }
      .sc-panel.is-shown, .sc-panel.is-shown * { background-color: #fff !important }`,
  });
  await page.waitForTimeout(600);
  const shot = await page
    .locator(".story-comic .sc-panel.is-shown .sc-shot")
    .screenshot();
  return `data:image/png;base64,${shot.toString("base64")}`;
}

/** How much two pictures' figures cover each other, 0 to 1: as they lie, or
 *  the second turned half round about the first one's middle. */
const overlap = (page: Page, one: string, other: string, half = false) =>
  page.evaluate(
    async ({ one, other, half }) => {
      const inkOf = async (url: string) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        const { width, height } = image;
        const c = new OffscreenCanvas(width, height).getContext("2d")!;
        c.drawImage(image, 0, 0);
        const { data } = c.getImageData(0, 0, width, height);
        const ink = new Set<number>();
        for (let i = 0; i < width * height; i++)
          if (Math.min(...data.slice(i * 4, i * 4 + 3)) < 225) ink.add(i);
        return { ink, width };
      };
      const [a, b] = [await inkOf(one), await inkOf(other)];
      const xs = [...a.ink].map((i) => i % a.width),
        ys = [...a.ink].map((i) => Math.floor(i / a.width));
      const ends = (of: number[]) =>
        of.reduce((n, v) => Math.min(n, v), Infinity) +
        of.reduce((n, v) => Math.max(n, v), 0);
      const [across, down] = [ends(xs), ends(ys)];
      let both = 0;
      for (const i of b.ink) {
        const x = i % b.width,
          y = Math.floor(i / b.width);
        if (a.ink.has(half ? (down - y) * a.width + across - x : i)) both++;
      }
      return { of: a.ink.size, share: both / (a.ink.size + b.ink.size - both) };
    },
    { one, other, half },
  );

test("a figure turned over lies in one place, still or live", async ({
  browser,
}) => {
  const shotOf = async (actor: ComicActor, how: "still" | "live") => {
    const { context, page, errors } = await openComic(
      browser,
      comicOf([actor]),
      "en",
      PHONE,
      how === "still"
        ? { before: () => localStorage.setItem("ea-graphics", "low") }
        : undefined,
    );
    await expect(page.locator(".sc-live")).toHaveCount(how === "live" ? 1 : 0);
    const shot = await castOf(page);
    expect(errors).toEqual([]);
    await context.close();
    return shot;
  };
  const over = { ...FIGURE, turned: 180 };
  const [upright, still, live] = [
    await shotOf(FIGURE, "still"),
    await shotOf(over, "still"),
    await shotOf(over, "live"),
  ];
  const page = await browser.newPage();
  const turnedBy = await overlap(page, upright, still, true);
  expect(turnedBy.of, "a figure was drawn").toBeGreaterThan(5000);
  expect(turnedBy.share, "the still is upside down in place").toBeGreaterThan(
    0.93,
  );
  // (The live one breathes, so it is never the still to the pixel.)
  const { share } = await overlap(page, still, live);
  expect(share, "the live figure lies where its still did").toBeGreaterThan(
    0.8,
  );
  await page.close();
});

// The owner's king writes "SEE?" on a line of its own (chapter 2).
test("words written on a thing break where their line says", async ({
  browser,
}) => {
  const comic = comicOf([FIGURE]);
  comic.pages[0].panels[0].props = [
    {
      picture: "well-bubble",
      spot: { x: 65, bottom: 20, height: 70 },
      words: {
        line: "story.ch2.marsh.see",
        at: 0,
        left: 5,
        top: 10,
        width: 90,
        height: 80,
      },
    },
  ];
  const { context, page } = await openComic(browser, comic, "en", PHONE);
  const tops = await page.locator(".sc-lettered").evaluate((box) => {
    const text = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const node = text.nextNode()!;
    const words = node.textContent!;
    const topOf = (at: number) => {
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + 1);
      return Math.round(range.getBoundingClientRect().top);
    };
    return { first: topOf(0), next: topOf(words.indexOf("\n") + 1) };
  });
  expect(tops.next).toBeGreaterThan(tops.first);
  await context.close();
});
