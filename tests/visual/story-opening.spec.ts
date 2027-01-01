import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import { expectNoFontFallback } from "./font-fallback";
import { openHub, pushUntilBattle, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { briefingReady } from "./story-stage-open";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

/*
 * A stage's own opening (story/openings/): chapter 1's first stage, whose
 * comic wasn't read. Wombolder's line and your reply stand along the
 * court's foot once the briefing is confirmed; the room is told "ready",
 * which starts its clock, only after them, and only once a session.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

/** Its briefing on screen, counting the "ready"s the room is told. */
async function openBriefing(page: Page, lang: Locale) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  const errors = await openHub(page);
  await page.evaluate(async (path) => {
    const w = window as any;
    w.__stage = (await import(/* @vite-ignore */ path)).stageSnapshots("c1-t1");
    w.__room("pvp", { mode: "duel", phase: "briefing" });
    w.__snap = { ...w.__stage.briefing, code: w.__snap.code };
    w.__readies = 0;
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) => {
      if (ev === "story-stage")
        return { ok: true, id: "me", token: "t", code: w.__snap.code };
      if (ev !== "instructions-ready") return reply(ev, data);
      w.__readies++;
      return { ok: true };
    };
  }, "/story-stage-room.ts");
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__storyStage))
    .toBe(true);
  await page.evaluate(() => (window as any).__storyStage.start("c1-t1"));
  await pushUntilBattle(page);
  return errors;
}
const readies = (page: Page) =>
  page.evaluate(() => (window as any).__readies as number);
const ready = async (page: Page) => {
  const button = page.locator("#instructions-ready");
  await briefingReady(page);
  await button.click();
};

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`the opening is said before the clock (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      const errors = await openBriefing(page, lang);
      if (size.island) await setInsets(page, ISLAND);
      await ready(page);
      const strip = page.locator(".story-opening .so-strip");
      await expect(strip).toBeVisible();
      await expect(strip.locator(".so-who")).toHaveText("Wombolder");
      await expect(page.locator("#arena-overlay")).toBeHidden();
      if (size.phone)
        await expect(page.locator(".touch-pad")).toHaveCSS("opacity", "0");
      expect(await readies(page)).toBe(0);
      await settle(page);
      // Ink words on the paper strip, whatever a paragraph's own colour is.
      await expect(strip.locator(".so-line")).toHaveCSS(
        "color",
        await strip.evaluate((el) => getComputedStyle(el).borderTopColor),
      );
      const name = `story-opening-${lang}-${size.name}`;
      expect(
        await layoutProblems(page, {
          phone: size.phone,
          ...(size.island ? { inset: ISLAND } : {}),
        }),
        name,
      ).toEqual([]);
      await expectNoFontFallback(page, name, { root: ".story-opening" });
      await expectMarksWhole(page, name);
      await snap(page, info, name);
      // A tap on the words or the court does nothing; your reply ends it,
      // and the room is told once.
      const said = await strip.locator(".so-line").textContent();
      await strip.locator(".so-line").click();
      await page.mouse.click(size.width / 2, 120);
      await expect(strip.locator(".so-line")).toHaveText(said!);
      expect(await readies(page)).toBe(0);
      await page.waitForTimeout(DOUBLE_TAP_MS);
      await strip.locator("[data-opening=reply]").click();
      await expect(strip).toHaveCount(0);
      await expect.poll(() => readies(page)).toBe(1);
      // The room answers: its clock runs, and nothing of the opening is left.
      await page.evaluate(() => {
        const w = window as any;
        w.__snap = { ...w.__stage.begun, code: w.__snap.code };
        w.__push();
      });
      await expect(page.locator("body")).not.toHaveClass(/story-opening-on/);
      // The stage is first to 2, and the bar says so.
      await expect(page.locator("#round-label")).toHaveText("R1 · BO3");
      if (size.phone)
        await expect(page.locator(".touch-pad")).toHaveCSS("opacity", "1");
      await snap(page, info, `${name}-begun`);
      expect(errors).toEqual([]);
      await page.close();
    });

test("the opening is said once, and goes with its room", async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await openBriefing(page, "en");
  const strip = page.locator(".story-opening .so-strip");
  await ready(page);
  await expect(strip).toBeVisible();
  // The room moved on without it: it goes, and tells nobody.
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "playing";
    w.__push();
  });
  await expect(strip).toHaveCount(0);
  expect(await readies(page)).toBe(0);
  // Back at a briefing it wasn't heard yet: the key says the reply.
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "briefing";
    w.__push();
  });
  await ready(page);
  await expect(strip).toBeVisible();
  await page.waitForTimeout(DOUBLE_TAP_MS);
  await page.keyboard.press("Enter");
  await expect.poll(() => readies(page)).toBe(1);
  // Heard: the next try goes straight in.
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "playing";
    w.__push();
    w.__snap.phase = "briefing";
    w.__push();
  });
  await ready(page);
  await expect.poll(() => readies(page)).toBe(2);
  await expect(strip).toHaveCount(0);
  await page.close();
});
