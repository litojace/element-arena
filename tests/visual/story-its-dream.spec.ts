import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { SOMNARA } from "../../packages/shared/src/raid";
import { ITS_DREAM } from "../../packages/shared/src/story/its-dream";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { expectNoFontFallback } from "./font-fallback";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * Chapter 4's Keeper phase, "Its Dream" (story/keepers/snoozaku*.ts), in the
 * real raid scene on the real story room (harness/story-keeper-demo.ts):
 * the Dreamer's strip shows three runes and the mochi, whole and in the
 * middle; the bar counts the steps; and the mochi ends it, awake.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const READS: Record<string, { bar: string; wakes: string }> = {
  es: { bar: "SOÑANDO", wakes: "Snoozaku despierta." },
  vi: { bar: "ĐANG MƠ", wakes: "Snoozaku tỉnh giấc." },
};
/** Clear of every pad and of the mortar. */
const AWAY = { x: 800, y: 640 };

async function openDream(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__keeperGame");
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("raid", { boss: "somnara" });
    // The harness starts the raid already in play (story-keeper-phase.spec.ts).
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(async () => {
    const w = window as any;
    const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
    w.__keeper = createStoryKeeperDemo(
      (w.__raidArena?.serial ?? 0) + 1000,
      "c4-t8",
    );
    w.__keeper.hold();
  });
  return errors;
}

/** Everyone stands at a place for a moment, unhurt. */
async function standAt(
  page: Page,
  at: { x: number; y: number },
  seconds: number,
) {
  await page.evaluate(
    ([at, seconds]) => {
      const { arena, step } = (window as any).__keeper;
      for (let t = 0; t < seconds; t += 0.05) {
        for (const p of arena.players)
          if (!p.echo && !p.raidBoss)
            Object.assign(p, at, { hp: p.maxHp ?? 100 });
        arena.raid.drowsy = {};
        step(0.05, at);
      }
    },
    [at, seconds] as const,
  );
  await page.waitForTimeout(250);
}

const strip = (page: Page) =>
  page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>("#raid-dream-panel")!;
    const box = panel.getBoundingClientRect(),
      frame = panel.parentElement!.getBoundingClientRect();
    const signs = [...panel.querySelectorAll<HTMLElement>("[data-rune]")];
    return {
      shown: !panel.hidden && box.width > 0,
      offCentre: Math.abs(
        (box.left + box.right) / 2 - (frame.left + frame.right) / 2,
      ),
      signs: signs.map((s) => s.dataset.rune),
      small: signs.some((s) => s.getBoundingClientRect().width < 20),
      calls: panel.querySelectorAll("button").length,
      underHud: ['[data-hud="cue"]', ".raid-boss-health"].some((q) => {
        const b = document.querySelector(q)!.getBoundingClientRect();
        return b.bottom > box.top + 1;
      }),
      seconds: panel.querySelector("[data-dream-seconds]")?.textContent,
    };
  });
const bar = (page: Page) =>
  page.evaluate(() => ({
    title: document.querySelector('[data-hud="title"]')?.textContent ?? "",
    cue: document.querySelector('[data-hud="cue"]')?.textContent ?? "",
    count: document.querySelector(".raid-boss-pct")?.textContent ?? "",
  }));

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`Its Dream: the strip, the count and the mochi (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openDream(page, size, lang);
        await standAt(page, AWAY, 1.1);
        await page.waitForTimeout(1200);
        expect((await bar(page)).title).toContain(READS[lang].bar);
        const seen = await strip(page);
        expect(seen).toMatchObject({
          shown: true,
          small: false,
          calls: 0,
          underHud: false,
        });
        expect(seen.offCentre).toBeLessThan(2);
        expect(seen.signs).toHaveLength(ITS_DREAM.runes + 1);
        expect(seen.signs.at(-1)).toBe("mochi");
        await expectMarksWhole(page, `its-dream-${lang}-${size.name}`);
        await expectNoFontFallback(page, `its-dream-${lang}-${size.name}`);
        await snap(page, info, `story-its-dream-${lang}-${size.name}`);
        for (const [i, rune] of seen.signs.slice(0, -1).entries()) {
          await standAt(
            page,
            SOMNARA.pads.find((p) => p.rune === rune)!,
            0.1,
          );
          expect((await bar(page)).count).toBe(`${i + 1}/4`);
        }
        await standAt(page, ITS_DREAM.mortar, 0.1);
        expect(await bar(page)).toMatchObject({
          cue: READS[lang].wakes,
          count: "4/4",
        });
        await snap(page, info, `story-its-dream-wakes-${lang}-${size.name}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
