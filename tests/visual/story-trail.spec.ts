import { expect, test, type Page } from "@playwright/test";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  nextStop,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { trailNow } from "../../apps/client/src/story/world/trail/trail-seen";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";

// A chapter's wide trail on the story map (apps/client/src/story/world/
// trail/; owner, 21 Dec): a landscape a few screens wide, panned by drag,
// wheel or keys, opening on the next stop; a drag is never a tap; after a
// win the stars fill in, the road draws on and the token hops to the new
// stop. The harness is a development build, so story screens show.

type Size = { name: string; width: number; height: number; phone: boolean };
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];

const progress = (t3Stars: number) =>
  buildStoryState(
    {
      stages: [
        { id: "c1-t1", stars: 7, bestSeconds: 61, clears: 2, encore: false },
        { id: "c1-t2", stars: 3, bestSeconds: 95, clears: 1, encore: false },
        ...(t3Stars
          ? [
              {
                id: "c1-t3",
                stars: t3Stars,
                bestSeconds: 140,
                clears: 1,
                encore: false,
              },
            ]
          : []),
      ],
      claims: ["stage:c1-t1", "stage:c1-t2", "stage:c1-t3"],
    },
    [{ chapter: "c1", released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
/** Now: T1–T3 won (T3 with two stars), T4 next. */
const NOW = progress(3);
/** What the player saw before winning T3: T3 open, not yet won. */
const BEFORE = (() => {
  const c1 = STORY_CHAPTERS[0];
  const state = progress(0).chapters[0];
  const stops = trailStops(c1, state);
  return trailNow(stops, nextStop(stops));
})();

async function openTrail(
  page: Page,
  o: { seen?: unknown; still?: boolean } = {},
) {
  await skipTour(page);
  await page.addInitScript(
    ({ state, seen, still }) => {
      (window as any).__story = state;
      if (seen)
        localStorage.setItem("ea-story-trail-seen:c1", JSON.stringify(seen));
      if (still) localStorage.setItem("ea-reduce-motion", "on");
    },
    { state: NOW, seen: o.seen ?? null, still: !!o.still },
  );
  await openHub(page);
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  await expect(page.locator(".wm-screen .wm-region").first()).toBeVisible();
  await page.click("[data-wm-trail]");
  await expect(page.locator(".wt-view")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** The world layer's x offset, from its transform. */
const offset = (page: Page) =>
  page
    .locator(".wt-world")
    .evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);

for (const size of SIZES)
  test.describe(`the story trail at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });

    test("wide, opens on the next stop, pans by drag, a drag is no tap", async ({
      page,
    }, info) => {
      await openTrail(page);
      await settle(page);
      const view = await page.locator(".wt-view").boundingBox();
      const world = await page.locator(".wt-world").boundingBox();
      // Two to three screens of trail and more.
      expect(world!.width / view!.width).toBeGreaterThan(1.8);
      // The next stop (T4) is picked and sits in the middle of the view.
      const next = page.locator(".wm-stop.is-picked");
      await expect(next).toHaveAttribute("data-wm-stop", "c1-t4");
      // The middle of what shows: left of the card floating over the trail.
      const card = await page.locator(".wm-card").boundingBox();
      const seen = card!.x - 12 - view!.x;
      const dot = await next.locator(".wm-dot").boundingBox();
      const mid = dot!.x + dot!.width / 2 - view!.x;
      expect(Math.abs(mid - seen / 2)).toBeLessThan(seen * 0.12);
      await snap(page, info, `story-trail-start-${size.name}`);

      // Drag left by 40% of the view: the world follows.
      const before = await offset(page);
      const y = view!.y + view!.height * 0.9;
      await page.mouse.move(view!.x + view!.width * 0.55, y);
      await page.mouse.down();
      for (let i = 1; i <= 8; i++)
        await page.mouse.move(view!.x + view!.width * (0.55 - 0.025 * i), y);
      await page.mouse.up();
      await page.waitForTimeout(900);
      expect(await offset(page)).toBeLessThan(before - view!.width * 0.15);
      await snap(page, info, `story-trail-mid-${size.name}`);

      // A drag that starts and ends on a stop doesn't pick it.
      const t1 = page.locator('[data-wm-stop="c1-t1"] .wm-dot');
      await page.locator(".wt-view").focus();
      await page.keyboard.press("Home");
      await page.waitForTimeout(700);
      const b = await t1.boundingBox();
      await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2);
      await page.mouse.down();
      await page.mouse.move(b!.x + b!.width / 2 + 30, b!.y + b!.height / 2, {
        steps: 4,
      });
      await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2, {
        steps: 4,
      });
      await page.mouse.up();
      await expect(page.locator(".wm-stop.is-picked")).toHaveAttribute(
        "data-wm-stop",
        "c1-t4",
      );
      // A tap does.
      await t1.click();
      await expect(page.locator(".wm-stop.is-picked")).toHaveAttribute(
        "data-wm-stop",
        "c1-t1",
      );

      // The end of the trail, by key.
      await page.locator(".wt-view").focus();
      await page.keyboard.press("End");
      await page.waitForTimeout(700);
      await snap(page, info, `story-trail-end-${size.name}`);
    });

    test("after a win: stars fill, the road draws on, the token hops", async ({
      page,
    }, info) => {
      await openTrail(page, { seen: BEFORE });
      const trail = page.locator(".wt-view");
      // At first: T4 not yet there, the token on T3.
      await expect(page.locator('[data-wm-stop="c1-t4"]')).toHaveCSS(
        "opacity",
        "0",
      );
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15000,
      });
      await expect(page.locator('[data-wm-stop="c1-t4"]')).toHaveCSS(
        "opacity",
        "1",
      );
      await expect(
        page.locator('[data-wm-stop="c1-t3"] .wm-star.is-lit'),
      ).toHaveCount(2);
      await snap(page, info, `story-trail-arrived-${size.name}`);
      expect(await trail.count()).toBe(1);
    });
  });
