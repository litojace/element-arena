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
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { PAINTED_DIR } from "../../scripts/trail-paint/inputs.mjs";
import { settle, snap } from "./helpers";
import { ALL_READ, comicsRead } from "./story-comics-read";
import { openStoryMap, openTrail, pickStop } from "./story-trail-open";

// Some places turn when their Keeper is won (trail-turns.ts): the sea comes
// back over chapter 2's Flats, chapter 3's lanterns catch, chapter 5's Glare
// goes out. The first time the player comes back after that the new picture
// fades in over the old one, once (trail-turning.ts). "Dark" here is before, "lit" after.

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
const c3 = chapterOf("c3");
const WON = progress("c3", 3);

/** The places that turn: what their dark is, and stops that show it. */
const PLACES = [
  { chapter: "c2", what: "tide", stops: ["ch2.opening", "c2-t4", "c2-t8"] },
  { chapter: "c3", what: "lanterns", stops: ["c3-t1", "c3-t4", "c3-t8"] },
  { chapter: "c5", what: "evening", stops: ["ch5.opening", "c5-t4", "c5-t8"] },
  { chapter: "c6", what: "braziers", stops: ["c6-t7", "c6-t8"] },
];

/** What the player saw of a chapter's trail just before its Keeper's win. */
const seenBefore = (chapter: string) => {
  const state = progress(chapter, 0).chapters.find((c) => c.id === chapter)!;
  const stops = trailStops(chapterOf(chapter), state, ALL_READ);
  return trailNow(stops, nextStop(stops));
};

const grounds = (page: Page) =>
  page
    .locator(".wt-ground-pic")
    .evaluateAll((all) =>
      all.map((e) =>
        (e as HTMLImageElement).src.includes("-before") ? "dark" : "lit",
      ),
    );

/** Which of the trail's two grounds were downloaded. */
function watchGrounds(page: Page, chapter = "c3") {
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
async function lastSeenBeforeTheWin(page: Page, chapter = "c3") {
  await page.addInitScript(
    ({ chapter, seen }) => {
      const key = `ea-story-trail-seen:${chapter}`;
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(seen));
    },
    { chapter, seen: seenBefore(chapter) },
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
        test(`are ${look} with ${stars} stars on its Keeper`, async ({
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

test.describe("the first look after Inkpurr is won", () => {
  test.use({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });

  test("the lit garden fades in over the dark one, once", async ({ page }) => {
    // Two trails in full motion: 19 s in the cloud container, up to three times
    // that on a slow CI runner, too near the suite's 90 s.
    test.setTimeout(150_000);
    await comicsRead(page);
    await lastSeenBeforeTheWin(page);
    // How much of the dark garden shows, frame by frame, from the page itself.
    await page.addInitScript(() => {
      const shown: number[] = ((window as any).__dark = []);
      const look = () => {
        const dark = document.querySelector('.wt-ground-pic[src*="-before"]');
        if (dark) shown.push(Number(getComputedStyle(dark).opacity));
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await openTrail(page, "en", WON, { region: 3, still: false });
    expect(await grounds(page)).toEqual(["lit"]);
    const shown = await page.evaluate(() => (window as any).__dark as number[]);
    expect(shown[0]).toBe(1);
    const fading = shown.filter((o) => o > 0.02 && o < 0.98);
    expect(fading.length, `opacities ${shown.join(" ")}`).toBeGreaterThan(2);
    expect(fading).toEqual([...fading].sort((a, b) => b - a));

    // The next look is simply lit.
    await page.evaluate(() => ((window as any).__dark.length = 0));
    await page.reload();
    await openTrail(page, "en", WON, { region: 3, still: false });
    expect(await grounds(page)).toEqual(["lit"]);
    expect(await page.evaluate(() => (window as any).__dark.length)).toBe(0);
  });

  // Chapter 5 has a sky from before too, and a rainbow only its evening has:
  // the old sky lay beside the new one, and both came in at once (26 Dec).
  test("nothing of the evening shows before the Glare fades", async ({
    page,
  }) => {
    await comicsRead(page);
    await lastSeenBeforeTheWin(page, "c5");
    // The turn, held at its first frame.
    await page.addInitScript(() => {
      const held: Animation[] = ((window as any).__held = []);
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...how) {
        const motion = animate.apply(this, how);
        if (this.matches(".wt-far-pic, .wt-ground-pic")) {
          motion.pause();
          held.push(motion);
        }
        return motion;
      };
    });
    await openStoryMap(page, "en", progress("c5", 3), { still: false });
    await page
      .locator('[data-wm-region="5"]:not(.is-picked)')
      .evaluateAll((e) => (e as HTMLElement[]).forEach((r) => r.click()));
    await page.click("[data-wm-trail]");
    await page.waitForFunction(() => (window as any).__held.length > 0);
    const layers = await page.evaluate(() => {
      const all = [
        ...document.querySelectorAll<HTMLImageElement>(
          ".wt-far-pic, .wt-ground-pic",
        ),
      ];
      const box = (e: Element) => {
        const { x, y, width, height } = e.getBoundingClientRect();
        return [x, y, width, height].map(Math.round);
      };
      const isBefore = (e: HTMLImageElement) => e.src.includes("-before");
      return all
        .filter((e) => !isBefore(e))
        .map((own) => {
          const cover = own.nextElementSibling as HTMLImageElement;
          return {
            covered: isBefore(cover),
            own: box(own),
            over: box(cover),
            showing: Number(getComputedStyle(own).opacity),
          };
        });
    });
    expect(layers).toHaveLength(3);
    for (const { covered, own, over, showing } of layers) {
      expect(covered).toBe(true);
      expect(over).toEqual(own);
      expect(showing).toBe(0);
    }
    await page.evaluate(() =>
      (window as any).__held.forEach((m: Animation) => m.finish()),
    );
    await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1);
    expect(await grounds(page)).toEqual(["lit"]);
    const left = await page
      .locator(".wt-far-pic, .wt-ground-pic")
      .evaluateAll((all) => all.map((e) => getComputedStyle(e).opacity));
    expect(left).toEqual(["1", "1", "1"]);
  });

  test("with Reduce motion it is simply lit", async ({ page }) => {
    await comicsRead(page);
    await lastSeenBeforeTheWin(page);
    const asked = watchGrounds(page);
    await openTrail(page, "en", WON, { region: 3 });
    expect(await grounds(page)).toEqual(["lit"]);
    expect(asked()).toEqual(["lit"]);
  });
});

// Up on the gate the sky and the picture's own edge showed through
// Inkpurr's ink: only an Echo is see-through (23 Dec).
test("Inkpurr on the gate is solid in both pictures", async ({ page }) => {
  const frame = trailFrame(c3);
  const gate = placeScenes(frame).placements.find(
    (p) => p.kind === "yardGate",
  )!;
  await page.goto("/");
  for (const name of ["trail-c3-ground", "trail-c3-ground-before"]) {
    const least = await page.evaluate(
      async ({ dir, name, w, x, y, k }) => {
        const img = new Image();
        img.src = `/@fs${dir}${name}.webp`;
        await img.decode();
        const s = img.naturalWidth / w;
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const c = canvas.getContext("2d")!;
        c.drawImage(img, 0, 0);
        // Its forehead between its ears, above its gem.
        const wide = 28 * k,
          [top, foot] = [y - 245 * k, y - 226 * k];
        const px = c.getImageData(
          (x - wide / 2) * s,
          top * s,
          wide * s,
          (foot - top) * s,
        ).data;
        let least = 255;
        for (let i = 3; i < px.length; i += 4) least = Math.min(least, px[i]);
        return least;
      },
      { dir: PAINTED_DIR, name, w: frame.w, x: gate.x, y: gate.y, k: gate.k },
    );
    expect(least, name).toBeGreaterThan(250);
  }
});
