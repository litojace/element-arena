import { expect, test, type Page } from "@playwright/test";
import es from "../../apps/client/src/i18n/areas/story/c3-es";
import vi from "../../apps/client/src/i18n/areas/story/c3-vi";
import { snap } from "./helpers";
import { expectNoFontFallback } from "./font-fallback";
import { expectMarksWhole } from "./marks-cut";
import { KEEPER_SIZES, openKeeper, reads, run } from "./story-keeper-page";

/*
 * Chapter 3's Keeper phase, "Lights On" (story/keepers/inkpurr*.ts), on the
 * server's own stage (c3-t8): the yard goes dark, the bar reads HIDING, the
 * callout says what to do with the lantern (carry, hang, stay, fetch), the
 * real one by its post stands clear of the raid HUD, and it ends with
 * Inkpurr in the light, never beaten.
 */
const STAGE = { boss: "gloomshade", stage: "c3-t8" };
const LINES = { es, vi };
/** What the screen says in `lang`: read from its lines, so a line reworded
 *  there can't fail this for what the game does right. */
const read = (lang: keyof typeof LINES) => {
  const lines = LINES[lang];
  return {
    hiding: lines["story.keeper.hiding"].replace("{title} · ", ""),
    stop: lines["story.line.c3StopHitting"],
    youCarry: lines["story.line.c3YouCarry"],
    carry: lines["story.keeper.light.carry"],
    hang: lines["story.keeper.light.hang"],
    stay: lines["story.keeper.light.stay"],
    fetch: lines["story.keeper.light.fetch"],
    ends: lines["story.line.c3StepsIn"],
  };
};
const MIDDLE = { x: 760, y: 520 };

/** The real one, and where to stand by its post. */
const byThePost = (page: Page, south = 34) =>
  page.evaluate((south) => {
    const { x, y } = (window as any).__keeper.arena.boss();
    return { x: x - 100, y: y + south };
  }, south);
/** No swipe lands from here on: the lantern stays where the test wants it. */
const calm = (page: Page) =>
  page.evaluate(() => {
    const { arena } = (window as any).__keeper;
    const never = (w: { at: number }) => (w.at = Infinity);
    arena.raid.warnings.forEach(never);
    const warnings: { at: number }[] = [];
    warnings.push = (w) => never(w);
    Object.defineProperty(arena.raid, "warnings", {
      get: () => warnings,
      set: () => {},
      configurable: true,
    });
  });
const lantern = (page: Page) =>
  page.evaluate(() => (window as any).__keeper.arena.raid.story.lantern);
/** The room runs on until Duskveil has brought you the lantern. */
async function handed(page: Page) {
  await page.evaluate((at) => {
    const k = (window as any).__keeper;
    for (let i = 0; i < 300; i++) {
      if (k.arena.raid.story.lantern?.held === "me") return;
      k.step(1 / 30, at);
    }
  }, MIDDLE);
  expect((await lantern(page)).held).toBe("me");
}
/** Whether the real one's head sits under the callout. */
const headUnderHud = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      boss = w.__keeper.arena.boss(),
      v = w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
      game = document.getElementById("game")!.getBoundingClientRect(),
      cue = document.querySelector<HTMLElement>('[data-hud="cue"]')!;
    const head = game.top + ((boss.y - 95 - v.y) / v.height) * game.height;
    return head < cue.getBoundingClientRect().bottom;
  });

for (const lang of ["es", "vi"] as const)
  for (const size of KEEPER_SIZES)
    test(`Lights On: the lantern, the post and the light (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      // (On a desktop CI took 126 s, 27 Dec.)
      test.setTimeout(300_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openKeeper(page, size, lang, STAGE);
        const says = read(lang);
        const name = (step: string) => `lights-on-${step}-${lang}-${size.name}`;
        const cue = async (words: string) => {
          const r = await reads(page);
          expect(r.cue).toBe(words);
          expect(r.cueCut).toBe(false);
        };
        await page.evaluate(() => (window as any).__keeper.hold());
        await run(page, 0.6, MIDDLE);
        expect((await reads(page)).title).toContain(says.hiding);
        await snap(page, info, name("snuffed"));
        // What the shadow meant all fight long turns around: it says so.
        await run(page, 2.6, MIDDLE);
        await cue(says.stop);
        await page.waitForTimeout(500);
        await expectMarksWhole(page, name("stop"));
        await snap(page, info, name("stop"));
        // Duskveil's lantern is in your hands; its line is seen, then read.
        await handed(page);
        await calm(page);
        await run(page, 2.5, MIDDLE);
        await cue(says.youCarry);
        await run(page, 3.2, MIDDLE);
        await cue(says.carry);
        await page.waitForTimeout(500);
        await expectMarksWhole(page, name("carry"));
        await snap(page, info, name("carry"));
        // The shadow, in the lantern's light.
        await run(page, 0.3, await byThePost(page, 80));
        await page.waitForTimeout(900);
        await cue(says.hang);
        expect(await headUnderHud(page)).toBe(false);
        await expectMarksWhole(page, name("found"));
        await snap(page, info, name("found"));
        // Hung: stay in its light.
        const post = await byThePost(page);
        await run(page, 2.4, post);
        expect((await lantern(page)).hung).toBe(true);
        await page.waitForTimeout(500);
        await cue(says.stay);
        await expectMarksWhole(page, name("hung"));
        await expectNoFontFallback(page, name("hung"), { root: "#raid-hud" });
        await snap(page, info, name("hung"));
        // Six seconds of it: Inkpurr is in the light, and was never beaten.
        await run(page, 6, post);
        await expect(
          page.locator("#arena-overlay .story-sheet h2, #arena-overlay h2"),
        ).toContainText(says.ends, { ignoreCase: true });
        await snap(page, info, name("ends"));
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// Knocked loose, it burns down on the ground; with and without Reduce motion.
for (const reduced of [false, true])
  test(`Lights On: the lantern on the ground${reduced ? " (Reduce motion)" : ""}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    try {
      const page = await context.newPage();
      const errors = await openKeeper(page, KEEPER_SIZES[0], "vi", STAGE);
      const tag = reduced ? "reduced" : "motion";
      await page.evaluate(() => (window as any).__keeper.hold());
      await handed(page);
      // Nobody fetches it: the allies sit this one out.
      await page.evaluate(() => (window as any).__keeper.arena.bots.clear());
      await page.evaluate((at) => {
        const k = (window as any).__keeper;
        for (let i = 0; i < 900 && k.arena.raid.story.lantern.held; i++)
          k.step(1 / 30, at);
      }, MIDDLE);
      await run(page, 1.5, { x: 760, y: 760 });
      const down = await lantern(page);
      expect(down.held).toBeUndefined();
      expect(down.outAt).toBeGreaterThan(0);
      await page.waitForTimeout(600);
      expect((await reads(page)).cue).toBe(read("vi").fetch);
      await expectMarksWhole(page, `lights-on-fallen-${tag}`);
      await snap(page, info, `lights-on-fallen-${tag}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
