import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { storyC5 as en } from "../../apps/client/src/i18n/areas/story/c5-en";
import es from "../../apps/client/src/i18n/areas/story/c5-es";
import ja from "../../apps/client/src/i18n/areas/story/c5-ja";
import ko from "../../apps/client/src/i18n/areas/story/c5-ko";
import vi from "../../apps/client/src/i18n/areas/story/c5-vi";
import zh from "../../apps/client/src/i18n/areas/story/c5-zh-Hans";
import { GRAY_IS_A_COLOR as G } from "../../packages/shared/src/story/gray-is-a-color";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { expectNoFontFallback } from "./font-fallback";
import {
  type Made,
  countTextures,
  instrument,
  label,
  ownFile,
} from "./made-in-fight";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * Chapter 5's Keeper phase, "Gray Is a Color" (story/keepers/prismell*.ts),
 * in the real raid scene on the real story room (harness/
 * story-keeper-demo.ts): the bar reads SHINING and counts panes, the green
 * arrow points at your ring until you stand in it, the light runs to the
 * glass, the Glare's eye opens clear of the window and of you, and the
 * seventh pane ends it. Nothing is made or fetched while it runs.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const WORDS: Record<Locale, Partial<Record<keyof typeof en, string>>> = {
  en,
  es,
  vi,
  "zh-Hans": zh,
  ja,
  ko,
};
/** What the bar and the callout say in a language. */
const READS = (lang: Locale) => ({
  bar: WORDS[lang]["story.keeper.shining"]!.split("·")[1]!.trim(),
  opens: WORDS[lang]["story.line.c5WontDim"]!,
  dims: WORDS[lang]["story.line.c5Dims"]!,
});
/** Out of your ring, south of it. */
const AWAY = { x: 960, y: 690 };

async function openPhase(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await instrument(page, "__keeperGame");
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("raid", { boss: "prismatail" });
    // The harness starts the raid already in play (story-keeper-phase.spec.ts).
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // Its raid is in play from the start, not behind a loading screen: the
  // boss's pictures for the end may still be on their way on a slow machine.
  await expect
    .poll(
      () =>
        page
          .locator(".rx-boss")
          .evaluateAll((all) =>
            (all as HTMLImageElement[]).map((image) => image.complete),
          ),
      { timeout: 60_000 },
    )
    .toEqual([true, true]);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(async () => {
    const w = window as any;
    const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
    w.__keeper = createStoryKeeperDemo(
      (w.__raidArena?.serial ?? 0) + 1000,
      "c5-t8",
    );
    w.__keeper.hold();
  });
  return errors;
}

/**
 * Play on until `stop` says so (at most `most` s), you at `at`, looking at
 * the glass, or away from it while a Glare winds up; out of every lane.
 */
async function play(
  page: Page,
  stop: "never" | "glare" | "lances" | "won" | "over",
  most: number,
  at: { x: number; y: number } = G.ring,
) {
  const reached = await page.evaluate(
    ([stop, most, at, ring, glass]) => {
      const { arena, me, step } = (window as any).__keeper;
      const kind = (k: string) =>
        arena.raid.warnings.filter((w: any) => w.kind === k);
      const late = (w: any) =>
        w && arena.time > w.startedAt + (w.at - w.startedAt) * 0.7;
      const done = () =>
        stop === "glare"
          ? late(kind("glare")[0])
          : stop === "lances"
            ? late(kind("prism-lance")[0])
            : stop === "won"
              ? arena.raid.story?.glass?.wonAt !== undefined
              : stop === "over"
                ? arena.phase === "finished"
                : false;
      const clear = (p: { x: number; y: number }) =>
        kind("prism-lance").every((w: any) => {
          const dx = w.tx - w.x,
            dy = w.ty - w.y,
            k = ((p.x - w.x) * dx + (p.y - w.y) * dy) / (dx * dx + dy * dy);
          return Math.hypot(p.x - w.x - dx * k, p.y - w.y - dy * k) > 53;
        });
      for (let t = 0; t < most; t += 1 / 30) {
        if (done()) return true;
        let spot = at;
        // The nearest spot in the ring clear of every lane.
        for (let r = 0; at.x === ring.x && !clear(spot) && r <= 60; r += 4)
          for (let i = 0; i < 24 && !clear(spot); i++)
            spot = {
              x: ring.x + Math.cos((i / 12) * Math.PI) * r,
              y: ring.y + Math.sin((i / 12) * Math.PI) * r,
            };
        const aim = kind("glare").length ? { x: spot.x, y: 2000 } : glass;
        me.lastInput = { ...me.lastInput, aimX: aim.x, aimY: aim.y };
        me.angle = Math.atan2(aim.y - spot.y, aim.x - spot.x);
        step(1 / 30, spot);
      }
      return stop === "never";
    },
    [stop, most, at, G.ring, G.glass] as const,
  );
  expect(reached, `${stop} within ${most} s`).toBe(true);
  await page.waitForTimeout(1100);
}

/** The HUD's words, the arrow, and what of the phase sits under the HUD. */
const reads = (page: Page) =>
  page.evaluate(
    ([glass, ring]) => {
      const w = window as any;
      const text = (q: string) => document.querySelector(q)?.textContent ?? "";
      const cue = document.querySelector<HTMLElement>('[data-hud="cue"]')!;
      const mark = document.querySelector<HTMLElement>(".answer-bearing");
      const v = w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
        game = document.getElementById("game")!.getBoundingClientRect();
      const y = (at: number) =>
        game.top + ((at - v.y) / v.height) * game.height;
      const bottom = Math.max(
        ...['[data-hud="cue"]', ".raid-boss-health"].map(
          (q) => document.querySelector(q)!.getBoundingClientRect().bottom,
        ),
      );
      return {
        title: text('[data-hud="title"]'),
        count: text(".raid-boss-pct"),
        cue: cue.textContent,
        cueCut: cue.scrollWidth > cue.clientWidth + 1,
        arrow: !!mark && !mark.hidden,
        // The top of the panes, and your ring, below the HUD and on screen.
        paneUnder: Math.round(bottom - y(glass.y - 162)),
        ringBelow: y(ring.y + ring.radius) < game.bottom,
      };
    },
    [G.glass, G.ring] as const,
  );

/**
 * Every size in the two longest languages, the smallest in the others, and
 * once on Low with Reduce motion on.
 */
const RUNS = (Object.keys(WORDS) as Locale[]).flatMap((lang) => [
  ...(lang === "es" || lang === "vi" ? SIZES : SIZES.slice(0, 1)).map(
    (size) => ({ lang, size, calm: false }),
  ),
  ...(lang === "vi" ? [{ lang, size: SIZES[0]!, calm: true }] : []),
]);
for (const { lang, size, calm } of RUNS) {
  const name = `${lang}-${size.name}${calm ? "-calm" : ""}`;
  test(`Gray Is a Color: the ring, the light and the seven panes (${lang} at ${size.name}${calm ? ", Low, Reduce motion" : ""})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
      reducedMotion: calm ? "reduce" : "no-preference",
    });
    const shot = (what: string) => `story-gray-${what}-${name}`;
    try {
      const page = await context.newPage();
      if (calm)
        await page.addInitScript(() =>
          localStorage.setItem("ea-graphics", "low"),
        );
      const errors = await openPhase(page, size, lang);
      // It waits for you, and the arrow says where.
      await play(page, "never", 4, AWAY);
      let r = await reads(page);
      expect(r.title).toContain(READS(lang).bar);
      expect(r).toMatchObject({
        cue: READS(lang).opens,
        cueCut: false,
        count: "0/7",
        arrow: true,
      });
      await expectMarksWhole(page, shot("waits"));
      await expectNoFontFallback(page, shot("waits"), { root: "#raid-hud" });
      await snap(page, info, shot("waits"));
      // From here to its end the phase makes and fetches nothing.
      await countTextures(page, "__keeperGame");
      // The light on the glass: panes fill.
      await play(page, "never", 1.9);
      // The room holds still here; a slow renderer's HUD gets there later.
      await expect
        .poll(() => reads(page), { timeout: 15_000 })
        .toMatchObject({ count: "1/7", arrow: false });
      r = await reads(page);
      expect(r.paneUnder).toBeLessThanOrEqual(0);
      expect(r.ringBelow).toBe(true);
      await snap(page, info, shot("holds"));
      await play(page, "glare", 6);
      await snap(page, info, shot("glare"));
      await play(page, "lances", 6);
      await snap(page, info, shot("lances"));
      await play(page, "won", 30);
      await play(page, "never", 2.2);
      expect(await reads(page)).toMatchObject({ count: "7/7" });
      await snap(page, info, shot("rainbow"));
      await play(page, "over", 4);
      expect((await reads(page)).cue).toBe(READS(lang).dims);
      const made = await page.evaluate(() => (window as any).__made as Made);
      expect(
        made.textures.filter((k) => !label(k)),
        `textures made in the phase (${made.from.join(" | ")})`,
      ).toEqual([]);
      expect(made.reads, "canvas read-backs in the phase").toEqual([]);
      expect(made.fetched.filter(ownFile), "files fetched").toEqual([]);
      expect(made.decodes, "audio decoded in the phase").toBe(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
