import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import es from "../../apps/client/src/i18n/areas/story/es";
import vi from "../../apps/client/src/i18n/areas/story/vi";
import esMap from "../../apps/client/src/i18n/areas/storymap/es";
import viMap from "../../apps/client/src/i18n/areas/storymap/vi";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import {
  STORY_CHAPTERS,
  storyStage,
} from "../../packages/shared/src/story/catalog";
import {
  FRIENDSHIP_REWARDS,
  FRIEND_LEVELS,
  friendRef,
} from "../../packages/shared/src/story/friendship";
import {
  chestRef,
  payoutOf,
  stageRef,
} from "../../packages/shared/src/story/rewards";
import { MYTHIC_SHARDS } from "../../packages/shared/src/shop";
import { FINALE_T5 } from "../../packages/shared/src/story/chapters/finale";
import type { StarGoal } from "../../packages/shared/src/story/star-goals";
import { rememberDelays } from "./asked-delays";
import { expectNoFontFallback } from "./font-fallback";
import {
  exposeBattleGame,
  openHub,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

/*
 * A story stage's own results (story/story-results.ts), in place of a
 * match's: the stage, how it went, its three star goals with the met ones
 * lit and NEW on those this fight added, the time, what the first clear
 * paid, whether the stars are saved, and its two buttons: Continue (gold)
 * and Play again after a win, Play again (gold) and Leave (red) after a
 * loss. Started through the dev way in (story-stage-dev.ts); the
 * harness's rooms stand in for the stage's, and the server's
 * `story-result` is fired as the server sends it (story-finish.ts).
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

/** The most any first clear gives: a title, three items and a note. */
const FINALE_PAY = payoutOf(stageRef(FINALE_T5.id), FINALE_T5.firstClear);

/** The sheet's words, by language, from the game's own. */
const WORDS = { es: { ...es, ...esMap }, vi: { ...vi, ...viMap } };

/** The room `mode`, entered as the story stage `stageId`. */
async function openStage(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
  stageId: string,
  mode: "ffa" | "duel",
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__storyResultsGame");
  await rememberDelays(page);
  const errors = await openHub(page);
  await page.evaluate(
    ({ stageId, mode }) => {
      const w = window as any;
      w.__room(
        "pvp",
        mode === "ffa"
          ? { mode: "ffa", phase: "playing" }
          : { phase: "playing" },
      );
      const reply = w.__reply;
      w.__reply = (ev: string, data: unknown) =>
        ev === "story-stage"
          ? { ok: true, id: "me", token: "t", code: w.__snap.code }
          : reply(ev, data);
      w.__snap.story = { stageId, encore: false };
    },
    { stageId, mode },
  );
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__storyStage))
    .toBe(true);
  const reply = await page.evaluate(
    (id) => (window as any).__storyStage.start(id),
    stageId,
  );
  expect(reply).toMatchObject({ ok: true });
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  return errors;
}

const push = (page: Page, change: string) =>
  page.evaluate((change) => {
    const w = window as any;
    new Function("s", change)(w.__snap);
    w.__push();
  }, change);

/** The server's `story-result` for this room. */
const tell = (page: Page, result: unknown) =>
  page.evaluate((r) => (window as any).__sock.fire("story-result", r), result);

/** What the sheet shows, read once. */
const read = (page: Page) =>
  page.evaluate(() => {
    const sheet = document.querySelector<HTMLElement>(
      "#arena-overlay .story-sheet",
    )!;
    const text = (s: string) =>
      sheet.querySelector<HTMLElement>(s)?.textContent?.trim() ?? "";
    const r = (el: Element) => el.getBoundingClientRect();
    const main = sheet.querySelector(".result-actions .btn-primary")!;
    const other = sheet.querySelector(".result-actions .btn-secondary")!;
    return {
      kicker: text(".eyebrow"),
      heading: text("h2"),
      lit: Array.from(sheet.querySelectorAll(".story-stars i")).map((i) =>
        i.classList.contains("is-lit"),
      ),
      met: Array.from(sheet.querySelectorAll(".story-goals li")).map((li) =>
        li.classList.contains("is-met"),
      ),
      goals: Array.from(sheet.querySelectorAll(".story-goal-words")).map(
        (g) => g.textContent ?? "",
      ),
      fresh: sheet.querySelectorAll(".story-goals .ui-tag.is-new").length,
      // Each goal's star: a small mark at the start of its row.
      goalStars: Array.from(sheet.querySelectorAll(".story-goal-star")).map(
        (e) => Math.round(r(e).width),
      ),
      save: text(".story-save"),
      pay: text(".story-pay"),
      // Gold each side of the main button's icon and words (its block is drawn
      // 4 px in from the left and 8 px from the right: kit.css), in em.
      goldRoom: (() => {
        const words = new Range();
        words.selectNodeContents(main);
        const w = words.getBoundingClientRect();
        const em = parseFloat(getComputedStyle(main).fontSize);
        return Math.min(
          (w.left - r(main).left - 4) / em,
          (r(main).right - 8 - w.right) / em,
        );
      })(),
      sameSize:
        Math.abs(r(main).height - r(other).height) < 1 &&
        Math.abs(r(main).width - r(other).width) < 2,
      buttons: Array.from(
        sheet.querySelectorAll(".result-actions button"),
        (b) => [b.id, b.textContent!.trim()],
      ),
      matchSheet: !!document.querySelector("#arena-overlay #rematch"),
    };
  });

/**
 * The colour on screen just inside a button's top edge, in its middle (the
 * block behind its words: a gold button's is a slanted block of its own).
 */
async function fillOf(page: Page, selector: string) {
  const b = (await page.locator(selector).boundingBox())!;
  const shot = await page.screenshot({
    clip: {
      x: Math.round(b.x + b.width / 2),
      y: Math.round(b.y + 5),
      width: 1,
      height: 1,
    },
  });
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas").getContext("2d")!;
    c.drawImage(img, 0, 0);
    return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }, shot.toString("base64"));
}

const isGold = ([r, g, b]: number[]) => r! > 200 && g! > 160 && b! < 140;
const isRed = ([r, g, b]: number[]) => r! > 170 && g! < 120 && b! < 140;

const T2_PAY = payoutOf(
  stageRef("c1-t2"),
  storyStage("c1-t2")!.stage.firstClear,
);

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`a won stage's results (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
      });
      const errors = await openStage(page, size, lang, "c1-t2", "ffa");
      await push(page, `s.phase = "finished"; s.winner = "me";`);
      const overlay = page.locator("#arena-overlay");
      await expect(overlay).toHaveClass(/\bis-sheet\b/);
      await expect(overlay.locator(".story-sheet")).toHaveClass(
        /\bis-victory\b/,
      );
      // Before the server's answer: the goals, unlit, and the stars saving.
      let look = await read(page);
      expect(look.heading).toBe(WORDS[lang]["story.result.cleared"]);
      expect(look.save).toBe(WORDS[lang]["story.result.saving"]);
      expect(look.matchSheet).toBe(false);
      expect(look.goals).toHaveLength(3);
      expect(look.goals[1]).toBe(WORDS[lang]["story.goal.everyRound"]);
      // A win always earns the first star: lit before the server says.
      expect(look.lit).toEqual([true, false, false]);
      // Saved: the clear and "every round" (the second star, new), the pay.
      await tell(page, {
        stageId: "c1-t2",
        encore: false,
        status: "saved",
        stars: 0b011,
        seconds: 83,
        recorded: { stars: 0b011, added: 0b011, encore: false, paid: [T2_PAY] },
      });
      await expect(overlay.locator(".story-save")).toHaveText(
        WORDS[lang]["story.result.saved"],
      );
      await settle(page);
      look = await read(page);
      expect(look.lit).toEqual([true, true, false]);
      for (const w of look.goalStars) expect(w).toBeLessThanOrEqual(30);
      expect(look.met).toEqual([true, true, false]);
      expect(look.fresh).toBe(2);
      expect(look.kicker).toMatch(/1/);
      expect(look.pay).toContain(T2_PAY.coins.toLocaleString("en-US"));
      await snap(page, info, `story-results-won-${lang}-${size.name}`);
      // The way on is gold, Play again beside it in cream; nothing is red.
      expect(look.buttons).toEqual([
        ["story-continue", WORDS[lang]["storymap.continue"]],
        ["story-again", WORDS[lang]["story.result.again"]],
      ]);
      expect(isGold(await fillOf(page, "#story-continue"))).toBe(true);
      const again = await fillOf(page, "#story-again");
      expect(isGold(again) || isRed(again)).toBe(false);
      expect(look.sameSize).toBe(true);
      expect(look.goldRoom).toBeGreaterThanOrEqual(1.05);
      // The goals read on the ink sheet (WCAG AA for their size), met and
      // not; the stars won come in on their own beats.
      const board = await page.evaluate(() => {
        const rgb = (css: string) => {
          const c = document.createElement("canvas").getContext("2d")!;
          c.fillStyle = css;
          c.fillRect(0, 0, 1, 1);
          return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
        };
        const lum = ([r, g, b]: number[]) => {
          const f = (v: number) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          };
          return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
        };
        const sheet = document.querySelector(".story-sheet")!;
        const bg = rgb(getComputedStyle(sheet).backgroundColor);
        return {
          contrast: Array.from(
            sheet.querySelectorAll(
              ":scope > h2, .story-goal-words, .story-time, .story-save, .story-note",
            ),
          ).map((w) => {
            const a = lum(rgb(getComputedStyle(w).color)),
              b = lum(bg);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          }),
          delays: Array.from(
            sheet.querySelectorAll(".story-stars .is-lit .story-star-won"),
          ).map((star) => (window as any).__askedDelays.get(star)),
        };
      });
      for (const c of board.contrast) expect(c).toBeGreaterThanOrEqual(4.5);
      // The first star 500 ms in, the next one beat (400 ms) later, each
      // timed from when it first showed (star-reveal.ts, STAR_REVEAL).
      expect(board.delays).toEqual([500, 900]);
      expect(
        await layoutProblems(page, {
          phone: size.phone,
          inset: size.island ? ISLAND : undefined,
        }),
      ).toEqual([]);
      await expectNoFontFallback(page, `story results ${lang} ${size.name}`);
      await expectMarksWhole(page, `story results ${lang} ${size.name}`);
      await snap(page, info, `story-results-won-${lang}-${size.name}`);
      expect(errors).toEqual([]);
      await page.close();
    });

/** The title has a line of its own, the pictures one row together under it. */
/** Where a phone's sheet starts to fade at its foot, and each goal's own foot. */
const goalsInSight = (page: Page) =>
  page.evaluate(() => {
    const foot = (e: Element) => e.getBoundingClientRect().bottom;
    const sheet = document.querySelector(".story-sheet .panel-scroll")!;
    return [...sheet.querySelectorAll(".story-goals li")].map(
      (goal) => foot(goal) <= foot(sheet) - 24,
    );
  });

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`the goals stay in sight beside four prizes and two chests (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
      });
      await openStage(page, size, lang, "c1-t2", "ffa");
      await push(page, `s.phase = "finished"; s.winner = "me";`);
      await tell(page, {
        stageId: "c1-t2",
        encore: false,
        status: "saved",
        stars: 0b011,
        seconds: 61,
        recorded: {
          stars: 0b011,
          added: 0b011,
          encore: false,
          paid: [
            FINALE_PAY,
            payoutOf("chest:c1:6", { coins: 60 }),
            payoutOf("chest:c1:12", { coins: 120 }),
          ],
        },
      });
      await expect(page.locator(".story-pay.is-chest")).toHaveCount(2);
      await settle(page);
      await snap(page, info, `story-results-chests-${lang}-${size.name}`);
      expect(await goalsInSight(page)).toEqual([true, true, true]);
      await page.close();
    });

for (const lang of ["en", "es", "vi", "zh-Hans", "ja", "ko"] as const)
  for (const size of SIZES)
    test(`the finale's prizes on the results (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
      });
      const errors = await openStage(page, size, lang, FINALE_T5.id, "ffa");
      await push(page, `s.phase = "finished"; s.winner = "me";`);
      await tell(page, {
        stageId: FINALE_T5.id,
        encore: false,
        status: "saved",
        stars: 0b111,
        seconds: 61,
        recorded: {
          stars: 0b111,
          added: 0b111,
          encore: false,
          paid: [FINALE_PAY],
        },
      });
      const pay = page.locator("#arena-overlay .story-pay-row");
      await expect(pay).toBeVisible();
      await settle(page);
      const at = await pay.evaluate((row) => {
        const box = (e: Element) => e.getBoundingClientRect();
        const pictures = [...row.querySelectorAll(".story-pay-items > *")].map(
          box,
        );
        const title = box(row.querySelector(".title-tag")!);
        return {
          pictures: pictures.length,
          rows: new Set(pictures.map((p) => Math.round(p.top + p.height / 2)))
            .size,
          underTitle: pictures.every((p) => p.top >= title.bottom),
          underCoins: title.top >= box(row.querySelector(".ui-price")!).bottom,
          noteUnder: pictures.every(
            (p) => box(row.querySelector(".note-prize")!).top >= p.bottom,
          ),
        };
      });
      expect(at).toEqual({
        pictures: 3,
        rows: 1,
        underTitle: true,
        underCoins: true,
        noteUnder: true,
      });
      // All of it in sight: nothing left to scroll to.
      expect(
        await page
          .locator("#arena-overlay .panel-scroll")
          .evaluate((e) => e.scrollHeight - e.clientHeight),
      ).toBeLessThanOrEqual(0);
      expect(
        await layoutProblems(page, {
          phone: size.phone,
          inset: size.island ? ISLAND : undefined,
        }),
      ).toEqual([]);
      await snap(page, info, `story-results-prizes-${lang}-${size.name}`);
      expect(errors).toEqual([]);
      await page.close();
    });

for (const lang of ["es", "vi"] as const)
  test(`a lost stage's results (${lang})`, async ({ browser }, info) => {
    const size = SIZES[0]!;
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
    });
    const errors = await openStage(page, size, lang, "c1-t1", "duel");
    await push(page, `s.phase = "finished"; s.winner = "p2";`);
    await tell(page, {
      stageId: "c1-t1",
      encore: false,
      status: "lost",
      stars: 0,
      seconds: 64,
    });
    const overlay = page.locator("#arena-overlay .story-sheet");
    await expect(overlay).toHaveClass(/\bis-defeat\b/);
    const look = await read(page);
    expect(look.heading).toBe(WORDS[lang]["story.result.lost"]);
    expect(look.lit).toEqual([false, false, false]);
    expect(look.pay).toBe("");
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    // Tried again in gold, or left in red (the sheet is ink, as a win's is).
    expect(look.buttons).toEqual([
      ["story-again", WORDS[lang]["story.result.again"]],
      ["story-leave", WORDS[lang]["story.result.leave"]],
    ]);
    expect(isGold(await fillOf(page, "#story-again"))).toBe(true);
    expect(isRed(await fillOf(page, "#story-leave"))).toBe(true);
    expect(look.sameSize).toBe(true);
    expect(look.goldRoom).toBeGreaterThanOrEqual(1.05);
    await expectNoFontFallback(page, `story results lost ${lang}`);
    await expectMarksWhole(page, `story results lost ${lang}`);
    await snap(page, info, `story-results-lost-${lang}-${size.name}`);
    expect(errors).toEqual([]);
    await page.close();
  });

/** Everything the toast says while a story stage's sheet is up. */
const watchToast = (page: Page) =>
  page.evaluate(() => {
    const said: string[] = ((window as any).__saidOverSheet = []);
    const toast = document.getElementById("toast")!;
    new MutationObserver(() => {
      if (
        toast.classList.contains("show") &&
        document.querySelector("#arena-overlay .story-sheet")?.getClientRects()
          .length
      )
        said.push(toast.textContent ?? "");
    }).observe(toast, { attributes: true, childList: true });
  });

// On a small phone the shards' toast lay over "Stars saved" for its 4.5 s
// (24 Dec 2026). The card lists them; a Mythical ready to unlock is told
// once the sheet is left.
test("no toast lies on a stage's results", async ({ browser }, info) => {
  const page = await browser.newPage({ viewport: { width: 667, height: 375 } });
  const errors = await openStage(page, SIZES[0]!, "vi", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  await expect(page.locator("#arena-overlay .story-sheet")).toHaveCount(1);
  await watchToast(page);
  await tell(page, {
    stageId: "c1-t2",
    encore: false,
    status: "saved",
    stars: 0b111,
    seconds: 13,
    recorded: { stars: 0b111, added: 0b111, encore: false, paid: [T2_PAY] },
  });
  /** The coins and shards now, as the server says them after the save. */
  const paid = async (balance: number, shards: object) => {
    await page.evaluate(
      ({ balance, shards }) => {
        const w = window as any;
        w.__economyPatch = { balance, shards };
        w.__sock.fire("economy-changed");
      },
      { balance, shards },
    );
    await expect(page.locator("#account-coins")).toContainText(
      balance.toLocaleString("en-US"),
    );
  };
  const { need } = MYTHIC_SHARDS;
  await paid(2390, { lumoth: need, cindrake: 122 });
  await paid(2391, { lumoth: need, cindrake: need });
  await settle(page);
  await snap(page, info, "story-results-no-toast-vi-667x375");
  expect(await page.evaluate(() => (window as any).__saidOverSheet)).toEqual(
    [],
  );
  await page.locator("#story-continue").click();
  const toast = page.locator("#toast");
  await expect(toast).toHaveClass(/\bshow\b/);
  await expect(toast).toContainText(`Cindrake ${need}/${need}`);
  expect(await page.evaluate(() => (window as any).__saidOverSheet)).toEqual(
    [],
  );
  expect(errors).toEqual([]);
  await page.close();
});

/**
 * The longest goals chapters 2–7 ask for (story-goal-words.ts), three at a
 * time as a stage has them, with the longest Keeper's words.
 */
const LONG_GOALS: { raid: RaidBossId; goals: StarGoal[] }[] = [
  {
    raid: "emberwing",
    goals: [
      { kind: "keeper-feat" },
      { kind: "skill-hits", skill: "third-eye-ray", most: 2, inRound: true },
      { kind: "answer-borrowed", times: 3 },
    ],
  },
  {
    raid: "somnara",
    goals: [
      { kind: "keeper-feat" },
      { kind: "bank-gems", times: 3, kept: true },
      { kind: "kos-within", kos: 2, seconds: 5 },
    ],
  },
  {
    raid: "prismatail",
    goals: [
      { kind: "pillars", times: 3 },
      { kind: "first-try" },
      { kind: "skill-hits", skill: "chestnut-mortar", most: 1, inRound: true },
    ],
  },
];

for (const lang of ["es", "vi"] as const)
  test(`the longest goals read in full on a small phone (${lang})`, async ({
    browser,
  }, info) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
    });
    await openStage(page, SIZES[0]!, lang, "c1-t2", "ffa");
    await push(page, `s.phase = "finished"; s.winner = "me";`);
    for (const [i, { raid, goals }] of LONG_GOALS.entries()) {
      await page.evaluate(
        async ({ goals, raid }) => {
          // @ts-expect-error served by the harness
          const { giveGoals } = await import("/story-goals.ts");
          giveGoals("c1-t2", goals, raid);
        },
        { goals, raid },
      );
      // The server's word draws the sheet again; every goal met and new,
      // so each row carries its NEW tag too, its widest.
      await tell(page, {
        stageId: "c1-t2",
        encore: false,
        status: "saved",
        stars: 0b111,
        seconds: 80 + i,
        recorded: { stars: 0b111, added: 0b111, encore: false, paid: [T2_PAY] },
      });
      await settle(page);
      const rows = await page.evaluate(() =>
        Array.from(document.querySelectorAll(".story-goal-words")).map((w) => {
          const lines = new Range();
          lines.selectNodeContents(w);
          const tops = new Set(
            Array.from(lines.getClientRects()).map((r) => Math.round(r.top)),
          );
          const { top, bottom } = lines.getBoundingClientRect();
          return { text: w.textContent ?? "", lines: tops.size, top, bottom };
        }),
      );
      expect(rows).toHaveLength(3);
      // Two goals of two lines each never read as one of four.
      for (const [i, row] of rows.entries())
        if (i) expect(row.top - rows[i - 1]!.bottom).toBeGreaterThanOrEqual(4);
      for (const { text, lines } of rows) {
        expect(text).not.toMatch(/story\.goal|\{/);
        expect(lines, `${lang}: "${text}"`).toBeLessThanOrEqual(2);
      }
      const name = `story-results-goals-${lang}-${raid}`;
      expect(await layoutProblems(page, { phone: true }), name).toEqual([]);
      await expectNoFontFallback(page, name);
      await expectMarksWhole(page, name);
      await snap(page, info, name);
    }
    await page.close();
  });

test("Reduce motion shows the stars won at once", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 667, height: 375 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openStage(page, SIZES[0]!, "es", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  await tell(page, {
    stageId: "c1-t2",
    encore: false,
    status: "saved",
    stars: 0b011,
    seconds: 83,
    recorded: { stars: 0b011, added: 0b011, encore: false, paid: [T2_PAY] },
  });
  await expect(page.locator(".story-stars .is-lit")).toHaveCount(2);
  // At once: nothing animates, every star won is fully shown, no ring.
  expect(
    await page.evaluate(() =>
      Array.from(document.querySelectorAll(".story-stars .is-lit")).map((s) => [
        s.getAnimations({ subtree: true }).length,
        getComputedStyle(s).opacity,
        getComputedStyle(s.querySelector(".story-star-ring")!).opacity,
      ]),
    ),
  ).toEqual([
    [0, "1", "0"],
    [0, "1", "0"],
  ]);
  await page.close();
});

test("all three stars come in one by one and end lit, with the row's glow", async ({
  browser,
}, info) => {
  const page = await browser.newPage({ viewport: { width: 667, height: 375 } });
  await openStage(page, SIZES[0]!, "vi", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  // Nothing is fetched while the stars come in: their sounds were fetched
  // and decoded behind the stage's loading screen (matchSounds), their art is the sheet's own.
  await expect(page.locator("#arena-overlay .story-sheet")).toHaveCount(1);
  // (The page's own icon, which the browser fetches when it is idle, is
  // the tab's, not the reveal's.)
  const icon = await page.evaluate(
    () => document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href,
  );
  const fetched: string[] = [];
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && r.url() !== icon) fetched.push(r.url());
  });
  await tell(page, {
    stageId: "c1-t2",
    encore: false,
    status: "saved",
    stars: 0b111,
    seconds: 61,
    recorded: { stars: 0b111, added: 0b111, encore: false, paid: [T2_PAY] },
  });
  const sheet = page.locator("#arena-overlay .story-sheet");
  await expect(sheet.locator(".story-stars .is-lit")).toHaveCount(3);
  await expect(sheet.locator(".story-stars-glow")).toHaveCount(1);
  // The reveal runs to its end: every star shown, every ring and light
  // gone again, three goals met.
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          document
            .querySelector(".story-sheet")!
            .getAnimations({ subtree: true })
            .every((a) => a.playState === "finished"),
        ),
      { timeout: 10_000 },
    )
    .toBe(true);
  expect(
    await page.evaluate(() => {
      const op = (s: string) =>
        Array.from(document.querySelectorAll(s)).map(
          (e) => getComputedStyle(e).opacity,
        );
      return {
        stars: op(".story-stars .is-lit .story-star-won"),
        rings: op(".story-star-ring"),
        lights: op(".story-goal-glow, .story-stars-glow"),
        met: document.querySelectorAll(".story-goals .is-met").length,
      };
    }),
  ).toEqual({
    stars: ["1", "1", "1"],
    rings: ["0", "0", "0"],
    lights: ["0", "0", "0", "0"],
    met: 3,
  });
  expect(fetched, "fetched while the stars came in").toEqual([]);
  await expectMarksWhole(page, "story results 3 stars vi");
  await snap(page, info, "story-results-won3-vi-667x375");
  await page.close();
});

test("Play again asks for the same stage, after leaving its room", async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await openStage(page, SIZES[1]!, "es", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  await page.evaluate(() => {
    const w = window as any;
    w.__asked = [];
    const before = w.__emit;
    w.__emit = (ev: string, data: unknown) => {
      w.__asked.push([ev, data]);
      before?.(ev, data);
    };
  });
  await page.locator("#story-again").click();
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as any).__asked
          .map(([ev]: [string]) => ev)
          .filter((ev: string) =>
            ["leave", "story-stage", "rematch"].includes(ev),
          ),
      ),
    )
    .toEqual(["leave", "story-stage"]);
  const asked = await page.evaluate(
    () =>
      (window as any).__asked.find(([ev]: [string]) => ev === "story-stage")[1],
  );
  expect(asked).toMatchObject({ stageId: "c1-t2", encore: false });
  await page.close();
});

// "Stars saved" says leaving is safe. Beside the goals, a chest's card pushed
// it under the sheet's end on a small phone (24 Dec 2026): it stands under
// the goals, in sight, and nothing on that side moves as it changes.
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const)
  test(`"stars saved" stays in sight under the goals (${lang})`, async ({
    browser,
  }, info) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
    });
    const errors = await openStage(page, SIZES[0]!, lang, "c1-t2", "ffa");
    await push(page, `s.phase = "finished"; s.winner = "me";`);
    await settle(page);
    /** Where the left side's parts stand, and whether the line is in sight. */
    const places = () =>
      page.evaluate(() => {
        const sheet = document.querySelector("#arena-overlay .story-sheet")!;
        const box = (s: string) =>
          sheet.querySelector(s)!.getBoundingClientRect();
        const view = box(".panel-scroll"),
          save = box(".story-save"),
          goals = box(".story-goals"),
          stars = box(".story-stars");
        return {
          // (To a tenth of a pixel: an edge is rounded to a 64th.)
          tops: [stars.top, goals.top, save.top].map((n) => n.toFixed(1)),
          middles: [stars, save].map((b) => (b.left + b.width / 2).toFixed(1)),
          under: save.top >= goals.bottom,
          inSight: save.bottom <= view.bottom && save.top >= view.top,
        };
      });
    const saving = await places();
    expect(saving).toMatchObject({ under: true, inSight: true });
    await tell(page, {
      stageId: "c1-t2",
      encore: false,
      status: "saved",
      stars: 0b111,
      seconds: 61,
      recorded: {
        stars: 0b111,
        added: 0b111,
        encore: false,
        paid: [
          FINALE_PAY,
          payoutOf("chest:c1:6", { coins: 60 }),
          payoutOf("chest:c1:12", { coins: 120 }),
        ],
      },
    });
    await expect(page.locator(".story-save.is-saved")).toHaveCount(1);
    await settle(page);
    await snap(page, info, `story-results-saved-line-${lang}`);
    expect(await places()).toEqual(saving);
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    expect(errors).toEqual([]);
    await page.close();
  });

// A star chest this win opened gets its own card and beat after the stars
// (chest-reveal.ts; docs/story-rewards.md): its card fades up, the ready
// chest fades into the open one, its prizes come in; nothing blinks, and
// at the end only the open chest shows. Checked at each size, in the two
// longest languages' widths.
for (const size of SIZES)
  test(`a chest opened by the win gets its own beat (vi at ${size.name})`, async ({
    browser,
  }, info) => {
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
    });
    const errors = await openStage(page, size, "vi", "c1-t2", "ffa");
    await push(page, `s.phase = "finished"; s.winner = "me";`);
    // The chapter's first chest, with what it really holds.
    const [chapter] = STORY_CHAPTERS;
    const [first] = chapter.chests;
    const chest = payoutOf(chestRef(chapter.id, first.stars), first.reward);
    await tell(page, {
      stageId: "c1-t2",
      encore: false,
      status: "saved",
      stars: 0b111,
      seconds: 61,
      recorded: {
        stars: 0b111,
        added: 0b111,
        encore: false,
        paid: [T2_PAY, chest],
      },
    });
    const card = page.locator("#arena-overlay .story-pay.is-chest");
    await expect(card).toHaveCount(1);
    // Its beat comes after all three stars' glow: every fade timed later.
    const timing = await card.evaluate((c) => {
      const asked: WeakMap<Element, number> = (window as any).__askedDelays;
      return [c, ...c.querySelectorAll("*")]
        .filter((e) => asked.has(e))
        .map((e) => asked.get(e)!);
    });
    expect(timing.length).toBeGreaterThanOrEqual(4);
    expect(Math.min(...timing)).toBeGreaterThan(1500);
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            document
              .querySelector(".story-sheet")!
              .getAnimations({ subtree: true })
              .every((a) => a.playState === "finished"),
          ),
        { timeout: 10_000 },
      )
      .toBe(true);
    expect(
      await card.evaluate((c) => ({
        card: getComputedStyle(c).opacity,
        ready: getComputedStyle(c.querySelector(".chest-art.is-ready")!)
          .opacity,
        open: getComputedStyle(c.querySelector(".chest-art.is-open")!).opacity,
      })),
    ).toEqual({ card: "1", ready: "0", open: "1" });
    expect(
      await layoutProblems(page, {
        phone: size.phone,
        inset: size.island ? ISLAND : undefined,
      }),
    ).toEqual([]);
    // All of it shows at once, the save line too: nothing left to scroll to.
    expect(
      await page
        .locator("#arena-overlay .panel-scroll")
        .evaluate((e) => e.scrollHeight - e.clientHeight),
      "px of the sheet below its fold",
    ).toBe(0);
    await expectNoFontFallback(page, `story chest vi ${size.name}`);
    await expectMarksWhole(page, `story chest vi ${size.name}`);
    await snap(page, info, `story-results-chest-vi-${size.name}`);
    expect(errors).toEqual([]);
    await page.close();
  });

// A Keeper's end pays the most at once: its first clear, a title and its
// note, with the friendships it raised under them (friend-ups.ts). At the
// most, that is both leads' third hearts, each with its shards (one won as
// it now, the other in an earlier chapter): the smallest phone shows the
// row whole, in every chapter, with nothing to scroll to. (The finale ends
// with no Keeper, but a level still owed is paid at the next win, whichever
// stage that is: friendship.ts, friendPayoutsDue.)
for (const lang of ["es", "vi"] as const)
  for (const { id, finale, leads } of STORY_CHAPTERS)
    test(`${id}'s Keeper raises its leads' friendships, in sight (${lang})`, async ({
      browser,
    }, info) => {
      const [size] = SIZES;
      const page = await browser.newPage({
        viewport: { width: size!.width, height: size!.height },
      });
      const errors = await openStage(page, size!, lang, finale, "ffa");
      await push(page, `s.phase = "finished"; s.winner = "me";`);
      await tell(page, {
        stageId: finale,
        encore: false,
        status: "saved",
        stars: 0b011,
        seconds: 142,
        recorded: {
          stars: 0b011,
          added: 0b011,
          encore: false,
          paid: [
            payoutOf(stageRef(finale), storyStage(finale)!.stage.firstClear),
            ...leads.flatMap((lead) =>
              FRIEND_LEVELS.map((level) =>
                payoutOf(friendRef(lead, level), FRIENDSHIP_REWARDS[level]),
              ),
            ),
          ],
        },
      });
      await expect(page.locator(".friend-row li")).toHaveCount(leads.length);
      await settle(page);
      await snap(page, info, `story-results-friends-${id}-${lang}`);
      const row = await page.evaluate(() => {
        const box = (s: string) =>
          document
            .querySelector(`#arena-overlay .story-sheet ${s}`)!
            .getBoundingClientRect();
        const at = box(".friend-row"),
          view = box(".panel-scroll");
        return { height: at.height, under: at.bottom - view.bottom };
      });
      expect(row.height).toBeLessThanOrEqual(22);
      expect(row.under).toBeLessThanOrEqual(0);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `story-results-friends-${id}-${lang}`);
      expect(errors).toEqual([]);
      await page.close();
    });
