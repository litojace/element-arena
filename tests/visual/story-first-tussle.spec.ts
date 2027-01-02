import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { madeAndFetched as made, openFloorRoom } from "./story-floor-room";

/*
 * First Tussle (docs/story/finale.md, "T5") in the real battle scene, on
 * the real story room (harness/story-floor-demo.ts): Fawnfare trots to your
 * side and lands its hit; everything holds; the eighth button alone is lit,
 * and pressing it, on a phone or a keyboard, sounds the note.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true, lang: "vi" },
  { name: "844x390", width: 844, height: 390, phone: true, lang: "es" },
  {
    name: "852x393",
    width: 852,
    height: 393,
    phone: true,
    lang: "ja",
    island: true,
  },
  { name: "desktop", width: 1440, height: 900, phone: false, lang: "en" },
] as const;
const DO: Partial<Record<Locale, string>> = {
  en: "DO",
  vi: "ĐÔ",
  es: "DO",
  ja: "ド",
};

const openTussle = (
  page: Page,
  size: (typeof SIZES)[number],
  lastPage = false,
) => openFloorRoom(page, size, { scene: "tussle", lastPage });
const step = (page: Page) =>
  page.evaluate(
    () => (window as any).__floor.arena.snapshot().story.tussle.step as string,
  );
/** Run the room on until `wanted` begins, then a few drawn frames. */
async function runTo(page: Page, wanted: string, more = 0) {
  await page.evaluate(
    ([wanted, more]) => {
      const f = (window as any).__floor;
      for (let i = 0; i < 600; i++) {
        if (f.arena.snapshot().story.tussle.step === wanted) break;
        f.step(1 / 30);
      }
      if (more) f.step(more);
    },
    [wanted, more] as const,
  );
  expect(await step(page)).toBe(wanted);
  await page.waitForTimeout(400);
}
/** Let the room run by itself, taking the game's own input. */
const playLive = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    w.__emit = (event: string, data: any) => {
      if (event === "input") w.__floor.arena.submit(w.__floor.me, data);
    };
    w.__stopPlay = w.__floor.play();
  });
/** The visible buttons of the row in use, each with its word and its light. */
function buttons(page: Page, phone: boolean) {
  return page.evaluate((phone) => {
    const row = phone
      ? ".touch-buttons button:not([data-aim])"
      : "#abilities > *";
    return Array.from(document.querySelectorAll<HTMLElement>(row))
      .filter((e) => e.getClientRects().length > 0)
      .map((e) => {
        const box = e.getBoundingClientRect();
        return {
          what: e.dataset.skill ?? e.dataset.action ?? (e.id || e.className),
          word: e.dataset.note ?? "",
          disabled: (e as HTMLButtonElement).disabled ?? false,
          opacity: Number(getComputedStyle(e).opacity),
          size: Math.min(box.width, box.height),
        };
      });
  }, phone);
}

for (const size of SIZES)
  test.describe(size.name, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      hasTouch: size.phone,
      isMobile: size.phone,
    });
    test(`the last note is yours to sound (${size.lang})`, async ({
      page,
    }, info) => {
      const errors = await openTussle(page, size);
      const eighth = size.phone ? "3" : "ability-3";
      await runTo(page, "trot", 0.6);
      await snap(page, info, `tussle-trot-${size.name}`);
      const before = await made(page);
      const notes = page.locator("#raid-hud .story-note");
      await expect(notes).toHaveCount(8);
      await expect(notes.last()).toHaveText("?");
      const rowAtFirst = await page
        .locator("#raid-hud .story-notes")
        .boundingBox();
      let row = await buttons(page, size.phone);
      // The skills rest: their buttons are gone, the eighth is a "?".
      expect(row).toHaveLength(4);
      expect(row.find((b) => b.what === eighth)).toMatchObject({ word: "?" });
      // Fawnfare is no teammate to keep alive: no health bar for it.
      await expect(page.locator("#raid-party")).toBeHidden();

      await runTo(page, "bonk", 0.6);
      await snap(page, info, `tussle-bonk-${size.name}`);
      row = await buttons(page, size.phone);
      const lit = row.filter((b) => b.opacity > 0.9);
      expect(lit).toHaveLength(1);
      expect(lit[0]).toMatchObject({
        what: eighth,
        word: DO[size.lang],
        disabled: false,
      });
      expect(lit[0].size).toBeGreaterThanOrEqual(44);

      // A real press, through the game's own input, sounds it.
      await playLive(page);
      if (size.phone)
        await page.locator(".touch-buttons button.touch-ultimate").tap();
      else await page.keyboard.press("f");
      await expect.poll(() => step(page), { timeout: 5000 }).toBe("note");
      await page.waitForTimeout(500);
      await snap(page, info, `tussle-note-${size.name}`);
      await expect(notes.last()).toHaveText(DO[size.lang]!);
      // Its name had its room from the start: the row hasn't moved.
      expect(
        await page.locator("#raid-hud .story-notes").boundingBox(),
      ).toEqual(rowAtFirst);
      expect(await made(page)).toEqual(before);
      await page.evaluate(() => (window as any).__stopPlay());
      await expectMarksWhole(page, `First Tussle ${size.name}`);
      expect(errors).toEqual([]);
    });
  });

/*
 * With panel 17's page ready, that press opens it: out of the light where
 * the two touch, and never a page turned by the same finger.
 */
for (const reducedMotion of ["no-preference", "reduce"] as const)
  test.describe(`into its page, motion ${reducedMotion}`, () => {
    test.use({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
    });
    test("the press opens panel 17, once", async ({ page }, info) => {
      await page.emulateMedia({ reducedMotion });
      const size = { ...SIZES[0], width: 844, height: 390 } as never;
      const errors = await openTussle(page, size, true);
      const comic = page.locator(".story-comic");
      await runTo(page, "bonk", 0.6);
      await expect(comic).toHaveCount(0);
      await playLive(page);
      const button = page.locator(".touch-buttons button.touch-ultimate");
      const box = (await button.boundingBox())!;
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      await page.touchscreen.tap(x, y);
      // The same finger, again: the light takes it.
      await page.touchscreen.tap(x, y);
      await expect(comic).toBeVisible();
      await expect(page.locator(".touch-light")).toHaveCount(0);
      // Its own lettering, in the player's language, and not the room's.
      const sung = comic.locator(".sc-sound.is-sung");
      await expect(sung).toContainText("ĐÔ!");
      // It swells in from half its size: measured once it has landed.
      await sung.evaluate((node) =>
        Promise.all(node.getAnimations().map((swell) => swell.finished)),
      );
      // Its ink edge: under the letters themselves, round at every corner.
      const edge = await sung.evaluate((node) => {
        const text = node.querySelector<SVGTextElement>(".letter-edge text")!;
        const letters = document.createRange();
        letters.selectNodeContents(node.lastChild!);
        const wide = letters.getBoundingClientRect().width;
        return {
          join: getComputedStyle(text).strokeLinejoin,
          words: text.textContent === node.lastChild!.textContent,
          long: text.getComputedTextLength() / wide,
        };
      });
      expect(edge).toMatchObject({ join: "round", words: true });
      expect(edge.long).toBeGreaterThan(0.85);
      expect(edge.long).toBeLessThan(1.1);
      await expect(page.locator(".story-word.is-note")).toHaveCount(0);
      await expect(comic.locator(".sc-panel.is-shown")).toHaveCount(1);
      await page.waitForTimeout(600);
      await snap(page, info, `tussle-page-${reducedMotion}`);
      await expectMarksWhole(page, "the last note's page");
      expect(errors).toEqual([]);
    });
  });

/*
 * What follows: the pages, that evening, and only then the results (finale.md,
 * "Panel 22"). Skipped, the results come straight after; played again, the
 * note goes to them itself.
 */
test.describe("after the note", () => {
  test.use({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  const PHONE = { ...SIZES[0], width: 844, height: 390 } as never;
  const comic = (page: Page) => page.locator(".story-comic");
  const sheet = (page: Page) => page.locator("#arena-overlay .rx");
  /** Bump back, and let the room run to its end. */
  async function bumpBack(page: Page) {
    await runTo(page, "bonk", 0.6);
    await playLive(page);
    await page.locator(".touch-buttons button.touch-ultimate").tap();
  }
  const finished = (page: Page) =>
    expect
      .poll(() =>
        page.evaluate(() => (window as any).__floor.arena.phase as string),
      )
      .toBe("finished");
  const read = (page: Page) =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("ea-story-comics-read") ?? "[]"),
    );

  test("the results wait for the last page read", async ({ page }) => {
    // A fight and two comics read to their ends: up to 78 s on CI, and out of
    // the suite's 90 s on a slow runner (#2113).
    test.setTimeout(180_000);
    const errors = await openTussle(page, PHONE, true);
    await bumpBack(page);
    await expect(comic(page)).toHaveAttribute("data-page", "note");
    await finished(page);
    await page.waitForTimeout(1500);
    await expect(sheet(page)).toHaveCount(0);
    // To its last page, and on into the evening.
    const steps = async (until: () => Promise<boolean>) => {
      for (let i = 0; i < 80 && !(await until()); i++) {
        const reply = page.locator(".sc-replies:not([hidden]) .sc-reply");
        if (await reply.count()) await reply.first().click();
        else await page.keyboard.press("ArrowRight");
        await page.waitForTimeout(60);
      }
    };
    const evening = () =>
      page.locator('.story-comic[data-page="eight-jets"]').isVisible();
    await steps(async () => (await read(page)).includes("c8.bump"));
    await expect.poll(evening, { timeout: 60_000 }).toBe(true);
    await expect(sheet(page)).toHaveCount(0);
    await steps(async () => (await read(page)).includes("c8.evening"));
    await expect(sheet(page)).toBeVisible();
    await expect(comic(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("skipped, they come at once, and the evening waits on the map", async ({
    page,
  }) => {
    const errors = await openTussle(page, PHONE, true);
    await bumpBack(page);
    await expect(comic(page)).toBeVisible();
    await expect(page.locator(".touch-light")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(comic(page)).toHaveCount(0);
    await finished(page);
    await expect(sheet(page)).toBeVisible();
    expect(await read(page)).toEqual(["c8.bump"]);
    expect(errors).toEqual([]);
  });

  test("played again, the note goes to them itself", async ({ page }) => {
    await openTussle(page, PHONE);
    await bumpBack(page);
    await finished(page);
    await expect(sheet(page)).toBeVisible();
    await expect(comic(page)).toHaveCount(0);
  });
});
