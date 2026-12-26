import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  nextStop,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { trailNow } from "../../apps/client/src/story/world/trail/trail-seen";
import { TRAIL_TURNS } from "../../apps/client/src/story/world/trail/trail-turns";
import { settle, snap } from "./helpers";
import { ALL_READ, comicsRead } from "./story-comics-read";
import { openTrail, pickStop } from "./story-trail-open";

// Some places turn when their Keeper is won (trail-turns.ts): the sea comes
// back over chapter 2's Flats. The first time the player comes back after that the new picture fades in over the old one, once
// (trail-turning.ts). "Dark" here is before, "lit" after.

const chapterOf = (id: string) => STORY_CHAPTERS.find((c) => c.id === id)!;

/** The catalog; a chapter whose one before isn't in it yet waits for none. */
const CATALOG = STORY_CHAPTERS.map((c) =>
  STORY_CHAPTERS.some(({ id }) => id === c.after) ? c : { ...c, after: null },
);

/** Every stage up to a chapter won, the one that turns it with `stars`. */
const progress = (chapter: string, stars: number) => {
  const keeper = TRAIL_TURNS[chapter];
  const upTo = STORY_CHAPTERS.filter(
    (c) => c.order <= chapterOf(chapter).order,
  );
  return buildStoryState(
    {
      stages: upTo
        .flatMap((c) => c.stages)
        .filter((s) => s.id !== keeper || stars)
        .map((s) => ({
          id: s.id,
          stars: s.id === keeper ? stars : 3,
          bestSeconds: 90,
          clears: 1,
          encore: false,
        })),
      claims: [],
    },
    upTo.map((c) => ({ chapter: c.id, released: true })),
    STORY_CONTENT,
    CATALOG,
  );
};
/** The place whose first look after the win is watched. */
const TURNING = chapterOf("c2");
const BEFORE = progress(TURNING.id, 0);
const WON = progress(TURNING.id, 3);

/** The places that turn: what their dark is, and stops that show it. */
const PLACES = [
  { chapter: "c2", what: "tide", stops: ["ch2.opening", "c2-t4", "c2-t8"] },
];

const seenBefore = (() => {
  const state = BEFORE.chapters.find((c) => c.id === TURNING.id)!;
  const stops = trailStops(TURNING, state, ALL_READ);
  return trailNow(stops, nextStop(stops));
})();

const grounds = (page: Page) =>
  page
    .locator(".wt-ground-pic")
    .evaluateAll((all) =>
      all.map((e) =>
        (e as HTMLImageElement).src.includes("-before") ? "dark" : "lit",
      ),
    );

/** Which of the trail's two grounds were downloaded. */
function watchGrounds(page: Page, chapter = TURNING.id) {
  const asked = new Set<string>();
  page.on("request", (r) => {
    // Not Vite's module that names the address.
    if (r.resourceType() !== "image") return;
    const name = new RegExp(
      `trail-${chapter}-ground(-before)?[^/]*\\.webp`,
    ).exec(r.url());
    if (name) asked.add(name[1] ? "dark" : "lit");
  });
  return () => [...asked].sort();
}

/** The trail as last seen before the win: what it plays is news. */
async function lastSeenBeforeTheWin(page: Page) {
  await page.addInitScript(
    ({ key, seen }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(seen));
    },
    { key: `ea-story-trail-seen:${TURNING.id}`, seen: seenBefore },
  );
}

for (const { chapter, what, stops } of PLACES)
  for (const size of [
    { name: "667x375", width: 667, height: 375, phone: true },
    { name: "1440x900", width: 1440, height: 900, phone: false },
  ])
    test.describe(`chapter ${chapter}'s ${what} at ${size.name}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });

      for (const [look, stars] of [
        ["dark", 0],
        ["lit", 3],
      ] as const)
        test(`is ${look} with ${stars} stars on its Keeper`, async ({
          page,
        }, info) => {
          await comicsRead(page);
          const asked = watchGrounds(page, chapter);
          await openTrail(page, "en", progress(chapter, stars), {
            region: chapterOf(chapter).order,
          });
          expect(await grounds(page)).toEqual([look]);
          expect(asked()).toEqual([look]);
          for (const stop of stops) {
            await pickStop(page, stop);
            await settle(page);
            await snap(page, info, `story-trail-${look}-${stop}-${size.name}`);
          }
        });
    });

test.describe("the first look after Tidelotl is won", () => {
  test.use({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });

  test("the sea fades in over the dry Flats, once", async ({ page }) => {
    await comicsRead(page);
    await lastSeenBeforeTheWin(page);
    // How much of the picture from before shows, frame by frame, from the page itself.
    await page.addInitScript(() => {
      const shown: number[] = ((window as any).__dark = []);
      const look = () => {
        const dark = document.querySelector('.wt-ground-pic[src*="-before"]');
        if (dark) shown.push(Number(getComputedStyle(dark).opacity));
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await openTrail(page, "en", WON, { region: TURNING.order, still: false });
    expect(await grounds(page)).toEqual(["lit"]);
    const shown = await page.evaluate(() => (window as any).__dark as number[]);
    expect(shown[0]).toBe(1);
    const fading = shown.filter((o) => o > 0.02 && o < 0.98);
    expect(fading.length, `opacities ${shown.join(" ")}`).toBeGreaterThan(2);
    expect(fading).toEqual([...fading].sort((a, b) => b - a));

    // The next look is simply lit.
    await page.evaluate(() => ((window as any).__dark.length = 0));
    await page.reload();
    await openTrail(page, "en", WON, { region: TURNING.order, still: false });
    expect(await grounds(page)).toEqual(["lit"]);
    expect(await page.evaluate(() => (window as any).__dark.length)).toBe(0);
  });

  test("with Reduce motion it is simply lit", async ({ page }) => {
    await comicsRead(page);
    await lastSeenBeforeTheWin(page);
    const asked = watchGrounds(page);
    await openTrail(page, "en", WON, { region: TURNING.order });
    expect(await grounds(page)).toEqual(["lit"]);
    expect(asked()).toEqual(["lit"]);
  });
});
