import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { storyC1 } from "../../apps/client/src/i18n/areas/story/c1-en";
import esWords from "../../apps/client/src/i18n/areas/story/c1-es";
import viWords from "../../apps/client/src/i18n/areas/story/c1-vi";
import { storyStage } from "../../packages/shared/src/story/catalog";
import { payoutOf, stageRef } from "../../packages/shared/src/story/rewards";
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
 * Chapter 1's Keeper phase, "Hold the Mountain" (story/keeper-phase.ts),
 * in the real raid scene, on the real story room: the server's Keeper
 * stage (c1-t8) runs in the page (harness/story-keeper-demo.ts). Cragmuff
 * holds at the north wall, its bar reads HOLDING, the allies sit in the
 * circle (three pips lit: theirs and the boss's own), and after two goes
 * without you the green answer arrow points at it, on every screen.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
/** Where you stand, out of the circle: the court's south-east. */
const AWAY = { x: 1250, y: 700 };
/** The bar's title while it holds, by language. */
const HOLDING = { en: "HOLDING", es: "SOSTENIENDO", vi: "ĐANG GẮNG ĐỠ" };
/** The story's own words, by language: a new wording needs no change here. */
const WORDS = { en: storyC1, es: esWords, vi: viWords };
/**
 * What each language's bar and callout read: the allies' nudge after one go
 * without you (Terradon), then after two (Wombolder).
 */
const wordsFor = (lang: keyof typeof WORDS) => ({
  holding: HOLDING[lang],
  again: WORDS[lang]["story.line.roomForOne"],
  againTwice: WORDS[lang]["story.line.comingOrWhat"],
});

/** The raid scene, then the Keeper's story room in its place. */
async function openKeeper(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
  { boss, stage } = { boss: "grumblecrag", stage: "c1-t8" },
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__keeperGame");
  const errors = await openHub(page);
  await page.evaluate((boss) => {
    const w = window as any;
    w.__room("raid", { boss });
    // The harness starts the raid already in play, where the server
    // refuses the Lobby fighter the client sends on entering ("browse").
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  }, boss);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(async (stage) => {
    const w = window as any;
    const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
    w.__keeper = createStoryKeeperDemo(
      (w.__raidArena?.serial ?? 0) + 1000,
      stage,
    );
    w.__keeper.snapshot();
  }, stage);
  return errors;
}

/** Run the room on, a few drawn frames after. */
async function run(page: Page, seconds: number, at?: { x: number; y: number }) {
  await page.evaluate(
    ([seconds, at]) => (window as any).__keeper.step(seconds, at),
    [seconds, at] as const,
  );
  await page.waitForTimeout(300);
}

/** Into the phase, then `goes` landings without you, the next circle up with both allies in it. */
async function toGoes(page: Page, goes: number) {
  await page.evaluate(() => (window as any).__keeper.hold());
  const state = () =>
    page.evaluate(() => {
      const a = (window as any).__keeper.arena;
      const w = a.raid.warnings.find((q: any) => q.kind === "share");
      return {
        tries: a.raid.story?.tries ?? 0,
        circle: !!w,
        sharers: w?.sharers ?? 0,
        holding: !!a.raid.story?.holding,
      };
    });
  expect((await state()).holding).toBe(true);
  for (let i = 0; i < 400; i++) {
    const s = await state();
    if (s.tries >= goes && s.circle && s.sharers >= 2) break;
    await page.evaluate((at) => (window as any).__keeper.step(0.25, at), AWAY);
  }
  const s = await state();
  expect(s).toMatchObject({ tries: goes, circle: true, sharers: 2 });
  await run(page, 0.1, AWAY);
}

/**
 * What of the phase's cluster sits under the raid HUD (its title, bar and
 * callout row): the allies' plates, Cragmuff's head (about 120 world px
 * above its feet) and the circle's pips. LEAD's review, 19 Dec: at the
 * north wall they did.
 */
function underHud(page: Page) {
  return page.evaluate(() => {
    const w = window as any;
    const hud = ['[data-hud="cue"]', ".raid-boss-health", ".raid-boss-heading"]
      .map((q) => document.querySelector<HTMLElement>(q))
      .filter((e): e is HTMLElement => !!e)
      .map((e) => e.getBoundingClientRect());
    const bottom = Math.max(...hud.map((b) => b.bottom));
    const plates = Array.from(
      document.querySelectorAll<HTMLElement>(".battle-nameplate"),
    )
      .filter((e) => e.dataset.fighter !== "me" && !e.hidden)
      .map((e) => ({
        id: e.dataset.fighter,
        top: e.getBoundingClientRect().top,
      }))
      .filter((p) => p.top < bottom);
    const k = w.__keeper.arena,
      boss = k.boss(),
      v = w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
      game = document.getElementById("game")!.getBoundingClientRect();
    const toScreen = (x: number, y: number) => ({
      x: game.left + ((x - v.x) / v.width) * game.width,
      y: game.top + ((y - v.y) / v.height) * game.height,
    });
    const head = toScreen(boss.x, boss.y - 120).y;
    // The circle's pips (raid-ui.ts: 6 px discs 18 apart, 16 over the
    // circle) against the words of the callout, the bar and the title.
    const cue = document.querySelector<HTMLElement>('[data-hud="cue"]')!;
    const words = document.createRange();
    words.selectNodeContents(cue);
    const boxes = [
      words.getBoundingClientRect(),
      ...[".raid-boss-health", ".raid-boss-heading"].map((q) =>
        document.querySelector<HTMLElement>(q)!.getBoundingClientRect(),
      ),
    ];
    const w0 = k.raid.warnings.find((q: any) => q.kind === "share");
    const pipsOnHud = !w0
      ? []
      : [0, 1, 2, 3]
          .map((i) => toScreen(w0.x - 27 + i * 18, w0.y - w0.radius - 16))
          .filter((p) =>
            boxes.some(
              (b) =>
                p.x + 4 > b.left &&
                p.x - 4 < b.right &&
                p.y + 4 > b.top &&
                p.y - 4 < b.bottom,
            ),
          );
    return { bottom, plates, headUnder: head < bottom, pipsOnHud };
  });
}

/** What the HUD and the arrow show. */
function reads(page: Page) {
  return page.evaluate(() => {
    const text = (sel: string) =>
      document.querySelector<HTMLElement>(sel)?.textContent ?? "";
    const cue = document.querySelector<HTMLElement>('[data-hud="cue"]');
    const mark = document.querySelector<HTMLElement>(".answer-bearing");
    return {
      title: text('[data-hud="title"]'),
      cue: cue?.textContent ?? "",
      cueCut: cue ? cue.scrollWidth > cue.clientWidth + 1 : true,
      arrow: mark
        ? {
            shown: !mark.hidden,
            opacity: Number(getComputedStyle(mark).opacity),
            color: getComputedStyle(mark.querySelector("span")!, "::before")
              .borderLeftColor,
            // Which way it points, and the way from it to the circle.
            ...(() => {
              const arrow = mark.querySelector("span")!,
                m = new DOMMatrix(getComputedStyle(arrow).transform),
                r = arrow.getBoundingClientRect();
              const w = window as any,
                k = w.__keeper.arena,
                circle = k.raid.warnings.find((q: any) => q.kind === "share");
              const v =
                  w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
                game = document.getElementById("game")!.getBoundingClientRect();
              if (!circle) return { turned: 0, toCircle: 0 };
              const cx = game.left + ((circle.x - v.x) / v.width) * game.width,
                cy = game.top + ((circle.y - v.y) / v.height) * game.height;
              return {
                turned: Math.atan2(m.b, m.a),
                toCircle: Math.atan2(
                  cy - (r.top + r.height / 2),
                  cx - (r.left + r.width / 2),
                ),
              };
            })(),
          }
        : null,
    };
  });
}

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`Hold the Mountain: HOLDING, the pips and the answer arrow (${lang} at ${size.name})`, async ({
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
        const errors = await openKeeper(page, size, lang);
        // One go without you: no arrow yet (the allies look at you).
        await toGoes(page, 1);
        let r = await reads(page);
        expect(r.title).toContain(wordsFor(lang).holding);
        expect(r.cue).toBe(wordsFor(lang).again);
        expect(r.arrow?.shown ?? false).toBe(false);
        await snap(page, info, `story-keeper-1-${lang}-${size.name}`);
        // Two goes: the green arrow points at the circle, on every screen.
        await toGoes(page, 2);
        await expect
          .poll(async () => (await reads(page)).arrow?.opacity ?? 0)
          .toBe(1);
        r = await reads(page);
        expect(r.cue).toBe(wordsFor(lang).againTwice);
        expect(r.arrow).toMatchObject({
          shown: true,
          color: "rgb(62, 224, 122)",
        });
        // It points at the circle.
        const off = r.arrow!.turned - r.arrow!.toCircle;
        expect(Math.abs(Math.atan2(Math.sin(off), Math.cos(off)))).toBeLessThan(
          0.15,
        );
        expect(r.cueCut).toBe(false);
        // The cluster stands clear of the HUD: no plate, and not its head.
        expect(await underHud(page)).toMatchObject({
          plates: [],
          headUnder: false,
          pipsOnHud: [],
        });
        await expectMarksWhole(page, `story-keeper-2-${lang}-${size.name}`);
        await expectNoFontFallback(
          page,
          `story-keeper-2-${lang}-${size.name}`,
          {
            root: "#raid-hud",
          },
        );
        await snap(page, info, `story-keeper-2-${lang}-${size.name}`);
        // You walk in: the arrow fades, it lands split four ways, and the
        // stage is won.
        await page.evaluate(() => {
          const k = (window as any).__keeper,
            boss = k.arena.boss();
          Object.assign(k.me, { x: boss.x, y: boss.y + 120 });
          k.snapshot();
        });
        await expect
          .poll(async () => (await reads(page)).arrow?.shown ?? false)
          .toBe(false);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

/** The count a phase of chapters 2–7 keeps (phase-goes.ts), as its bar shows it. */
function countBar(page: Page) {
  return page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>(".raid-boss-health")!;
    const fill = bar.querySelector<HTMLElement>(".raid-boss-fill")!;
    const label = bar.querySelector<HTMLElement>(".raid-boss-pct")!;
    const box = bar.getBoundingClientRect(),
      words = document.createRange();
    words.selectNodeContents(label);
    const text = words.getBoundingClientRect();
    return {
      label: label.textContent,
      says: bar.getAttribute("aria-valuetext"),
      filled: fill.getBoundingClientRect().width / bar.clientWidth,
      color: getComputedStyle(fill).backgroundColor,
      marks: bar.querySelectorAll(".raid-health-mark").length,
      stagger:
        !!document.querySelector<HTMLElement>(".raid-stagger")?.offsetHeight,
      inside: text.left >= box.left && text.right <= box.right,
      offCentre: Math.abs(
        (text.top + text.bottom) / 2 - (box.top + box.bottom) / 2,
      ),
    };
  });
}

for (const size of SIZES)
  test(`a phase that counts fills the bar with its count (vi at ${size.name})`, async ({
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
      const errors = await openKeeper(page, size, "vi");
      await toGoes(page, 0);
      for (const done of [0, 4, 9]) {
        await page.evaluate((done) => {
          const k = (window as any).__keeper;
          Object.assign(k.arena.raid.story, { done, of: 9 });
          k.snapshot();
        }, done);
        await expect
          .poll(async () => (await countBar(page)).filled)
          .toBeCloseTo(done / 9, 1);
        const bar = await countBar(page);
        expect(bar).toMatchObject({
          label: `${done}/9`,
          says: `${done}/9`,
          color: "rgb(62, 224, 122)",
          marks: 0,
          stagger: false,
          inside: true,
        });
        expect(bar.offCentre).toBeLessThanOrEqual(2);
        const name = `story-keeper-count-${done}-${size.name}`;
        await expectMarksWhole(page, name);
        await snap(page, info, name);
      }
      await expectNoFontFallback(page, `story-keeper-count-${size.name}`, {
        root: "#raid-hud",
      });
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The landing's dust, with and without Reduce motion (no shake; the dust a
// still frame that fades): a landing without you, so the fight goes on.
for (const reduced of [false, true])
  test(`Hold the Mountain: the dust when it lands${reduced ? " (Reduce motion)" : ""}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    try {
      const page = await context.newPage();
      const errors = await openKeeper(page, SIZES[1], "en");
      const tag = reduced ? "reduced" : "motion";
      // It braces against the wall (its first circle forms): dust falls.
      await page.evaluate(() => (window as any).__keeper.hold());
      for (let i = 0; i < 40; i++) {
        const formed = await page.evaluate(() =>
          (window as any).__keeper.arena.raid.warnings.some(
            (w: any) => w.kind === "share",
          ),
        );
        if (formed) break;
        await page.evaluate(
          (at) => (window as any).__keeper.step(0.25, at),
          AWAY,
        );
      }
      await page.waitForTimeout(1000);
      await snap(page, info, `story-keeper-hold-dust-${tag}`);
      await toGoes(page, 0);
      // Run on to just after it lands on them (you stay out).
      await page.evaluate((at) => {
        const k = (window as any).__keeper,
          a = k.arena;
        for (let i = 0; i < 900 && (a.raid.story?.tries ?? 0) < 1; i++)
          k.step(1 / 30, at);
      }, AWAY);
      await page.waitForTimeout(350);
      await snap(page, info, `story-keeper-landing-${tag}`);
      await page.waitForTimeout(600);
      await snap(page, info, `story-keeper-landing-${tag}-later`);
      // Faded out: the dust is gone a while after.
      await page.waitForTimeout(1500);
      await snap(page, info, `story-keeper-landing-${tag}-gone`);
      expect(
        await page.evaluate(() => (window as any).__keeper.arena.phase),
      ).toBe("playing");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The stage's end: you walk in, it lands split four ways, and the stage's
// own results (story/story-results.ts) read the phase's last line, not a
// raid's "defeated".
const T8_PAY = payoutOf(
  stageRef("c1-t8"),
  storyStage("c1-t8")!.stage.firstClear,
);
const SITS: Record<string, string> = {
  es: "Cragmuff se sienta.",
  vi: "Cragmuff ngồi xuống.",
};
for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`the stage ends on "Cragmuff sits down." (${lang} at ${size.name})`, async ({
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
        const errors = await openKeeper(page, size, lang);
        await toGoes(page, 0);
        await page.evaluate(() => {
          const k = (window as any).__keeper,
            a = k.arena;
          for (let i = 0; i < 900 && a.phase === "playing"; i++)
            k.step(1 / 30, { x: 800, y: 680 });
        });
        await expect
          .poll(() =>
            page.evaluate(
              () =>
                document
                  .querySelector<HTMLElement>("#arena-overlay h2")
                  ?.textContent?.trim() ?? "",
            ),
          )
          .toBe(SITS[lang]);
        // The story's sheet, not the raid's results card.
        await expect(page.locator("#arena-overlay .story-sheet")).toHaveCount(
          1,
        );
        await expect(page.locator("#arena-overlay .rc-card")).toHaveCount(0);
        await expectMarksWhole(page, `story-keeper-end-${lang}-${size.name}`);
        await snap(page, info, `story-keeper-end-${lang}-${size.name}`);
        // Then saved, as the server says it (story-finish.ts): the stars
        // this fight earned, both new, and the first clear's pay.
        await page.evaluate(
          (paid) =>
            (window as any).__sock.fire("story-result", {
              stageId: "c1-t8",
              encore: false,
              status: "saved",
              stars: 0b011,
              seconds: 42,
              recorded: {
                stars: 0b011,
                added: 0b011,
                encore: false,
                paid: [paid],
              },
            }),
          T8_PAY,
        );
        await expect(
          page.locator("#arena-overlay .story-sheet .story-stars .is-lit"),
        ).toHaveCount(2);
        await expect(
          page.locator("#arena-overlay .story-sheet .story-save.is-saved"),
        ).toHaveCount(1);
        await expectMarksWhole(page, `story-keeper-saved-${lang}-${size.name}`);
        await snap(page, info, `story-keeper-saved-${lang}-${size.name}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// The allies' title and their lines on cue, in your language (story/
// story-names.ts, story-lines.ts): "Ally" over their names, and Wombolder's
// "That pillar's mine!" in the callout row for a few seconds.
const ALLY: Record<string, { title: string; line: string }> = {
  es: { title: "Aliado", line: "Wombolder: ¡Ese pilar es mío!" },
  vi: { title: "Đồng minh", line: "Wombolder: Cây cột đó để tui!" },
};
/**
 * Waits until the name plates stand still: moved fighters take the camera
 * about a second to frame, more on a busy machine, and on the way there a
 * plate passes over others. Still: none moved for ten drawn frames in a row,
 * over 300 ms or more.
 */
const platesStill = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done, fail) => {
        const began = performance.now();
        let last: number[] = [],
          frames = 0,
          since = began;
        const look = () => {
          const now = performance.now(),
            at = Array.from(
              document.querySelectorAll<HTMLElement>(".battle-nameplate"),
            ).flatMap((e) => {
              const r = e.getBoundingClientRect();
              return [r.left, r.top, r.width];
            });
          if (
            at.length === last.length &&
            at.every((v, i) => Math.abs(v - last[i]!) < 0.25)
          )
            frames++;
          else {
            frames = 0;
            since = now;
          }
          last = at;
          if (frames >= 10 && now - since >= 300) return done();
          if (now - began > 20_000)
            return fail(new Error("the name plates never stood still in 20 s"));
          requestAnimationFrame(look);
        };
        look();
      }),
  );
for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`the allies' title and lines (${lang} at ${size.name})`, async ({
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
        const errors = await openKeeper(page, size, lang);
        // The three a step apart (at the start they stand close, and their
        // plates overlap as any close fighters' do, with or without a
        // title: LEAD's review, 19 Dec), below the lower pillars.
        await page.evaluate(() => {
          const k = (window as any).__keeper;
          k.arena.raid.message = "Wombolder: That pillar's mine!";
          k.step(0.2);
          const [me, a, b] = k.arena.heroes();
          Object.assign(me, { x: 620, y: 720, vx: 0, vy: 0 });
          Object.assign(a, { x: 780, y: 560, vx: 0, vy: 0 });
          Object.assign(b, { x: 940, y: 720, vx: 0, vy: 0 });
          k.snapshot();
        });
        await platesStill(page);
        // No plate touches another, or a touch control.
        expect(
          await page.evaluate(() => {
            const plates = Array.from(
              document.querySelectorAll<HTMLElement>(".battle-nameplate"),
            )
              .filter((e) => !e.hidden && e.offsetWidth > 0)
              .map((e) => e.getBoundingClientRect());
            const controls = Array.from(
              document.querySelectorAll<HTMLElement>(
                ".touch-buttons > button, .touch-pad .joystick, #ability-0, #ability-3, .movement-ability, .basic-hint",
              ),
            )
              .filter((e) => e.offsetWidth > 0)
              .map((e) => e.getBoundingClientRect());
            const boxes = [...plates, ...controls];
            const touching: string[] = [];
            plates.forEach((p, i) =>
              boxes.slice(i + 1).forEach((q) => {
                if (
                  p.left < q.right &&
                  q.left < p.right &&
                  p.top < q.bottom &&
                  q.top < p.bottom
                )
                  touching.push(`${Math.round(p.left)}/${Math.round(q.left)}`);
              }),
            );
            return touching;
          }),
        ).toEqual([]);
        const shown = await page.evaluate(() => ({
          cue:
            document.querySelector<HTMLElement>('[data-hud="cue"]')
              ?.textContent ?? "",
          titles: Array.from(
            document.querySelectorAll<HTMLElement>(
              ".battle-nameplate .player-title",
            ),
          )
            .filter((e) => !e.hidden)
            // The words, not their outline's copy (title-tag.ts).
            .map(
              (e) =>
                e.querySelector(".title-tag > span")?.textContent?.trim() ?? "",
            ),
        }));
        expect(shown.cue).toBe(ALLY[lang].line);
        expect(shown.titles).toEqual([ALLY[lang].title, ALLY[lang].title]);
        await expectMarksWhole(page, `story-allies-${lang}-${size.name}`);
        await expectNoFontFallback(page, `story-allies-${lang}-${size.name}`, {
          root: "#raid-hud, .battle-nameplate",
        });
        await snap(page, info, `story-allies-${lang}-${size.name}`);
        // Its few seconds over, the callout is the raid's again.
        await page.evaluate(() => (window as any).__keeper.step(3.2));
        await page.waitForTimeout(400);
        expect(
          await page.evaluate(
            () =>
              document.querySelector<HTMLElement>('[data-hud="cue"]')
                ?.textContent ?? "",
          ),
        ).not.toBe(ALLY[lang].line);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// Wombolder sits down in the circle: "Scoot over.", in your language, in
// the callout row (story-lines.ts; the server says it once).
const SCOOT: Record<string, string> = {
  es: "Wombolder: Hazme un lugarcito.",
  vi: "Wombolder: Xích qua một chút nha bác.",
};
for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`Wombolder's "Scoot over." (${lang} at ${size.name})`, async ({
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
        const errors = await openKeeper(page, size, lang);
        await page.evaluate(() => (window as any).__keeper.hold());
        await page.evaluate((at) => {
          const k = (window as any).__keeper;
          for (
            let i = 0;
            i < 900 && k.arena.raid.message !== "Wombolder: Scoot over.";
            i++
          )
            k.step(1 / 30, at);
        }, AWAY);
        await page.waitForTimeout(400);
        const r = await reads(page);
        expect(r.cue).toBe(SCOOT[lang]);
        expect(r.cueCut).toBe(false);
        await expectMarksWhole(page, `story-keeper-scoot-${lang}-${size.name}`);
        await snap(page, info, `story-keeper-scoot-${lang}-${size.name}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

/*
 * Chapter 2's phase, "Nobody Leaves" (story/keepers/tidelotl*.ts): the sea
 * goes out, the bar reads PANICKING, both friends' plates and the king's
 * nine pips stay clear of the raid HUD even at the reef line, the callout
 * says whom to pop, and it ends on the fifth island with nobody beaten.
 */
const rescueWords = (lang: Locale) => ({
  // "{title} · PANICKING": the word after the Keeper's own name.
  panicking: MESSAGES[lang]["story.keeper.panicking"].split(" · ")[1],
  king: MESSAGES[lang]["story.keeper.kingsBubble"],
});

/** The king's pips and the friends' plates that sit under the raid HUD's words. */
function rescueUnderHud(page: Page) {
  return page.evaluate(() => {
    const w = window as any,
      a = w.__keeper.arena,
      v = w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
      game = document.getElementById("game")!.getBoundingClientRect(),
      cue = document
        .querySelector<HTMLElement>('[data-hud="cue"]')!
        .getBoundingClientRect();
    const king = a.raid.story.rescue.king;
    // The top of the pips' arc (tidelotl-fx.ts KING_BUBBLE: 26 up, 68 + 18 out).
    const pips =
      game.top + ((king.y - 26 - 68 - 18 - 9 - v.y) / v.height) * game.height;
    const plates = Array.from(
      document.querySelectorAll<HTMLElement>(".battle-nameplate"),
    ).filter(
      (e) =>
        !e.hidden &&
        e.dataset.fighter !== "me" &&
        e.getBoundingClientRect().top < cue.bottom,
    ).length;
    return { pipsClear: pips >= cue.bottom - 2, plates };
  });
}

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`Nobody Leaves: the bubbles stay clear of the HUD (${lang} at ${size.name})`, async ({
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
        const errors = await openKeeper(page, size, lang, {
          boss: "tidewyrm",
          stage: "c2-t8",
        });
        const at = { x: 800, y: 640 };
        const name = (step: string) => `rescue-${step}-${lang}-${size.name}`;
        await page.evaluate(() => (window as any).__keeper.hold());
        await run(page, 0.8, at);
        expect((await reads(page)).title).toContain(
          rescueWords(lang).panicking,
        );
        await snap(page, info, name("ebb"));
        await run(page, 5, at);
        const sealed = () =>
          page.evaluate(() => {
            const { raid } = (window as any).__keeper.arena;
            return {
              king: !!raid.story.rescue.king,
              friends: raid.prisons.length,
            };
          });
        expect(await sealed()).toEqual({ king: true, friends: 2 });
        await snap(page, info, name("sealed"));
        // Drifted nearly to the line, both friends waiting short of it.
        await page.evaluate(() => {
          const { raid } = (window as any).__keeper.arena;
          raid.story.rescue.king.y = 215;
          for (const [i, q] of raid.prisons.entries())
            Object.assign(q, { x: 540 + 520 * i, y: 330 });
        });
        await run(page, 0.2, at);
        // The camera eases there.
        await page.waitForTimeout(1200);
        expect(await rescueUnderHud(page)).toEqual({
          pipsClear: true,
          plates: 0,
        });
        await snap(page, info, name("line"));
        // The friends out: the callout turns to the king.
        await page.evaluate(() => {
          const a = (window as any).__keeper.arena;
          a.raid.story.rescue.king.y = 420;
          for (const q of [...a.raid.prisons])
            a.freeFromPrison(q.playerId, true);
        });
        await run(page, 3.3, at);
        const r = await reads(page);
        expect(r.cue).toContain(rescueWords(lang).king);
        expect(r.cueCut).toBe(false);
        expect((await rescueUnderHud(page)).plates).toBe(0);
        await expectMarksWhole(page, name("king"));
        await expectNoFontFallback(page, name("king"), { root: "#raid-hud" });
        await snap(page, info, name("king"));
        // Out: home, on the fifth island, with the tide coming back.
        await page.evaluate(() => {
          const { raid, players } = (window as any).__keeper.arena;
          for (const p of players)
            if (!p.raidBoss) raid.story.rescue.king.pips[p.id] = 3;
        });
        await run(page, 1.6, at);
        await snap(page, info, name("island"));
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
