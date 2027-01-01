import { expect, test, type Page } from "@playwright/test";
import { CHARACTERS } from "../../packages/shared/src/index";
import { openHub, openPlayPanel, startPractice } from "./helpers";

/**
 * A fight started as soon as the game is up, on a slow line, before the
 * skill tiles have come (a new player's first match; docs/skill-tiles.md,
 * "Downloaded early, decoded when shown"): the loading cover waits for your
 * own buttons' tiles, and none of the others comes while the fight runs.
 */
const FIGHTER = "pyranda";
const { basic, skills } = CHARACTERS[FIGHTER];
const OWN = [basic, ...skills].map(({ id }) => `tile-${id}`);
/** How late a tile comes, and your own: later than all else the cover waits
 *  for, and than the others could keep them (battle-renderer.ts, matchWarm). */
const LATE_MS = 3_000;
const OWN_LATE_MS = 12_000;
const nameOf = (url: string) => /\/(tile-[\w-]+)\.webp$/.exec(url)?.[1];

/** The tiles that have come whole. */
const here = async (page: Page) =>
  (
    await page.evaluate(() =>
      performance.getEntriesByType("resource").map((e) => e.name),
    )
  ).flatMap((url) => nameOf(url) ?? []);

test("a fight started before the tiles are in has its own, and loads no more", async ({
  browser,
}) => {
  // (Its waits alone take half a minute.)
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const asked: string[] = [];
    await page.route(/\/tile-[\w-]+\.webp$/, async (route) => {
      const name = nameOf(route.request().url())!;
      asked.push(name);
      const late = OWN.includes(name) ? OWN_LATE_MS : LATE_MS;
      await new Promise((done) => setTimeout(done, late));
      await route.continue();
    });
    const errors = await openHub(page);
    await page.evaluate(
      (character) => (window as any).__room("practice", { character }),
      FIGHTER,
    );
    await openPlayPanel(page);
    await startPractice(page);
    const overlay = page.locator("#arena-overlay");
    const covered = async () => {
      await page.evaluate(() => (window as any).__push());
      return /is-practice-loading/.test(
        (await overlay.getAttribute("class")) ?? "",
      );
    };
    await expect.poll(covered, { timeout: 30_000 }).toBe(true);
    await expect.poll(covered, { timeout: 60_000 }).toBe(false);
    expect(await here(page), "your own tiles as the cover lifts").toEqual(
      expect.arrayContaining(OWN),
    );

    // Those on their way as it began have landed; then nothing more is asked.
    await page.waitForTimeout(LATE_MS * 2);
    const before = asked.length;
    expect(before, "tiles asked for before the fight").toBeLessThan(100);
    await page.waitForTimeout(LATE_MS * 2);
    expect(asked.slice(before), "tiles asked for in the fight").toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
