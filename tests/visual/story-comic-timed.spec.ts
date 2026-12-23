import { expect, test, type Page } from "@playwright/test";
import type {
  Comic,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { openComic, type Size } from "./comic-reading";

// Things that come, move and go in a panel while its cast plays, and words
// said over earlier ones (docs/story-comics.md, "Things that come and go").
// A comic of its own, so no chapter's timing can hide a case.
const PHONE: Size = { width: 667, height: 375, phone: true };
const SPOT = { x: 70, bottom: 10, height: 30 };

const comicOf = (panel: Partial<ComicPanel>): Comic => ({
  id: "test.timed",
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
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              spot: { x: 25, bottom: 5, height: 30 },
            },
          ],
          ...panel,
        },
      ],
    },
  ],
});

/** Every timed thing in the panel, stopped `ms` into it. */
const timedAt = (page: Page, ms: number) =>
  page.locator(".story-comic .sc-panel.is-shown").evaluate((panel, ms) => {
    for (const a of panel.getAnimations({ subtree: true })) {
      a.pause();
      a.currentTime = ms;
    }
    return [...panel.querySelectorAll<HTMLElement>(".sc-timed")].map((e) => ({
      solid: Number(getComputedStyle(e).opacity),
      // How far off its place it is, in percent of the panel.
      off: Math.round(Number.parseFloat(getComputedStyle(e).translate) || 0),
      scale: getComputedStyle(e).scale,
    }));
  }, ms);

// A timed picture in front of the cast once left the panel without its live
// figures: they were hung before a node that wasn't the panel's own child.
test("a picture that comes in front of the cast leaves it live", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(
    browser,
    comicOf({
      props: [{ picture: "camp-dummy", spot: SPOT, front: true, at: 1000 }],
    }),
    "en",
    PHONE,
  );
  await expect(page.locator(".sc-panel.is-live")).toHaveCount(1);
  expect(
    await page
      .locator(".sc-panel.is-live")
      .evaluate((panel) =>
        Boolean(
          panel
            .querySelector(".sc-live")!
            .compareDocumentPosition(panel.querySelector(".sc-timed")!) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
    "the picture lies over the live cast",
  ).toBe(true);
  expect(errors).toEqual([]);
  await context.close();
});

const COMES_AND_GOES = comicOf({
  props: [
    { picture: "camp-dummy", spot: SPOT, at: 1000, until: 3000, over: 400 },
    {
      picture: "camp-dummy",
      spot: SPOT,
      slide: { from: { x: 40, y: 0 }, at: 1000, ms: 1000, asLeg: true },
    },
    {
      picture: "camp-dummy",
      spot: SPOT,
      grow: {
        from: { x: 0.2, y: 0.2 },
        about: { x: 70, y: 90 },
        at: 1000,
        ms: 1000,
      },
    },
  ],
});

test("a picture fades in and out, slides and grows on its times", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    COMES_AND_GOES,
    "en",
    PHONE,
  );
  let [fades, slides, grows] = await timedAt(page, 900);
  expect(fades.solid).toBe(0);
  expect(slides.off).toBe(40);
  expect(grows.scale).toBe("0.2");
  // Half its time, half its way: the pace of an actor's leg.
  [fades, slides] = await timedAt(page, 1500);
  expect(fades.solid).toBe(1);
  expect(slides.off).toBe(20);
  [fades, slides, grows] = await timedAt(page, 3200);
  expect(fades.solid).toBeGreaterThan(0.3);
  expect(fades.solid).toBeLessThan(0.7);
  expect(slides.off).toBe(0);
  expect(Number.parseFloat(grows.scale)).toBe(1);
  [fades] = await timedAt(page, 3500);
  expect(fades.solid).toBe(0);
  await context.close();
});

test("with Reduce motion it is where it ends up, and what went is gone", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    COMES_AND_GOES,
    "en",
    PHONE,
    { before: () => localStorage.setItem("ea-reduce-motion", "on") },
  );
  await expect(page.locator(".story-comic.is-moving")).toHaveCount(0);
  const [fades, slides, grows] = await timedAt(page, 0);
  expect(fades.solid).toBe(0);
  expect(slides).toMatchObject({ solid: 1, off: 0 });
  expect(grows.solid).toBe(1);
  expect(["none", "1"]).toContain(grows.scale);
  await context.close();
});

// The stills went only with motion on, so with Reduce motion a figure that
// turns stood there twice: its still, turned already, behind the live one.
test("with Reduce motion the live cast takes its stills' place", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    comicOf({
      actors: [
        {
          who: "wombolder",
          pose: "idle",
          facing: "right",
          turns: [{ at: 8000, facing: "left" }],
          spot: { x: 25, bottom: 5, height: 30 },
        },
      ],
    }),
    "en",
    PHONE,
    { before: () => localStorage.setItem("ea-reduce-motion", "on") },
  );
  await expect(page.locator(".sc-panel.is-live .sc-live")).toBeVisible();
  await expect(page.locator(".sc-panel.is-live .sc-actor")).toBeHidden();
  await context.close();
});

// Tidefin's third line after an answer lay over their first (chapter 2).
test("words said later cover nobody's earlier ones", async ({ browser }) => {
  const said = (who: "wombolder" | "pangrove", at: number, top: number) => ({
    who,
    line: "story.ch1.goodWhile.everyone" as const,
    left: who === "wombolder" ? 2 : 55,
    right: who === "wombolder" ? 45 : 2,
    top,
    at,
  });
  const { context, page } = await openComic(
    browser,
    comicOf({
      bubbles: [
        said("wombolder", 200, 10),
        said("pangrove", 1200, 10),
        said("wombolder", 2200, 16),
      ],
    }),
    "vi",
    PHONE,
  );
  await expect(page.locator(".story-comic .sc-words")).toHaveCount(3);
  // One's two bubbles join, rim over rim (bubbles/placement.ts); no later
  // words lie on earlier ones.
  const covered = await page.locator(".story-comic").evaluate((comic) => {
    const all = [...comic.querySelectorAll<HTMLElement>(".sc-bubble")];
    const words = all.map((b) => {
      const range = document.createRange();
      range.selectNodeContents(b.querySelector(".sc-words")!);
      return range.getBoundingClientRect();
    });
    return words.flatMap((w, i) =>
      words
        .slice(i + 1)
        .filter(
          (l) =>
            l.left < w.right &&
            l.right > w.left &&
            l.top < w.bottom &&
            l.bottom > w.top,
        )
        .map(() => i),
    );
  });
  expect(covered).toEqual([]);
  await context.close();
});

// Two Echoes sat in front of the boat they had taken (chapter 2).
test("a scene's piece can stand before who is in its layer", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    comicOf({
      backdrop: "shallows-stowaways",
      actors: [
        {
          who: "tidefin",
          pose: "idle",
          facing: "right",
          layer: "mid",
          noShadow: true,
          spot: { x: 64, bottom: 79, height: 13 },
        },
      ],
    }),
    "en",
    PHONE,
  );
  await expect(page.locator(".sc-layer.is-mid .sc-figures")).toHaveCount(1);
  expect(
    await page
      .locator(".sc-panel.is-shown .sc-layer.is-mid")
      .evaluate((layer) =>
        [...layer.children].map(
          (e) => (e as HTMLElement).dataset.picture ?? e.classList[0],
        ),
      ),
  ).toEqual(["shallows-dock", "sc-figures", "shallows-roof-boat"]);
  await context.close();
});

// A place's light grades its cast's colours with a filter; it once took the
// one that makes a silhouette black, so "you" stood there in full colour
// wherever the still shows: on Low graphics, and as a page turns.
test("a shadow on the wall is black in its still too, under moonlight", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    comicOf({
      backdrop: "gardens-workshop",
      actors: [
        {
          who: "you",
          pose: "idle",
          facing: "right",
          silhouette: true,
          spot: SPOT,
        },
      ],
    }),
    "en",
    PHONE,
    { before: () => localStorage.setItem("ea-graphics", "low") },
  );
  await expect(page.locator(".sc-panel.is-light-moon")).toHaveCount(1);
  await expect(page.locator(".sc-actor.is-silhouette")).toHaveCSS(
    "filter",
    "brightness(0)",
  );
  await context.close();
});
