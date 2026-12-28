/**
 * The story of the day after each Reel: another frame of the same game than
 * the cover's, with one line of its own, since those who saw the Reel see it
 * too. Writes OUT/<reel>-story.jpg from the films in OUT/raw/.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/reels-2-0/stories.ts <reel> [...]
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { showChecked } from "../reel-page";
import { makeStill, type Still } from "./covers";
import { OUT, REEL } from "./plan";
import { linePage } from "./words";

/** By Reel, chosen by eye. */
export const STORIES: Record<string, Still & { line: string; top?: number }> = {
  "1-roster": {
    film: "roster-last",
    frame: 100,
    part: { width: 800, x: 140, y: 330 },
    line: "3% health? Fine.",
  },
  "3-pyranda": {
    film: "pyranda-mortar",
    frame: 56,
    line: "Shy? Yes. Safe? No.",
  },
  "4-plaza": { film: "plaza-pond", frame: 95, line: "Fish? No. Teapot." },
  "5-terradon": {
    film: "terradon-wake",
    frame: 206,
    part: { width: 980, x: 100, y: 178 },
    line: "They poked it.",
  },
  "6-sunbara": {
    film: "sunbara-spa",
    frame: 28,
    part: { width: 800, x: 190, y: 0 },
    line: "Your healer is a capybara.",
  },
  cragmuff: { film: "cragmuff-cover", frame: 280, line: "Red means run." },
  tidelotl: {
    film: "tidelotl-cover",
    frame: 134,
    part: { width: 850, x: 230, y: 100 },
    line: "Something is down there.",
  },
  // Under the cats: the boss's bar is above them.
  inkpurr: {
    film: "inkpurr-yard",
    frame: 176,
    line: "That was a fake.",
    top: 1440,
  },
  snoozaku: {
    film: "snoozaku-dreamer-sees",
    frame: 332,
    part: { width: 870, x: 10, y: 370 },
    line: "Do not disturb.",
    top: 1440,
  },
  prismell: {
    film: "prismell-light",
    frame: 71,
    part: { width: 860, x: 200, y: 330 },
    line: "Disco's open.",
    top: 1455,
  },
  "storm-twins": {
    film: "twins-both",
    frame: 160,
    part: { width: 830, x: 225, y: 430 },
    line: "Do not unplug.",
    top: 1455,
  },
};

async function makeStories(reels: string[]) {
  mkdirSync(`${OUT}/words`, { recursive: true });
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ viewport: REEL });
    for (const reel of reels) {
      const story = STORIES[reel];
      if (!story) throw new Error(`stories: no story for "${reel}"`);
      const words = `${reel}-story`;
      await showChecked(
        page,
        `${OUT}/words/${words}.html`,
        linePage({ text: story.line, top: story.top }),
      );
      await page.screenshot({
        path: `${OUT}/words/${words}.png`,
        omitBackground: true,
      });
      console.log(`stories: ${makeStill(story, words, `${reel}-story.jpg`)}`);
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1]?.endsWith("stories.ts"))
  await makeStories(process.argv.slice(2));
