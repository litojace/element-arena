import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { ONE_BEAT } from "../../packages/shared/src/story/one-beat";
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
 * Chapter 7's Keeper phase, "One Beat" (story/keepers/storm-twins*.ts), in
 * the real raid scene on the real story room (harness/story-keeper-demo.ts):
 * the ribbon brightens to the beat, its pips light and stay in sight, the
 * boss bar counts them, and the twins ring together at the end.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const READS: Record<string, { bar: string; ring: string }> = {
  es: { bar: "A DESTIEMPO", ring: "Los Gemelos suenan juntos." },
  vi: { bar: "LỆCH NHỊP", ring: "Cặp Song Sinh cùng ngân lên." },
};

async function openBeat(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__keeperGame");
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("raid", { boss: "storm-twins" });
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
      "c7-t8",
    );
    w.__keeper.hold();
  });
  return errors;
}

/**
 * On to this long after the beat (before it: negative), the player beside
 * Fizz; with `strikes`, striking it on the beat.
 */
async function toBeat(page: Page, off: number, strikes = false) {
  await page.evaluate(
    ([off, strikes]) => {
      const { arena, me, step } = (window as any).__keeper;
      const { at } = arena.raid.story.beat;
      let struck = !strikes;
      while (arena.time < at + off && arena.phase === "playing") {
        const [fizz] = arena.twins();
        const now = !struck && arena.time >= at - 0.05;
        if (now) struck = true;
        me.hp = 100;
        me.lastInput = {
          ...me.lastInput,
          dx: 0,
          dy: 0,
          aimX: fizz.x,
          aimY: fizz.y,
          basic: now,
        };
        step(1 / 30, { x: fizz.x - 95, y: fizz.y + 30 });
      }
    },
    [off, strikes] as const,
  );
  await page.waitForTimeout(300);
}

const bar = (page: Page) =>
  page.evaluate(() => ({
    title: document.querySelector('[data-hud="title"]')?.textContent ?? "",
    cue: document.querySelector('[data-hud="cue"]')?.textContent ?? "",
    count: document.querySelector(".raid-boss-pct")?.textContent ?? "",
  }));

/** The twins and the pips over Fizz against the raid HUD and the screen (px). */
const inSight = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    const bottom = Math.max(
      ...['[data-hud="cue"]', ".raid-boss-health", ".raid-boss-heading"].map(
        (q) => document.querySelector(q)?.getBoundingClientRect().bottom ?? 0,
      ),
    );
    const view = w.__keeperGame.scene.getScene("arena").cameras.main.worldView;
    const game = document.getElementById("game")!.getBoundingClientRect();
    const scale = game.height / view.height;
    const [fizz, crackle] = w.__keeper.arena.twins();
    // storm-twins-fx.ts, RIBBON_ART.pips: three over Fizz, their rims included.
    const half = { x: 48 + 19, y: 19 };
    const pips = { x: fizz.x, y: fizz.y - 205 };
    const box = {
      left: game.left + (pips.x - half.x - view.x) * scale,
      right: game.left + (pips.x + half.x - view.x) * scale,
      top: game.top + (pips.y - half.y - view.y) * scale,
      bottom: game.top + (pips.y + half.y - view.y) * scale,
    };
    const under = Array.from(
      document.querySelectorAll<HTMLElement>("button, .battle-nameplate"),
    )
      .map((e) => ({
        name: e.className || e.id,
        at: e.getBoundingClientRect(),
      }))
      .filter(
        ({ at }) =>
          at.width > 0 &&
          at.left < box.right &&
          at.right > box.left &&
          at.top < box.bottom &&
          at.bottom > box.top,
      )
      .map((e) => e.name);
    return {
      pipsBelowHud: box.top - bottom,
      pipsOnScreen: box.left > 0 && box.right < innerWidth,
      under,
      twinsInView: [fizz, crackle].every(
        (t: { x: number; y: number }) =>
          t.x > view.x && t.x < view.right && t.y > view.y && t.y < view.bottom,
      ),
    };
  });

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`One Beat: the ribbon, the count and the ring (${lang} at ${size.name})`, async ({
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
        const errors = await openBeat(page, size, lang);
        const shot = (what: string) =>
          snap(page, info, `one-beat-${what}-${lang}-${size.name}`);

        await toBeat(page, -0.7);
        expect((await bar(page)).title).toContain(READS[lang].bar);
        expect((await bar(page)).count).toBe(`0/${ONE_BEAT.beats}`);
        await shot("glow");

        for (let n = 1; n < ONE_BEAT.beats; n++) {
          await toBeat(page, 0.05, true);
          expect((await bar(page)).count).toBe(`${n}/${ONE_BEAT.beats}`);
          const seen = await inSight(page);
          expect(seen.twinsInView, `beat ${n}`).toBe(true);
          expect(seen.pipsBelowHud, `beat ${n}`).toBeGreaterThan(0);
          expect(seen.pipsOnScreen, `beat ${n}`).toBe(true);
          expect(seen.under, `beat ${n}: over the pips`).toEqual([]);
          await shot(`beat-${n}`);
          await toBeat(page, 0.95);
          await shot(`lane-${n}`);
          await toBeat(page, 1.95);
          await shot(`sweep-${n}`);
          await toBeat(page, ONE_BEAT.rest + 0.05);
        }

        await expectMarksWhole(page, `One Beat (${lang})`);
        await toBeat(page, 0.6, true);
        expect((await bar(page)).cue).toContain(READS[lang].ring);
        await shot("ring");
        expect(errors, errors.join("\n")).toHaveLength(0);
      } finally {
        await context.close();
      }
    });

test("One Beat with Reduce motion: the ring round Fizz stays still, and so do the last ones", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    const errors = await openBeat(page, SIZES[1], "en");
    await toBeat(page, -0.7);
    await snap(page, info, "one-beat-reduced-glow");
    for (let n = 1; n < ONE_BEAT.beats; n++) {
      await toBeat(page, 0.05, true);
      await toBeat(page, ONE_BEAT.rest + 0.05);
    }
    await toBeat(page, 0.6, true);
    expect((await bar(page)).cue).toContain("The Twins ring together.");
    await snap(page, info, "one-beat-reduced-ring");
    expect(errors, errors.join("\n")).toHaveLength(0);
  } finally {
    await context.close();
  }
});
