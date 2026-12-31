import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  buildStoryState,
  type StoryState,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { comicsRead } from "./story-comics-read";
import { openStoryMap } from "./story-trail-open";

// The story's own music in the running game (music/tune-player.ts; owner, 31
// Dec: music "bị cắt lẹ quá thì cũng như ko"): one start, from the map
// through a comic and back, and out as the story is left. The harness serves
// silent songs (song-stand-in.ts), so what is looked at is what plays when.

const story = (cleared: readonly string[]): StoryState =>
  buildStoryState(
    {
      stages: cleared.map((id) => ({
        id,
        stars: 7,
        bestSeconds: 60,
        clears: 1,
        encore: false,
      })),
      claims: [],
    },
    STORY_CHAPTERS.map((c, i) => ({ chapter: c.id, released: i === 0 })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
const NEW = story([]);
const WON = story(STORY_CHAPTERS[0].stages.map(({ id }) => id));

interface Loop {
  at: number;
  /** When it was told to stop, on its context's clock. */
  stopped?: number;
}
/** Writes down every looping sound that starts, and its stop. */
const listen = (page: Page) =>
  page.addInitScript(() => {
    const loops: Loop[] = ((window as any).__loops = []);
    const of = new WeakMap<AudioScheduledSourceNode, Loop>();
    const { start, stop } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) {
        const loop = { at: args[0] || this.context.currentTime };
        of.set(this, loop);
        loops.push(loop);
      }
      return start.apply(this, args);
    };
    AudioBufferSourceNode.prototype.stop = function (when) {
      const loop = of.get(this);
      if (loop) loop.stopped = when ?? this.context.currentTime;
      return stop.call(this, when);
    };
  });
/** The tune's two parts: the loops that started in one moment. */
const tunes = (page: Page) =>
  page.evaluate(() => {
    const loops: Loop[] = (window as any).__loops;
    return loops
      .filter((a) => loops.some((b) => a !== b && a.at === b.at))
      .map(({ stopped }) => ({ stopped: stopped !== undefined }));
  });
const PLAYING = [{ stopped: false }, { stopped: false }];
const STOPPED = [{ stopped: true }, { stopped: true }];
const comic = (page: Page) => page.locator(".story-comic");
const skip = (page: Page) =>
  page.locator(".sc-skip").evaluate((b: HTMLElement) => b.click());

test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
});

test("one tune from the map through a comic and back, then out", async ({
  page,
}) => {
  await listen(page);
  const errors = await openStoryMap(page, "en", WON);
  await expect.poll(() => tunes(page), { timeout: 20_000 }).toEqual(PLAYING);
  await page.click('[data-wm-tab="notebook"]');
  await page.click('.wm-chips [data-wm-region="1"]');
  await page.locator('.wm-comics [data-wm-read="ch1.planB"]').click();
  await expect(comic(page)).toBeVisible({ timeout: 30_000 });
  await skip(page);
  await expect(comic(page)).toHaveCount(0);
  expect(await tunes(page)).toEqual(PLAYING);
  await page.click("[data-wm-leave]");
  await expect.poll(() => tunes(page)).toEqual(STOPPED);
  expect(errors).toEqual([]);
});

test("the first comic waits in silence, and the tune comes out of its KRUMP", async ({
  page,
}) => {
  await listen(page);
  await comicsRead(page, ["ch1.opening"]);
  const errors = await openStoryMap(page, "en", NEW);
  await page.click("[data-wm-trail]");
  await expect(comic(page)).toBeVisible({ timeout: 45_000 });
  expect(await tunes(page)).toEqual([]);
  // On to the burst, a tap at a time.
  await expect(async () => {
    await page.locator(".sc-next").evaluate((b: HTMLElement) => b.click());
    await expect(comic(page)).toHaveAttribute("data-page", "burst", {
      timeout: 500,
    });
  }).toPass({ timeout: 30_000 });
  await expect.poll(() => tunes(page)).toEqual(PLAYING);
  await skip(page);
  await expect(comic(page)).toHaveCount(0);
  expect(await tunes(page)).toEqual(PLAYING);
  expect(errors).toEqual([]);
});
