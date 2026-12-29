import { test } from "@playwright/test";
import { settle } from "./helpers";
import { openStoryMap } from "./story-trail-open";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { ISLAND } from "./ui-measure";
const OUT = process.env.SHOT_OUT!;
/** The first `open` chapters out; chapter 1 part way. */
const OPEN = Number(process.env.SHOT_OPEN ?? 1);
const won = STORY_CHAPTERS.filter((c) => c.order < OPEN).flatMap((c) =>
  c.stages.map((s) => s.id),
);
const part = STORY_CHAPTERS.find((c) => c.order === OPEN)!
  .stages.slice(0, 3)
  .map((s) => s.id);
const STATE = buildStoryState(
  {
    stages: [...won, ...part].map((id) => ({
      id,
      stars: 7,
      encore: false,
      bestSeconds: 90,
      clears: 1,
    })),
    claims: [...won, ...part].map((id) => `stage:${id}`),
  },
  STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: c.order <= OPEN })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);
const TAG = process.env.SHOT_TAG!;
const LANG = (process.env.SHOT_LANG ?? "en") as any;
for (const [w, h, phone] of [
  [852, 393, true],
  [1650, 1050, false],
] as const)
  test(`${w}`, async ({ browser }) => {
    test.setTimeout(180000);
    const page = await browser.newPage({
      viewport: { width: w, height: h },
      isMobile: phone,
      hasTouch: phone,
      deviceScaleFactor: phone ? 3 : 1,
    });
    await openStoryMap(page, LANG, STATE, {
      inset: phone ? ISLAND : undefined,
    });
    await settle(page);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/${TAG}-${w}.png` });
    await page.close();
  });
