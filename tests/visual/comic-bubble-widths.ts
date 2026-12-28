import type { Page } from "@playwright/test";
import { bubbleOverProblems } from "./comic-bubble-over";
import { bubbleProblems } from "./comic-bubble-problems";
import { hiddenOnTheWay } from "./comic-on-the-way";
import { readingOrderProblems } from "./comic-reading-order";
import { settle } from "./helpers";

/**
 * The widths a comic's letters are read at besides their own: 2% narrower
 * and 2% wider. A line's width is its browser's to say, and a bubble goes
 * where its words' width sends it: chapter 1's "Plan C worked!" had its tail
 * clear of Pangrove here and across its sprout on CI's Chromium (24 Dec
 * 2026). A page that is right at all three has room for a phone's own.
 * COMIC_WIDTHS=0.96,0.99,1.01,1.04 tries others, to see how much room it has.
 */
const WIDTHS = (process.env.COMIC_WIDTHS ?? "0.98,1.02").split(",").map(Number);

/**
 * All that is wrong with where the current page's bubbles stand. A rule about
 * their place goes here, so that every width is read by it: "hangs over you"
 * was read at the letters' own width only, and chapter 5's flight passed here
 * and failed on CI (27 Dec 2026).
 */
export const bubblePlaceProblems = async (page: Page) => [
  ...(await bubbleProblems(page)),
  ...(await bubbleOverProblems(page)),
  ...(await readingOrderProblems(page)),
  ...(await hiddenOnTheWay(page)),
];

/**
 * Place the current page's bubbles again with every line measured `width`
 * times as wide, as when a font comes in late (comic-fit.ts). The current
 * page is placed at once; whatever is measured after it is its own width.
 */
const placeAt = (page: Page, width: number) =>
  page.evaluate((width) => {
    const pens = CanvasRenderingContext2D.prototype;
    const measureText = pens.measureText;
    pens.measureText = function (this: CanvasRenderingContext2D, text) {
      const { width: own } = measureText.call(this, text);
      return { width: own * width } as TextMetrics;
    };
    try {
      document.fonts.dispatchEvent(new Event("loadingdone"));
    } finally {
      pens.measureText = measureText;
    }
  }, width);

/** What is wrong with the current page's bubbles at the other widths. Leaves
 *  them as they were. */
export async function bubbleProblemsAtOtherWidths(page: Page) {
  const out: string[] = [];
  for (const width of WIDTHS) {
    await placeAt(page, width);
    await settle(page);
    for (const problem of await bubblePlaceProblems(page))
      out.push(`letters ${width} times as wide: ${problem}`);
  }
  await placeAt(page, 1);
  await settle(page);
  return out;
}
