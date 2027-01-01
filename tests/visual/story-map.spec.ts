import { frameRoom } from "./frame-room";
import { tightHearts } from "./friend-heart-room";
import { expect, test, type Page } from "@playwright/test";
import {
  NO_STORY_PROGRESS,
  buildStoryState,
  progressWith,
  type StoryProgress,
} from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  STORY_CONTENT,
  STORY_CONTENT_PARAM,
} from "../../packages/shared/src/story/releases";
import {
  openHub,
  openPlaza,
  openPlayModes,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { comicsRead } from "./story-comics-read";
import { expectMarksWhole } from "./marks-cut";

// The story mode's world map (apps/client/src/story/world/; docs/story/
// 04-systems.md on claude/story-design, sections 6–8): PLAY's story card
// opens it; the eight regions round the Spire, chapter 1's card with
// Continue, its trail of stops, a stop's card with Play, and the World
// Notebook. The harness is a development build, so story screens are
// allowed here (story-flag.ts); production builds draw none of it
// (tests/unit/story-entry.test.ts).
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

/** The story as the server tells it to a player with this progress. */
const stateOf = (progress: StoryProgress) =>
  buildStoryState(
    progress,
    [{ chapter: "c1", released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
/** A player part way through chapter 1: three stages won, one with every star. */
const STATE = stateOf({
  stages: [
    { id: "c1-t1", stars: 7, bestSeconds: 61, clears: 2, encore: false },
    { id: "c1-t2", stars: 3, bestSeconds: 95, clears: 1, encore: false },
    { id: "c1-t3", stars: 1, bestSeconds: 140, clears: 1, encore: false },
  ],
  claims: ["stage:c1-t1", "stage:c1-t2", "stage:c1-t3"],
});

/**
 * Chapter 1 won once, its Keeper as Wombolder: a friendship with all three
 * hearts (Wombolder), one with the Keeper still to beat as it (Terradon),
 * and one that goes on in a later chapter (Pangrove).
 */
const FRIENDS = stateOf(
  ["c1-s2", "c1-t4", "c1-t5", "c1-t8", "c1-t8"].reduce(
    (p, stageId, i) =>
      progressWith(p, {
        stageId,
        stars: 1,
        champion: i === 3 ? "wombolder" : "pangrove",
      }),
    NO_STORY_PROGRESS,
  ),
);

/** The Notebook's friends as they read: name, hearts won, the next deed. */
const friendsShown = (page: Page) =>
  page.locator(".wm-friends li").evaluateAll((rows) =>
    rows.map((r) => ({
      name: r.querySelector(".friend-name")!.textContent,
      won: r.querySelectorAll(".friend-heart.is-won").length,
      next: r.querySelector(".friend-next")!.textContent,
    })),
  );

/** The game at `size`, every comic read but those in `unread`. */
async function start(
  page: Page,
  size: Size,
  lang = "en",
  state = STATE,
  unread: readonly string[] = [],
) {
  await skipTour(page);
  await comicsRead(page, unread);
  await page.addInitScript(
    ({ state, lang }) => {
      (window as any).__story = state;
      localStorage.setItem("ea-locale", lang);
    },
    { state, lang },
  );
  const errors = await openHub(page);
  if (size.inset) await setInsets(page, size.inset);
  return errors;
}

async function openMap(page: Page) {
  await openPlayModes(page);
  const tile = page.locator('.play-modes [data-play="story"]');
  await expect(tile).toBeVisible();
  await tile.click();
  await expect(page.locator(".wm-screen .wm-region").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
}

/** Every button a finger big, and nothing cut with "…" or spilling out. */
function shapeProblems(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const screen = document.querySelector(".wm-screen")!;
    for (const b of screen.querySelectorAll<HTMLElement>("button")) {
      const r = b.getBoundingClientRect();
      if (r.width < 44 - 0.5 || r.height < 44 - 0.5)
        out.push(`${b.className || b.dataset.wmTab}: ${r.width}×${r.height}`);
    }
    for (const e of screen.querySelectorAll<HTMLElement>(
      ".wm-name, .wm-card-title, .wm-kick, .ui-btn span, .wm-mark, .friend-name, .friend-next, .friend-pays",
    ))
      if (e.scrollWidth > e.clientWidth + 1)
        out.push(`spills: ${e.textContent}`);
    // The map's pieces never cover each other: medallions, names, star
    // counts, the trail's stops and pips, the marks and the total.
    const pieces = [
      ...screen.querySelectorAll<HTMLElement>(
        ".wm-disc, .wm-name, .wm-note, .wm-region .wm-count, .wm-total, .wm-mark, .wm-dot, .wm-pips, .wm-stop-name",
      ),
    ].map((e) => ({ e, r: e.getBoundingClientRect() }));
    pieces.forEach((a, i) =>
      pieces.slice(i + 1).forEach((b) => {
        if (a.e.contains(b.e) || b.e.contains(a.e)) return;
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 1 && h > 1)
          out.push(
            `overlap: ${a.e.className} "${a.e.textContent}" / ${b.e.className} "${b.e.textContent}"`,
          );
      }),
    );
    return out;
  });
}

/** The Notebook's chest rows whose pay leaves the right edge, or whose prize leaves its coins' line. */
const untidyChests = (page: Page) =>
  page.locator(".wm-chests li").evaluateAll((rows) =>
    rows.flatMap((row) => {
      const box = (e: Element) => e.getBoundingClientRect();
      const parts = [
        ...row.querySelectorAll(".wm-reward-bits, .wm-prizes"),
      ].map(box);
      if (!parts.length) return [];
      const right = Math.max(...parts.map((r) => r.right));
      const mid = parts.map((r) => (r.top + r.bottom) / 2);
      const off = Math.round(box(row).right - right);
      const apart = Math.round(Math.max(...mid) - Math.min(...mid));
      return off || apart ? [{ row: row.textContent, off, apart }] : [];
    }),
  );

for (const size of SIZES)
  test.describe(`the story's world map at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });

    test("PLAY's Story tile, the map, a chapter's trail and the Notebook", async ({
      page,
    }, info) => {
      const errors = await start(page, size);
      await openPlayModes(page);
      const tile = page.locator('.play-modes [data-play="story"]');
      await expect(tile).toBeVisible();
      // The tile wears the story's colour, one token.
      expect(await tile.getAttribute("style")).toContain("--mode-story");
      await snap(page, info, `story-play-${size.name}`);
      await page.locator(".play-modes").evaluate((e) => e.remove());

      await openMap(page);
      expect(
        await page.evaluate(() => (window as any).__storyAsks),
      ).toContainEqual(`?${STORY_CONTENT_PARAM}=${STORY_CONTENT}`);
      // Eight regions; chapter 1 open with its stars, the rest locked.
      await expect(page.locator(".wm-region")).toHaveCount(8);
      await expect(page.locator(".wm-region.is-locked")).toHaveCount(7);
      await expect(page.locator(".wm-region.is-picked .wm-count")).toHaveText(
        "6 / 24",
      );
      await expect(page.locator(".wm-card .ui-btn.is-primary")).toHaveText(
        "Continue",
      );
      await snap(page, info, `story-map-${size.name}`);
      expect(await shapeProblems(page)).toEqual([]);
      // One chapter: its stars once on its medallion and once on its card,
      // with no "All stars" pill saying the same again.
      await expect(page.locator(".wm-total")).toHaveCount(0);
      // The card's rows sit together: no empty band before "Next up".
      const band = await page.evaluate(() => {
        const rows = document.querySelector(".wm-card .wm-rows")!;
        const next = document.querySelector(".wm-card .wm-next")!;
        return (
          next.getBoundingClientRect().top - rows.getBoundingClientRect().bottom
        );
      });
      expect(band).toBeLessThan(16);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      await expectMarksWhole(page, `story-map-${size.name}`);

      // A locked region picked: its card says why, with no button to press.
      await page.click("[data-wm-region='3']");
      await expect(
        page.locator(".wm-card.is-locked .wm-locked-line"),
      ).toBeVisible();
      await expect(page.locator(".wm-card .ui-btn")).toHaveCount(0);
      await settle(page);
      await snap(page, info, `story-map-locked-${size.name}`);
      expect(await shapeProblems(page)).toEqual([]);
      // It shows its Keeper's medallion, and is as tall as what it holds.
      await expect(page.locator(".wm-card.is-locked .wm-disc img")).toHaveCount(
        1,
      );
      const fill = await page.evaluate(() => {
        const card = document.querySelector<HTMLElement>(".wm-card.is-locked")!;
        return card.scrollHeight / card.parentElement!.clientHeight;
      });
      expect(fill).toBeLessThan(0.7);
      await page.click("[data-wm-region='1']");

      // Stages: the trail, what is next picked (T1–T3 are won).
      await page.click("[data-wm-trail]");
      // Its stages, the opening comic, and a small book on the way for each
      // of the chapter's other comics.
      const { stages } = STORY_CHAPTERS[0];
      const comics = COMICS.filter(({ place }) =>
        stages.some(
          (s) => s.id === ("before" in place ? place.before : place.after),
        ),
      );
      await expect(page.locator(".wm-stop")).toHaveCount(
        stages.length + comics.length,
      );
      await expect(page.locator(".wm-stop.is-way")).toHaveCount(
        comics.length - 1,
      );
      await expect(page.locator(".wm-stop.is-picked")).toHaveAttribute(
        "data-wm-stop",
        "c1-t4",
      );
      // The comic before T4, read, is there to read again; then T4 itself.
      // (Nothing takes the focus until the clouds part.)
      await expect(page.locator("[data-wm-stop='ch1.acorn']")).toBeVisible();
      await page.focus("[data-wm-stop='ch1.acorn']");
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-wm-read='ch1.acorn']")).toBeVisible();
      await page.focus("[data-wm-stop='c1-t4']");
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-wm-play='c1-t4']")).toBeVisible();
      await settle(page);
      await snap(page, info, `story-trail-${size.name}`);
      expect(await shapeProblems(page)).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);

      // A locked stop says why, with no Play: the side stage just past the
      // next one, picked from the keyboard (focus glides the trail to it,
      // as on a small phone it may sit under the card).
      await page.focus("[data-wm-stop='c1-s2']");
      await page.keyboard.press("Enter");
      await expect(page.locator(".wm-card .wm-locked-line")).toBeVisible();
      await expect(page.locator("[data-wm-play]")).toHaveCount(0);
      await settle(page);
      await snap(page, info, `story-trail-locked-${size.name}`);

      // The Notebook: the chapter's spread.
      await page.click("[data-wm-tab='notebook']");
      await expect(page.locator(".wm-spread")).toBeVisible();
      // Each chip keeps its region's own hue (rule 3): no filter on it,
      // its fill the colour its medallion's ring wears (--k).
      const chips = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".wm-chip")].map((c) => {
          const probe = document.createElement("i");
          probe.style.color = c.style.getPropertyValue("--k");
          c.append(probe);
          const want = getComputedStyle(probe).color;
          probe.remove();
          const cs = getComputedStyle(c);
          return { filter: cs.filter, fill: cs.backgroundColor, want };
        }),
      );
      for (const chip of chips) {
        expect(chip.filter).toBe("none");
        expect(chip.fill).toBe(chip.want);
      }
      await settle(page);
      await snap(page, info, `story-notebook-${size.name}`);
      expect(await friendsShown(page)).toEqual([
        { name: "Wombolder", won: 0, next: "Clear Side stage 1" },
        { name: "Terradon", won: 0, next: "Clear Stage 4" },
        { name: "Pangrove", won: 0, next: "Clear Stage 5" },
      ]);
      expect(await untidyChests(page)).toEqual([]);
      expect(await shapeProblems(page)).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);

      // Back to the map, then Back out goes to PLAY, where it came from.
      await page.click("[data-wm-tab='map']");
      await page.click("[data-wm-back]");
      await expect(page.locator(".wm-region")).toHaveCount(8);
      await page.click("[data-wm-leave]");
      await expect(page.locator(".wm-screen")).toHaveCount(0);
      await expect(page.locator(".play-modes")).toBeVisible();
      expect(errors).toEqual([]);
    });
  });

// The opening comic is a new player's first stop: Continue reads it, and
// once it is closed Continue plays the first stage, now and when the map is
// opened again (comics-read.ts keeps it on the device).
test.describe("a new player's first stop", () => {
  const size = SIZES[0];
  test.use({
    viewport: { width: size.width, height: size.height },
    isMobile: true,
    hasTouch: true,
  });
  test("Continue reads the opening comic, then goes to the first stage", async ({
    page,
  }, info) => {
    const errors = await start(page, size, "en", stateOf(NO_STORY_PROGRESS), [
      "ch1.opening",
    ]);
    await openMap(page);
    await page.click("[data-wm-go]");
    await expect(page.locator(".story-comic")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".story-comic")).toHaveCount(0);
    // Closed, it leaves the player on the trail with the stage picked.
    await expect(page.locator(".wm-stop.is-picked")).toHaveAttribute(
      "data-wm-stop",
      "c1-t1",
    );
    await settle(page);
    await snap(page, info, "story-trail-comic-read");
    expect(await shapeProblems(page)).toEqual([]);
    // The map opened afresh: the comic is still read.
    await page.click("[data-wm-back]");
    await page.click("[data-wm-leave]");
    await page.locator(".play-modes").evaluate((e) => e.remove());
    await openMap(page);
    await page.click("[data-wm-trail]");
    await expect(page.locator(".wm-stop.is-picked")).toHaveAttribute(
      "data-wm-stop",
      "c1-t1",
    );
    expect(errors).toEqual([]);
  });
});

for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"])
  test.describe(`the story's world map in ${lang}`, () => {
    const size = SIZES[0];
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    test(`the map, the trail and the Notebook at ${size.name}`, async ({
      page,
    }, info) => {
      const errors = await start(page, size, lang);
      await openMap(page);
      expect(await page.evaluate(() => document.documentElement.lang)).toBe(
        lang,
      );
      await snap(page, info, `story-map-${lang}`);
      expect(await shapeProblems(page)).toEqual([]);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `story-map-${lang}`);
      await page.click("[data-wm-trail]");
      await settle(page);
      await snap(page, info, `story-trail-${lang}`);
      expect(await shapeProblems(page)).toEqual([]);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `story-trail-${lang}`);
      await page.click("[data-wm-tab='notebook']");
      await settle(page);
      await snap(page, info, `story-notebook-${lang}`);
      expect(await tightHearts(page)).toEqual([]);
      expect(await shapeProblems(page)).toEqual([]);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `story-notebook-${lang}`);
      expect(errors).toEqual([]);
    });
  });

// The Notebook's friendships once hearts are won: read to the foot of the
// page, where a small phone has to scroll to.
for (const size of SIZES)
  test.describe(`the Notebook's friendships at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    for (const lang of size.phone && size !== SIZES[1]
      ? ["en", "vi", "es", "zh-Hans", "ja", "ko"]
      : ["en", "vi"])
      test(`the hearts and the next deed (${lang})`, async ({ page }, info) => {
        const errors = await start(page, size, lang, FRIENDS);
        await openMap(page);
        await page.click("[data-wm-tab='notebook']");
        // A chapter finished opens the Notebook on "So far" (so-far.ts).
        await page.click("[data-wm-region='1']");
        await settle(page);
        const shown = await friendsShown(page);
        expect(shown.map((f) => [f.name, f.won])).toEqual([
          ["Wombolder", 3],
          ["Terradon", 2],
          ["Pangrove", 2],
        ]);
        if (lang === "en")
          expect(shown.map((f) => f.next)).toEqual([
            "Best friends. It's official.",
            "Beat any Keeper as Terradon",
            "More in a later chapter",
          ]);
        // The hearts line up at one right edge.
        const ends = await page
          .locator(".wm-friends .friend-hearts")
          .evaluateAll((hs) =>
            hs.map((h) => Math.round(h.getBoundingClientRect().right)),
          );
        expect(new Set(ends).size).toBe(1);
        expect(await tightHearts(page)).toEqual([]);
        await snap(page, info, `story-friends-${lang}-${size.name}`);
        expect(await untidyChests(page)).toEqual([]);
        const frame = page.locator(
          ".wm-chests .wm-prize:has([data-frame-stars])",
        );
        expect(await frameRoom(frame)).toBeGreaterThanOrEqual(2);
        await page.locator(".friend-pays").scrollIntoViewIfNeeded();
        await snap(page, info, `story-friends-foot-${lang}-${size.name}`);
        expect(await shapeProblems(page)).toEqual([]);
        expect(
          await layoutProblems(page, { inset: size.inset, phone: size.phone }),
        ).toEqual([]);
        await expectMarksWhole(page, `story-friends-${lang}`);
        expect(errors).toEqual([]);
      });
  });

/** What stands beside the chosen region's name with under 1 px between: a
 *  renderer that draws letters a hair wider lays one on the other. */
const nameNeighbours = (page: Page) =>
  page.evaluate(() => {
    const name = document.querySelector(".wm-region.is-picked .wm-name")!,
      a = name.getBoundingClientRect();
    return [
      ...document.querySelectorAll<HTMLElement>(
        ".wm-region:not(.is-picked) :is(.wm-disc, .wm-count, .wm-note)",
      ),
    ].flatMap((e) => {
      const b = e.getBoundingClientRect(),
        across = Math.max(b.left - a.right, a.left - b.right),
        down = Math.max(b.top - a.bottom, a.top - b.bottom);
      return b.width && across < 1 && down < 0
        ? [`"${name.textContent}" / "${e.textContent}": ${across.toFixed(2)}`]
        : [];
    });
  });

/** The map once every chapter is out: seven open regions, `picked` chosen. */
async function openEveryRegion(page: Page, picked: number) {
  await page.evaluate((picked) => {
    const regions = [
      ...document.querySelectorAll<HTMLElement>(".wm-region"),
    ].filter((r) => r.dataset.wmRegion !== "8");
    const count = document.querySelector(".wm-region .wm-count")!;
    for (const r of regions) {
      r.classList.remove("is-locked");
      r.classList.toggle("is-picked", r.dataset.wmRegion === String(picked));
      r.querySelector(".wm-lock")?.remove();
      if (!r.querySelector(".wm-count")) r.append(count.cloneNode(true));
      r.querySelector(".wm-count")!.lastChild!.textContent = "24 / 24";
    }
  }, picked);
}
// Chapter 2's two-line name pushed its stars under chapter 1's medallion
// (22 Dec), and seven names don't fit a phone: every region's name and stars
// fit the smallest phone with every chapter out, whichever one is chosen.
for (const size of SIZES)
  for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"])
    test.describe(`every region open at ${size.name} in ${lang}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      test("no name or star count covers another", async ({ page }, info) => {
        await start(page, size, lang);
        await openMap(page);
        for (let picked = 1; picked <= 7; picked++) {
          await openEveryRegion(page, picked);
          if (picked === 2)
            await snap(page, info, `story-map-all-${size.name}-${lang}`);
          expect(
            (await shapeProblems(page)).map((p) => `${picked} picked: ${p}`),
          ).toEqual([]);
          expect(await nameNeighbours(page)).toEqual([]);
          expect(
            await layoutProblems(page, {
              inset: size.inset,
              phone: size.phone,
            }),
          ).toEqual([]);
        }
        await expectMarksWhole(page, `story-map-all-${size.name}-${lang}`);
      });
    });

// The Plaza's south gate is the Trailhead while story screens are allowed:
// "Story" over the flower arch, and the interact button opens the world
// map. Back from there returns to the Plaza.
const GATE_SIZES = [SIZES[0], SIZES[2], SIZES[3]];
for (const size of GATE_SIZES)
  for (const lang of size === SIZES[0] ? ["en", "vi"] : ["en"])
    test.describe(`the Plaza's Trailhead at ${size.name} in ${lang}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      test("the gate's sign and its Story button open the world map", async ({
        page,
      }, info) => {
        test.setTimeout(150_000);
        await skipTour(page);
        await page.addInitScript(
          ({ state, lang }) => {
            (window as any).__story = state;
            localStorage.setItem("ea-locale", lang);
          },
          { state: STATE, lang },
        );
        const errors = await openPlaza(page);
        if (size.inset) await setInsets(page, size.inset);
        await page.evaluate(() => (window as any).__plazaPosition(1350, 1530));
        const button = page.locator("#pz-interact");
        await expect(button).toBeVisible({ timeout: 20_000 });
        await expect(button).toHaveAttribute("data-id", "story");
        // The camera follows the jump over a moment: the picture waits.
        await page.waitForTimeout(2000);
        await settle(page);
        await snap(page, info, `story-gate-${size.name}-${lang}`);
        await expectMarksWhole(page, `story-gate-${size.name}-${lang}`);
        await button.click();
        await expect(
          page.locator(".wm-screen .wm-region").first(),
        ).toBeVisible();
        await settle(page);
        expect(await shapeProblems(page)).toEqual([]);
        // Back leaves for the Plaza, where it was opened.
        await page.click("[data-wm-leave]");
        await expect(page.locator(".wm-screen")).toHaveCount(0);
        await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
        expect(errors).toEqual([]);
      });
    });
