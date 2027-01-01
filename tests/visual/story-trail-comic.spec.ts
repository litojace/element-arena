import { expect, test, type Page } from "@playwright/test";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";
import { comicsRead } from "./story-comics-read";

// A comic's marker on the story trail opens by itself the first time the
// trail leads to it, once the token stands there, then stays to be read
// again (story/world/world-map.ts, openReached). From the comics' own
// places, so every chapter's are covered by the same rule.

const C1 = STORY_CHAPTERS[0];
const MAIN = C1.stages.filter((s) => s.trail === "main").map((s) => s.id);
const KEEPER = MAIN.at(-1)!;
/** Chapter 1 with its first `n` main stages won; the first `out` chapters are out. */
const won = (n: number, out: number) =>
  buildStoryState(
    {
      stages: MAIN.slice(0, n).map((id) => ({
        id,
        stars: 1,
        bestSeconds: 90,
        clears: 1,
        encore: false,
      })),
      claims: MAIN.slice(0, n).map((id) => `stage:${id}`),
    },
    STORY_CHAPTERS.map((c, i) => ({ chapter: c.id, released: i < out })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
/** The comics right after the Keeper: more than one, played in turn. */
const LAST = COMICS.filter(
  (c) => "after" in c.place && c.place.after === KEEPER,
).map((c) => c.id);

async function openTrail(
  page: Page,
  stages: number,
  unread: string[],
  { out = 1 } = {},
) {
  await skipTour(page);
  await comicsRead(page, unread);
  await page.addInitScript(
    (state) => ((window as any).__story = state),
    won(stages, out),
  );
  await openHub(page);
  await openMap(page);
}
async function openMap(page: Page) {
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  // The world draws once the story's state has answered (world-map.ts):
  // a region tapped before that is no tap, and the map's own chapter opens.
  // (The map's screens are downloaded on the first tap: load-screens.ts.)
  await expect(page.locator('[data-wm-region="1"]')).toBeVisible();
  await openChapter1(page);
}
/** From the world to chapter 1's trail (tapping the region already picked opens it). */
async function openChapter1(page: Page) {
  // The world draws once the story's state has answered (world-map.ts), and
  // behind the clouds on the way back from a trail (world-flight.ts): a
  // region tapped before that is no tap, and the map's own chapter opens.
  await expect(page.locator('[data-wm-region="1"]')).toBeVisible();
  await page
    .locator('[data-wm-region="1"]:not(.is-picked)')
    .evaluateAll((e) => (e as HTMLElement[]).forEach((r) => r.click()));
  await page.click("[data-wm-trail]");
}
const arrived = (page: Page) =>
  expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
    timeout: 20_000,
  });
const comic = (page: Page, id = "") =>
  page.locator(id ? `.story-comic[data-comic="${id}"]` : ".story-comic");
const kicker = (page: Page) => page.locator(".story-comic .sc-kicker");
const markedRead = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(
        localStorage.getItem("ea-story-comics-read") ?? "[]",
      ) as string[],
  );

test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});

test("a comic opens by itself when the trail first leads to it, each in turn", async ({
  page,
}, info) => {
  expect(LAST.length).toBeGreaterThan(1);
  await openTrail(page, MAIN.length, LAST);
  for (const id of LAST) {
    await expect(comic(page, id)).toBeVisible({ timeout: 20_000 });
    // Skip needs a hold; Escape leaves at once.
    await page.keyboard.press("Escape");
    await expect(comic(page, id)).toHaveCount(0);
    expect(await markedRead(page)).toContain(id);
  }
  // All read, and chapter 2 isn't out: the world shows it, nothing more opens.
  await expect(page.locator('[data-wm-region="2"].is-picked')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(comic(page)).toHaveCount(0);

  // The marker stays, to read it again.
  await openChapter1(page);
  await arrived(page);
  await page.focus(`[data-wm-stop="${LAST[0]}"]`);
  await page.keyboard.press("Enter");
  await expect(page.locator(`[data-wm-read="${LAST[0]}"]`)).toBeVisible();
  await settle(page);
  await snap(page, info, "story-trail-comic-read-667x375");
  await page.click(`[data-wm-read="${LAST[0]}"]`);
  await expect(comic(page, LAST[0])).toBeVisible({ timeout: 20_000 });
});

test("a chapter's last comic leads on to the next chapter's trail, the first time", async ({
  page,
}, info) => {
  const last = LAST.at(-1)!;
  const opening = COMICS.find(
    (c) => "before" in c.place && c.place.before === "c2-t1",
  )!.id;
  await openTrail(page, MAIN.length, [last, opening], { out: 2 });
  await expect(comic(page, last)).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Escape");
  await expect(page.locator('.wt-view[data-trail-chapter="c2"]')).toBeVisible();
  await arrived(page);
  await expect(page.locator('[data-wm-stop="c2-t1"]')).toBeInViewport();
  await snap(page, info, "story-trail-next-chapter-667x375");
  // The usual arrival: the new chapter's first comic opens by itself.
  await expect(comic(page, opening)).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-wm-play="c2-t1"]')).toBeVisible();

  // Read again, the last comic closes on its own trail.
  await page.click("[data-wm-back]");
  await openChapter1(page);
  await arrived(page);
  await page.focus(`[data-wm-stop="${last}"]`);
  await page.keyboard.press("Enter");
  await page.click(`[data-wm-read="${last}"]`);
  await expect(comic(page, last)).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Escape");
  await expect(comic(page, last)).toHaveCount(0);
  await expect(page.locator('.wt-view[data-trail-chapter="c1"]')).toBeVisible();
});

test("a stop the player picked first is not covered by the comic", async ({
  page,
}) => {
  await openTrail(page, MAIN.length, LAST);
  // Picked while the trail is still arriving, the clouds just parting.
  await expect(page.locator(`[data-wm-stop="${KEEPER}"]`)).toBeVisible();
  await page.focus(`[data-wm-stop="${KEEPER}"]`);
  await page.keyboard.press("Enter");
  await expect(page.locator(`[data-wm-play="${KEEPER}"]`)).toBeVisible();
  await arrived(page);
  await page.waitForTimeout(1500);
  await expect(comic(page)).toHaveCount(0);
  // Continue still goes to it.
  await page.click("[data-wm-back]");
  await page.click("[data-wm-go]");
  await expect(comic(page, LAST[0])).toBeVisible({ timeout: 20_000 });
});

const stopOf = (id: string) => `[data-wm-stop="${id}"]`;
/** Tap `selector` in the moment between the comic being asked for and it
 *  showing. */
const tapWhileItComes = (page: Page, selector: string) =>
  page.evaluate(
    (tapped) =>
      new Promise<void>((done, fail) => {
        const look = () => {
          if (document.querySelector(".story-comic"))
            return fail(new Error("the comic showed before the tap"));
          if (!document.querySelector(".wm-wait")) return void setTimeout(look);
          document.querySelector<HTMLElement>(tapped)!.click();
          done();
        };
        look();
      }),
    selector,
  );

// The map looked for a pick only before it asked for the comic: one made
// while it was on its way was covered by it (28 Dec 2026).
test("a stop picked while the comic is on its way calls it off", async ({
  page,
}) => {
  await openTrail(page, MAIN.length, LAST);
  await tapWhileItComes(page, stopOf(KEEPER));
  await expect(page.locator(".wm-wait")).toHaveCount(0);
  await expect(page.locator(`[data-wm-play="${KEEPER}"]`)).toBeVisible();
  await page.waitForTimeout(3000);
  await expect(comic(page)).toHaveCount(0);
  expect(await markedRead(page)).not.toContain(LAST[0]);
  // Continue still goes to it.
  await page.click("[data-wm-back]");
  await page.click("[data-wm-go]");
  await expect(comic(page, LAST[0])).toBeVisible({ timeout: 20_000 });
});

for (const [what, selector] of [
  ["the Notebook", '[data-wm-tab="notebook"]'],
  ["a chest", "[data-wm-chest]"],
] as const)
  test(`${what} opened while the comic is on its way calls it off`, async ({
    page,
  }) => {
    await openTrail(page, MAIN.length, LAST);
    await tapWhileItComes(page, selector);
    await expect(page.locator(".wm-wait")).toHaveCount(0);
    await page.waitForTimeout(3000);
    await expect(comic(page)).toHaveCount(0);
    expect(await markedRead(page)).not.toContain(LAST[0]);
  });

test("the comic's own stop picked while it is on its way still opens it", async ({
  page,
}) => {
  await openTrail(page, MAIN.length, LAST);
  await tapWhileItComes(page, stopOf(LAST[0]!));
  await expect(comic(page, LAST[0])).toBeVisible({ timeout: 20_000 });
});

/** Side stages with a comic of their own before them, and the main stage they follow. */
const SIDE = C1.stages.flatMap((stage) => {
  const told = COMICS.find(
    (c) => "before" in c.place && c.place.before === stage.id,
  );
  return stage.trail === "side" && stage.follows && told
    ? [{ stage: stage.id, follows: stage.follows, told: told.id }]
    : [];
});

// The token hops past a side stage to the next main one, and the view went
// with it: the card spoke of a stop out of sight (24 Dec 2026).
test("the view ends on the side stage its card shows, not with the token", async ({
  page,
}, info) => {
  const { stage, follows, told } = SIDE[0]!;
  const before = COMICS.filter(
    (c) => "after" in c.place && c.place.after === follows,
  ).map((c) => c.id);
  await openTrail(page, MAIN.indexOf(follows) + 1, [...before, told]);
  /** The card's stop is `id`, and it stands in the open part of the view. */
  const shows = async (id: string) => {
    await arrived(page);
    await expect(page.locator(".wt-view .wm-stop.is-picked")).toHaveAttribute(
      "data-wm-stop",
      id,
    );
    await settle(page);
    const at = await page.evaluate((id) => {
      const box = (q: string) =>
        document.querySelector(q)!.getBoundingClientRect();
      const stop = box(`.wt-view [data-wm-stop="${id}"]`);
      return { left: stop.left, right: stop.right, card: box(".wm-card").left };
    }, id);
    expect(at.left, `${id} cut on the left`).toBeGreaterThanOrEqual(0);
    expect(at.right, `${id} under the card`).toBeLessThanOrEqual(at.card);
    await snap(page, info, `story-trail-side-${id}-667x375`);
  };
  for (const id of before) {
    await expect(comic(page, id)).toBeVisible({ timeout: 20_000 });
    await page.keyboard.press("Escape");
    await expect(comic(page, id)).toHaveCount(0);
  }
  await shows(told);
  // The comic on the way read too: on to the side stage itself.
  await page.click(`[data-wm-read="${told}"]`);
  await expect(comic(page, told)).toBeVisible({ timeout: 20_000 });
  await expect(kicker(page)).toHaveText("Chapter 1");
  await page.keyboard.press("Escape");
  await expect(comic(page, told)).toHaveCount(0);
  await shows(stage);
});

// Continue leads to the side stages last: their comics told of trouble the
// chapter's end had just put right, as if it were now.
test("a side stage's comic says it goes back once the chapter is over", async ({
  page,
}, info) => {
  const { told } = SIDE[0]!;
  await openTrail(page, MAIN.length, [told]);
  await expect(comic(page, told)).toBeVisible({ timeout: 20_000 });
  await expect(kicker(page)).toHaveText("Earlier in Chapter 1");
  await settle(page);
  await snap(page, info, "story-trail-comic-earlier-667x375");
});
