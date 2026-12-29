/**
 * The story's painted world (docs/story-world-map.md): it shows whole, it
 * moves on the compositor alone and stands still when asked, and picking a
 * region doesn't start it over.
 */
import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { snap } from "./helpers";
import { openStoryMap } from "./story-trail-open";

/** The first `open` chapters out, each before the last of them won. */
function stateWith(open: number) {
  const won = STORY_CHAPTERS.filter((c) => c.order < open).flatMap((c) =>
    c.stages.map((stage) => stage.id),
  );
  return buildStoryState(
    {
      stages: won.map((id) => ({
        id,
        stars: 7,
        encore: false,
        bestSeconds: 90,
        clears: 1,
      })),
      claims: won.map((id) => `stage:${id}`),
    },
    STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: c.order <= open })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
}

/** Every picture of the painting that didn't load. */
const missing = (page: Page) =>
  page
    .locator(".ww-picture img")
    .evaluateAll((imgs) =>
      (imgs as HTMLImageElement[])
        .filter((img) => !(img.complete && img.naturalWidth))
        .map((img) => img.currentSrc || img.src),
    );
/** What runs in the painting: each animation's changed properties. */
const moving = (page: Page) =>
  page.locator(".ww-picture").evaluate((world) =>
    world.getAnimations({ subtree: true }).map((a) =>
      Object.keys(
        Object.assign({}, ...(a.effect as KeyframeEffect).getKeyframes()),
      )
        .filter(
          (k) =>
            !["offset", "easing", "composite", "computedOffset"].includes(k),
        )
        .sort()
        .join(),
    ),
  );

test("the world shows whole and moves on the compositor alone", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 852, height: 393 });
  await openStoryMap(page, "en", stateWith(7), { still: false });
  expect(await missing(page)).toEqual([]);
  // Seven lands awake: only the eighth is under its mist.
  await expect(page.locator(".ww-veil")).toHaveCount(2);
  const motion = await moving(page);
  expect(motion.length).toBeGreaterThan(10);
  for (const changed of new Set(motion))
    expect(["transform", "opacity,transform"]).toContain(changed);
  await snap(page, info, "world-moving");
});

test("picking a region keeps the painting and its motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openStoryMap(page, "en", stateWith(1), { still: false });
  const world = await page.locator(".ww-picture").elementHandle();
  await page.click('[data-wm-region="3"]');
  await expect(page.locator('[data-wm-region="3"]')).toHaveClass(/is-picked/);
  await expect(page.locator(".wm-card")).toHaveClass(/is-locked/);
  expect(
    await page.evaluate(
      (before) => before === document.querySelector(".ww-picture"),
      world,
    ),
  ).toBe(true);
  // The pressed pin keeps the keyboard's place.
  await expect(page.locator('[data-wm-region="3"]')).toBeFocused();
});

for (const [name, key, value] of [
  ["Reduce motion", "ea-reduce-motion", "on"],
  ["Low graphics", "ea-graphics", "low"],
] as const)
  test(`${name} holds the world still, and whole`, async ({ page }, info) => {
    await page.setViewportSize({ width: 852, height: 393 });
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [
      key,
      value,
    ] as const);
    await openStoryMap(page, "en", stateWith(7), { still: false });
    expect(await missing(page)).toEqual([]);
    expect(await moving(page)).toEqual([]);
    await expect(page.locator(".ww-cloud").first()).toBeAttached();
    await snap(page, info, `world-still-${key}`);
  });

test("the sea reaches every side of a very wide screen", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 2560, height: 1080 });
  await openStoryMap(page, "en", stateWith(1));
  const sea = (await page.locator(".ww-sea").boundingBox())!;
  expect(sea.x).toBeLessThanOrEqual(0);
  expect(sea.y).toBeLessThanOrEqual(0);
  expect(sea.x + sea.width).toBeGreaterThanOrEqual(2560);
  expect(sea.y + sea.height).toBeGreaterThanOrEqual(1080);
  await snap(page, info, "world-wide");
});
