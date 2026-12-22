import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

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

/** `lastPage`: panel 17's page made ready behind it, as its stage will. */
async function openTussle(
  page: Page,
  size: (typeof SIZES)[number],
  lastPage = false,
) {
  await page.addInitScript(
    (id) => localStorage.setItem("ea-locale", id),
    size.lang,
  );
  await exposeBattleGame(page, "__floorGame");
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("raid", { boss: "grumblecrag" });
    // The harness starts the raid already in play, where the server
    // refuses the Lobby fighter the client sends on entering ("browse").
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if ("island" in size) await setInsets(page, ISLAND);
  await page.evaluate(async (lastPage) => {
    const w = window as any;
    const demo = await import("/story-floor-demo.ts");
    if (lastPage) await demo.prepareLastPage("voltkit");
    w.__floor = demo.createFloorDemo((w.__raidArena?.serial ?? 0) + 1000);
    w.__floor.snapshot();
  }, lastPage);
  return errors;
}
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
/** What the room has made and fetched so far: none of it in the fight. */
const made = (page: Page) =>
  page.evaluate(() => ({
    textures: Object.keys((window as any).__floorGame.textures.list)
      // A floating number ("-1") is a label's own canvas, as in every fight.
      .filter((key) => !/^[0-9a-f-]{36}$/.test(key))
      .sort(),
    fetched: performance
      .getEntriesByType("resource")
      .map((entry) => entry.name)
      .filter((name) => /\.(webp|png|svg|mp3|ogg|m4a|wav)(\?|$)/.test(name)),
  }));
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
      await expect(comic.locator(".sc-sound.is-sung")).toHaveText("ĐÔ!");
      await expect(page.locator(".story-word.is-note")).toHaveCount(0);
      await expect(comic.locator(".sc-panel.is-shown")).toHaveCount(1);
      await page.waitForTimeout(600);
      await snap(page, info, `tussle-page-${reducedMotion}`);
      await expectMarksWhole(page, "the last note's page");
      expect(errors).toEqual([]);
    });
  });
