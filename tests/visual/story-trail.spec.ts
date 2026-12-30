import { expect, test, type Page } from "@playwright/test";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  nextStop,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { trailNow } from "../../apps/client/src/story/world/trail/trail-seen";
import { expectNoFontFallback } from "./font-fallback";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";
import { ALL_READ, comicsRead } from "./story-comics-read";
import { expectMarksWhole } from "./marks-cut";
import { decodePng } from "./png";
import { goToTrail, openWorld } from "./story-trails-open";
import { LANDMARK_TOP } from "../../scripts/trail-blender/layout";
import { SHOWN_H } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { ISLAND, setInsets, type Insets } from "./ui-measure";

// A chapter's wide trail on the story map (apps/client/src/story/world/
// trail/; owner, 21 Dec): a landscape a few screens wide, panned by drag,
// wheel or keys, opening on the next stop; a drag is never a tap; after a
// win the stars fill in, the road draws on and the token hops to the new
// stop. The harness is a development build, so story screens show.

type Size = {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    inset: ISLAND,
  },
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
  const stops = trailStops(c1, state, ALL_READ);
  return trailNow(stops, nextStop(stops));
})();

async function openTrail(
  page: Page,
  o: { seen?: unknown; still?: boolean; lang?: string; inset?: Insets } = {},
) {
  await skipTour(page);
  await comicsRead(page);
  await page.addInitScript(
    ({ state, seen, still, lang }) => {
      (window as any).__story = state;
      if (lang) localStorage.setItem("ea-locale", lang);
      if (seen)
        localStorage.setItem("ea-story-trail-seen:c1", JSON.stringify(seen));
      if (still) localStorage.setItem("ea-reduce-motion", "on");
    },
    { state: NOW, seen: o.seen ?? null, still: !!o.still, lang: o.lang ?? "" },
  );
  await openHub(page);
  if (o.inset) await setInsets(page, o.inset);
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  await expect(page.locator(".wm-screen .wm-region").first()).toBeVisible();
  await page.click("[data-wm-trail]");
  await expect(page.locator(".wt-view")).toBeVisible();
  // With news to play, the caller watches it; otherwise wait for the view.
  if (!o.seen || o.still)
    await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
      timeout: 15000,
    });
  await page.evaluate(() => document.fonts.ready);
}

/** The world layer's x offset, from its transform. */
const offset = (page: Page) =>
  page
    .locator(".wt-world")
    .evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);

/**
 * Wait until the trail has stopped: the same offset at three readings, two
 * frames apart or more. A glide or a drag's coast moves only when a frame is
 * drawn, and a slow CI renderer can draw none for longer than any fixed wait
 * (22 Dec: measured 4,182 px short of the end, 700 ms after the End key).
 */
async function trailStopped(page: Page) {
  let last = NaN;
  let same = 0;
  await expect
    .poll(
      async () => {
        await page.evaluate(
          () =>
            new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            ),
        );
        const now = await offset(page);
        same = now === last ? same + 1 : 0;
        last = now;
        return same;
      },
      { message: "the trail stops moving", timeout: 20_000 },
    )
    .toBeGreaterThanOrEqual(2);
}

/**
 * Stops (disc and stars) and the token showing over the card: none may.
 * One reaching under it fades out (.is-under) until the trail pans it
 * clear.
 */
async function underCard(page: Page) {
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    const card = document.querySelector(".wm-card")?.getBoundingClientRect();
    if (!card) return [];
    return [...document.querySelectorAll(".wt-view .wm-stop, .wt-token")]
      .filter((e) => Number(getComputedStyle(e).opacity) > 0.05)
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.right > card.left &&
          r.left < card.right &&
          r.bottom > card.top &&
          r.top < card.bottom
        );
      })
      .map((e) => e.getAttribute("data-wm-stop") ?? "token");
  });
}

/** How far a picked chest reaches past the ink inside its cream ring
 *  (story-trail.css, .is-picked: 3 px of ink), in px. Read off its ink
 *  outline, the first shape drawn, which goes round all of it. */
function pastRing(button: Element) {
  const INK = 3;
  const b = button.getBoundingClientRect();
  const from = (p: DOMPoint) =>
    Math.hypot(p.x - (b.left + b.width / 2), p.y - (b.top + b.height / 2));
  const reach = Array.from(
    button.querySelectorAll<SVGPathElement>(
      ".chest-body > g > g:first-child path",
    ),
  ).flatMap((shape) => {
    const at = shape.getScreenCTM()!;
    const pen = (parseFloat(getComputedStyle(shape).strokeWidth) / 2) * at.a;
    const length = shape.getTotalLength();
    return Array.from(
      { length: 41 },
      (_, i) =>
        from(shape.getPointAtLength((length * i) / 40).matrixTransform(at)) +
        pen,
    );
  });
  if (!reach.length) throw new Error("no chest drawn in the button");
  return Math.max(...reach) - (b.width / 2 + INK);
}

// The page's own pictures are what the trail draws, not the copies the game
// loads ahead (trail-pictures.ts), which the browser can drop again: shown
// before they were decoded, the road stood 0.1 to 0.4 s without its land.
for (const answer of ["decodes", "refuses"] as const)
  test(`the trail waits for its own pictures, and shows once the browser ${answer} them`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const decode = HTMLImageElement.prototype.decode;
      const held: PromiseWithResolvers<void>[] = [];
      (window as any).__held = held;
      HTMLImageElement.prototype.decode = function () {
        if (!this.closest(".wt-view")) return decode.call(this);
        const wait = Promise.withResolvers<void>();
        held.push(wait);
        return wait.promise;
      };
    });
    await openTrail(page, { seen: BEFORE });
    const trail = page.locator(".wt-view");
    const pictures = await trail.locator(".wt-layer > img, .wt-piece").count();
    expect(pictures).toBeGreaterThan(0);
    await expect
      .poll(() => page.evaluate(() => (window as any).__held.length), {
        message: "every picture on the page is asked for",
      })
      .toBe(pictures);
    await expect(trail).toHaveClass(/is-loading/);
    await page.evaluate((refused) => {
      for (const wait of (window as any).__held as PromiseWithResolvers<void>[])
        if (refused) wait.reject(new DOMException("refused", "EncodingError"));
        else wait.resolve();
    }, answer === "refuses");
    await expect(trail).not.toHaveClass(/is-loading/);
  });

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
      await openTrail(page, { inset: size.inset });
      await settle(page);
      const view = await page.locator(".wt-view").boundingBox();
      const world = await page.locator(".wt-world").boundingBox();
      // Two to three screens of trail and more.
      expect(world!.width / view!.width).toBeGreaterThan(1.8);
      // The next stop (T4) is picked and sits in the
      // middle of the view.
      const next = page.locator(".wm-stop.is-picked");
      await expect(next).toHaveAttribute("data-wm-stop", "c1-t4");
      // The middle of what shows: left of the card floating over the trail.
      const card = await page.locator(".wm-card").boundingBox();
      const seen = card!.x - 12 - view!.x;
      const dot = await next.locator(".wm-dot").boundingBox();
      const mid = dot!.x + dot!.width / 2 - view!.x;
      expect(Math.abs(mid - seen / 2)).toBeLessThan(seen * 0.12);
      expect(await underCard(page), "showing over the card").toEqual([]);
      await snap(page, info, `story-trail-start-${size.name}`);

      // Drag left a little: the world follows.
      const before = await offset(page);
      const y = view!.y + view!.height * 0.9;
      await page.mouse.move(view!.x + view!.width * 0.55, y);
      await page.mouse.down();
      for (let i = 1; i <= 8; i++)
        await page.mouse.move(view!.x + view!.width * (0.55 - 0.016 * i), y);
      // Held still before letting go: no fling, the view stays mid-trail.
      await page.waitForTimeout(200);
      await page.mouse.up();
      await trailStopped(page);
      expect(await offset(page)).toBeLessThan(before - view!.width * 0.1);
      expect(await underCard(page), "showing over the card").toEqual([]);
      await snap(page, info, `story-trail-mid-${size.name}`);

      // A drag that starts and ends on a stop doesn't pick it: the first
      // stop, in view at the trail's start on every screen.
      const first = page.locator(".wt-view .wm-stop").first();
      const firstId = await first.getAttribute("data-wm-stop");
      const t1 = first.locator(".wm-dot");
      await page.locator(".wt-view").focus();
      await page.keyboard.press("Home");
      await trailStopped(page);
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
      // A tap does (back at the start: the drag may have flung the view).
      await page.locator(".wt-view").focus();
      await page.keyboard.press("Home");
      await trailStopped(page);
      await t1.click();
      await expect(page.locator(".wm-stop.is-picked")).toHaveAttribute(
        "data-wm-stop",
        firstId!,
      );

      // The end of the trail, by key.
      await page.locator(".wt-view").focus();
      await page.keyboard.press("End");
      await trailStopped(page);
      // The end is the Keeper and the last comics after it, whole, not the
      // empty land past them.
      const keeper = (await page
        .locator(".wt-view .wm-stop.is-keeper .wm-dot")
        .boundingBox())!;
      const lastStop = page.locator(".wt-view .wm-stop").last();
      await expect(lastStop, "the last stop hides").toHaveCSS("opacity", "1");
      const last = (await lastStop.locator(".wm-dot").boundingBox())!;
      const shows = (await page.locator(".wm-card").boundingBox())!.x - 12;
      expect(keeper.x, "Keeper cut at the left").toBeGreaterThan(view!.x);
      const land = view!.x + shows - (last.x + last.width);
      expect(land, "last comic cut at the right").toBeGreaterThan(0);
      expect(land, "empty land past the last comic").toBeLessThan(shows * 0.45);
      expect(await underCard(page), "showing over the card").toEqual([]);
      await snap(page, info, `story-trail-end-${size.name}`);
    });

    // Owner, 21 Dec: "bỏ luôn phần đồng cỏ ở phía dưới": the land in front
    // ends just below the stops' stars, the painting fills the view, and
    // nothing of a stop, its stars or the token is cut at the bottom.
    test("fills the view, the lowest stars just above its foot", async ({
      page,
    }) => {
      await openTrail(page, { inset: size.inset });
      await settle(page);
      const view = (await page.locator(".wt-view").boundingBox())!;
      const ground = (await page.locator(".wt-ground-pic").boundingBox())!;
      expect(ground.y + ground.height).toBeGreaterThanOrEqual(
        view.y + view.height - 1,
      );
      const boxes = await page
        .locator(".wt-view .wm-stop, .wt-token")
        .evaluateAll((els) =>
          els.map((e) => {
            const r = e.getBoundingClientRect();
            return {
              id: e.getAttribute("data-wm-stop") ?? "token",
              top: r.top,
              bottom: r.bottom,
            };
          }),
        );
      const lowest = Math.max(...boxes.map((b) => b.bottom));
      for (const b of boxes) {
        expect(b.bottom, `${b.id} cut at the bottom`).toBeLessThanOrEqual(
          view.y + view.height - 2,
        );
        expect(b.top, `${b.id} cut at the top`).toBeGreaterThanOrEqual(view.y);
      }
      // No plain under the lowest stars: they sit just above the foot.
      expect(view.y + view.height - lowest).toBeGreaterThan(18);
      expect(view.y + view.height - lowest).toBeLessThan(
        Math.max(40, view.height * 0.05),
      );
    });

    // Whole marks: the ring round a stop, picked or not, stays off the tips
    // of the stars under it.
    test("a stop's ring clears its stars", async ({ page }) => {
      await openTrail(page, { inset: size.inset });
      const clear = (id: string) =>
        page.locator(`.wt-view [data-wm-stop="${id}"]`).evaluate((stop) => {
          const dot = stop.querySelector(".wm-dot")!;
          // Each solid ring is a shadow with no offset or blur: its spread.
          const rings = [
            ...getComputedStyle(dot).boxShadow.matchAll(
              /(?<![\d.])0px 0px 0px ([\d.]+)px/g,
            ),
          ].map((m) => Number(m[1]));
          const star = stop.querySelector(".wm-pips .wm-star")!;
          return {
            ring: Math.max(...rings),
            room:
              star.getBoundingClientRect().top -
              dot.getBoundingClientRect().bottom -
              Math.max(...rings),
          };
        });
      for (const { id } of STORY_CHAPTERS[0].stages) {
        const stop = page.locator(`.wt-view [data-wm-stop="${id}"]`);
        await stop.evaluate((e: HTMLElement) => e.click());
        await expect(stop).toHaveClass(/is-picked/);
        await settle(page);
        const picked = await clear(id);
        expect(picked.ring, `${id}: the picked ring`).toBeGreaterThan(5);
        expect(picked.room, `${id} picked`).toBeGreaterThanOrEqual(1.5);
      }
      const other = STORY_CHAPTERS[0].stages[0]!.id;
      expect((await clear(other)).room).toBeGreaterThanOrEqual(1.5);
    });

    // A stage's rule stands in words over its goals (story-rules.ts), the
    // longest languages included, and the card still shows all it holds.
    for (const lang of ["en", "es", "vi"])
      test(`a stage's card says its rule (${lang})`, async ({ page }, info) => {
        await openTrail(page, { inset: size.inset, lang });
        const card = page.locator(".wm-card");
        const ruled = STORY_CHAPTERS[0].stages.filter((x) => x.rules?.length);
        expect(ruled.length).toBeGreaterThan(0);
        for (const { id } of ruled) {
          await page
            .locator(`.wt-view [data-wm-stop="${id}"]`)
            .evaluate((stop: HTMLElement) => stop.click());
          await expect(card.locator(".wm-line")).toHaveCount(1);
          await settle(page);
          expect(
            await card.evaluate((e) => e.scrollHeight - e.clientHeight),
            `${id}: hidden under the card's foot`,
          ).toBeLessThanOrEqual(1);
          // Its foot stands on the screen, not under its edge.
          const { y, height } = (await card.boundingBox())!;
          expect(
            y + height,
            `${id}: past the screen's foot`,
          ).toBeLessThanOrEqual(size.height - (size.inset?.bottom ?? 0));
          await expectNoFontFallback(page, `${id} card`);
          await expectMarksWhole(page, `${id} card`);
          await snap(page, info, `story-rule-${id}-${lang}-${size.name}`);
        }
        // More words than fit: they scroll, PLAY stays whole and in sight.
        await page
          .locator(`.wt-view [data-wm-stop="${ruled[0]!.id}"]`)
          .evaluate((stop: HTMLElement) => stop.click());
        await card.locator(".wm-goals ul").evaluate((list) => {
          for (let i = 0; i < 30; i++)
            list.append(list.lastElementChild!.cloneNode(true));
        });
        const play = (await card.locator("[data-wm-play]").boundingBox())!;
        const box = (await card.boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(
          size.height - (size.inset?.bottom ?? 0),
        );
        expect(play.y + play.height).toBeLessThanOrEqual(box.y + box.height);
        await snap(page, info, `story-rule-long-${lang}-${size.name}`);
      });

    // The chapter's star chests (chest-bar.ts; docs/story-rewards.md): a
    // bar fixed in the sky, each chest a 44 px button clear of the card,
    // the masthead and every stop; a tap shows what the chest holds.
    test("its star chests: whole, clear, and a tap shows the prize", async ({
      page,
    }, info) => {
      await openTrail(page, { inset: size.inset });
      await settle(page);
      const chests = page.locator(".wt-chest");
      await expect(chests).toHaveCount(STORY_CHAPTERS[0].chests.length);
      const boxes = await chests.evaluateAll((els) =>
        els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect),
      );
      const others = await page
        .locator(".wm-card, .wm-head, .wt-view .wm-stop, .wt-token")
        .evaluateAll((els) =>
          els
            .filter((e) => Number(getComputedStyle(e).opacity) > 0.05)
            .map((e) => ({
              id:
                e.getAttribute("data-wm-stop") ??
                e.className.toString().split(" ")[0],
              r: e.getBoundingClientRect().toJSON() as DOMRect,
            })),
        );
      for (const b of boxes) {
        expect(b.width).toBeGreaterThanOrEqual(44);
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(b.left).toBeGreaterThanOrEqual(0);
        expect(b.top).toBeGreaterThanOrEqual(0);
        for (const o of others)
          expect(
            b.right <= o.r.left ||
              b.left >= o.r.right ||
              b.bottom <= o.r.top ||
              b.top >= o.r.bottom,
            `a chest over ${o.id}`,
          ).toBe(true);
      }
      // The last chest: still to win, its card lists the prize.
      const last = STORY_CHAPTERS[0].chests.at(-1)!;
      await page.locator(`.wt-chest[data-wm-chest="${last.stars}"]`).click();
      await expect(page.locator(".wm-card.is-chest")).toBeVisible();
      await expect(
        page.locator(`.wt-chest[data-wm-chest="${last.stars}"]`),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".wm-card.is-chest .wm-chest-line")).toHaveText(
        new RegExp(String(last.stars - NOW.chapters[0].stars)),
      );
      await settle(page);
      await snap(page, info, `story-trail-chest-${size.name}`);
      // A picked chest stands inside its ring: no crest or foot on the cream.
      for (const { stars } of STORY_CHAPTERS[0].chests) {
        const chest = page.locator(`.wt-chest[data-wm-chest="${stars}"]`);
        await chest.click();
        await settle(page);
        expect
          .soft(
            await chest.evaluate(pastRing),
            `the ${stars}-star chest over its ring`,
          )
          .toBeLessThanOrEqual(0);
      }
      // A stop picks back the stop's card.
      await page.locator('.wt-view [data-wm-stop="c1-t4"]').click();
      await expect(page.locator(".wm-card.is-chest")).toHaveCount(0);
    });

    // The Coliseum's flags once stood behind the bar's numbers (29 Dec). The
    // modeled lands keep their landmark under LANDMARK_TOP, so the bar has
    // to end above it, numbers and all.
    test("its star bar ends above the land's landmark", async ({ page }) => {
      await openTrail(page, { inset: size.inset });
      await settle(page);
      const foot = await page.evaluate(() => {
        const land = document
          .querySelector(".wt-ground-pic")!
          .getBoundingClientRect();
        const bar = [
          ...document.querySelectorAll(".wt-chests, .wt-chests *"),
        ].map((e) => e.getBoundingClientRect().bottom);
        return (Math.max(...bar) - land.top) / land.height;
      });
      expect(foot, "the bar is over the land").toBeGreaterThan(0);
      expect(foot * SHOWN_H).toBeLessThan(LANDMARK_TOP);
    });

    // A chest whose stars are in and that isn't paid (chest-bar.ts): ajar
    // and glowing, slowly; with Reduce motion or Low graphics it stands
    // still in its glow. Its rays stay clear of the masthead.
    for (const still of [false, true])
      test(`a chest ready to open ${still ? "stands still" : "glows"}`, async ({
        page,
      }, info) => {
        // NOW has seven stars and no chest paid: the first is ready.
        await openTrail(page, { inset: size.inset, still });
        await settle(page);
        const ready = page.locator(".wt-chest .chest-art.is-ready");
        await expect(ready).toHaveCount(1);
        const seen = await ready.evaluate((e) => {
          const title = document.querySelector(".wm-head .pm-heading");
          return {
            loops: Array.from(e.querySelectorAll("svg")).map(
              (s) => getComputedStyle(s).animationIterationCount,
            ),
            moving: e.getAnimations({ subtree: true }).length,
            top: Math.min(
              ...Array.from(e.querySelectorAll(".chest-shine path")).map(
                (p) => p.getBoundingClientRect().top,
              ),
            ),
            title: title?.getBoundingClientRect().bottom ?? NaN,
          };
        });
        expect(seen.moving).toBe(still ? 0 : 2);
        if (!still) expect(seen.loops).toEqual(["infinite", "infinite"]);
        expect(seen.top, "rays over the title").toBeGreaterThanOrEqual(
          seen.title,
        );
        await snap(
          page,
          info,
          `story-trail-chest-ready-${size.name}${still ? "-still" : ""}`,
        );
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

for (const lang of ["vi", "es"])
  test.describe(`the story trail in ${lang} at 667x375`, () => {
    test.use({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    test("its words and marks read whole over the painting", async ({
      page,
    }, info) => {
      await openTrail(page, { lang });
      await settle(page);
      await snap(page, info, `story-trail-start-667x375-${lang}`);
      await expectMarksWhole(page, `story-trail-${lang}`);
    });
  });

test.describe("the story trail with Reduce motion", () => {
  test.use({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  /** What never stops moving on the open trail. */
  const loops = (page: Page) =>
    page.locator(".wt-view").evaluate((v) =>
      v
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getTiming().iterations === Infinity)
        .map((a) => (a as CSSAnimation).animationName)
        .sort(),
    );

  test("moves while it shows: birds, token and pulse loop", async ({
    page,
  }) => {
    await openTrail(page);
    expect(await loops(page)).toEqual(["wt-bob", "wt-glide", "wt-pulse"]);
  });

  // Chapter 1's clouds are modeled in its sky; chapter 2's drift over it.
  test("a painted sky's clouds drift", async ({ page }) => {
    await openWorld(page, "en", false);
    await goToTrail(page, 2);
    expect(await loops(page)).toContain("wt-drift");
  });

  test("stands still: no win animation, no ambient motion", async ({
    page,
  }) => {
    await openTrail(page, { seen: BEFORE, still: true });
    await expect(page.locator(".wt-view.is-still")).toHaveCount(1);
    // The new stop and stars are simply there, nothing running.
    await expect(page.locator('[data-wm-stop="c1-t4"]')).toHaveCSS(
      "opacity",
      "1",
    );
    const running = await page
      .locator(".wt-view")
      .evaluate(
        (v) =>
          v
            .getAnimations({ subtree: true })
            .filter((a) => a.playState === "running").length,
      );
    expect(running).toBe(0);
  });
});

test.describe("every trail in a very wide window", () => {
  test.use({ viewport: { width: 3840, height: 1080 } });
  test("its sky reaches the right edge at the far end", async ({
    page,
  }, info) => {
    await openWorld(page);
    for (const { id, order } of STORY_CHAPTERS) {
      await goToTrail(page, order);
      const view = page.locator(".wt-view");
      await view.focus();
      // Past the end: each press pans more than half a view.
      for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowRight");
      await settle(page);
      await snap(page, info, `story-trail-far-end-${id}`);
      const box = (await view.boundingBox())!;
      // The sky's last 600 px, under the masthead's fade and over the land.
      const clip = {
        x: box.x + box.width - 600,
        y: box.y + box.height * 0.25,
        width: 600,
        height: box.height * 0.1,
      };
      const { data } = decodePng(await page.screenshot({ clip }));
      // Where no picture reaches, the screen's own ground is one flat colour
      // (over half of the strip, 24 Dec); a painting, by day or under the
      // Coliseum, has none that is more than a tenth of it.
      const colours = new Map<number, number>();
      for (let i = 0; i < data.length; i += 4) {
        const colour = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
        colours.set(colour, (colours.get(colour) ?? 0) + 1);
      }
      expect
        .soft(
          Math.max(...colours.values()) / (data.length / 4),
          `${id}: the share of its sky that is one flat colour`,
        )
        .toBeLessThan(0.25);
    }
  });
});

test.describe("the story trail's pan", () => {
  test.use({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  test("reads no layout while it pans", async ({ page }) => {
    await openTrail(page);
    await settle(page);
    // Count every layout read the story's own code makes from here on (the
    // pan's frames). The Lobby behind the map keeps its own Phaser preview
    // running, which reads its box each step: not the trail's.
    await page.evaluate(() => {
      const w = window as any;
      w.__layoutReads = 0;
      const mine = () => /\/story\//.test(new Error().stack ?? "");
      const count = (proto: any, name: string) => {
        const d = Object.getOwnPropertyDescriptor(proto, name)!;
        if (d.get)
          Object.defineProperty(proto, name, {
            ...d,
            get() {
              if (mine()) w.__layoutReads++;
              return d.get!.call(this);
            },
          });
        else
          proto[name] = function (...a: unknown[]) {
            if (mine()) w.__layoutReads++;
            return d.value.apply(this, a);
          };
      };
      count(Element.prototype, "getBoundingClientRect");
      for (const n of [
        "offsetWidth",
        "offsetHeight",
        "offsetLeft",
        "offsetTop",
      ])
        count(HTMLElement.prototype, n);
      for (const n of ["clientWidth", "clientHeight", "scrollWidth"])
        count(Element.prototype, n);
      const gcs = window.getComputedStyle;
      window.getComputedStyle = (...a) => {
        if (mine()) w.__layoutReads++;
        return gcs(...a);
      };
    });
    const view = (await page.locator(".wt-view").boundingBox())!;
    const y = view.y + view.height * 0.9;
    await page.mouse.move(view.x + view.width * 0.5, y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++)
      await page.mouse.move(view.x + view.width * (0.5 - 0.04 * i), y);
    await page.mouse.up();
    await page.waitForTimeout(1200);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as any).__layoutReads)).toBe(0);
  });
});
