import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { storyStage } from "../../packages/shared/src/story/catalog";
import { payoutOf, stageRef } from "../../packages/shared/src/story/rewards";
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
 * paid, whether the stars are saved, and Play again (gold) beside Leave
 * (red). Started through the dev way in (story-stage-dev.ts); the
 * harness's rooms stand in for the stage's, and the server's
 * `story-result` is fired as the server sends it (story-finish.ts).
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

const WORDS: Record<
  string,
  { cleared: string; lost: string; saving: string; saved: string; goal: string }
> = {
  es: {
    cleared: "¡Fase superada!",
    lost: "Esta vez no.",
    saving: "Guardando tus estrellas…",
    saved: "Estrellas guardadas.",
    goal: "Gana todas las rondas",
  },
  vi: {
    cleared: "Qua màn!",
    lost: "Chưa được lần này.",
    saving: "Đang lưu sao…",
    saved: "Đã lưu sao.",
    goal: "Thắng mọi hiệp",
  },
};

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
    const again = sheet.querySelector("#story-again")!;
    const out = sheet.querySelector("#story-leave")!;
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
      sameSize:
        Math.abs(r(again).height - r(out).height) < 1 &&
        Math.abs(r(again).width - r(out).width) < 2,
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
      expect(look.heading).toBe(WORDS[lang].cleared);
      expect(look.save).toBe(WORDS[lang].saving);
      expect(look.matchSheet).toBe(false);
      expect(look.goals).toHaveLength(3);
      expect(look.goals[1]).toBe(WORDS[lang].goal);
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
        WORDS[lang].saved,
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
      // The sheet is ink, won or lost (is-dark): Play again is the gold
      // block, as on a loss's sheet; Leave is red; one size.
      const [ar, ag, ab] = await fillOf(page, "#story-again");
      expect(ar).toBeGreaterThan(200);
      expect(ag).toBeGreaterThan(160);
      expect(ab).toBeLessThan(140);
      const [lr, lg, lb] = await fillOf(page, "#story-leave");
      expect(lr).toBeGreaterThan(170);
      expect(lg).toBeLessThan(120);
      expect(lb).toBeLessThan(140);
      expect(look.sameSize).toBe(true);
      // The goals read on the ink sheet (WCAG AA for their size), met and
      // not; the stars won come in on their own beat, 150 ms apart.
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
            sheet.querySelectorAll(".story-stars .is-lit"),
          ).map(
            (s) =>
              s
                .querySelector(".story-star-won")!
                .getAnimations()[0]
                ?.effect?.getTiming().delay,
          ),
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
    expect(look.heading).toBe(WORDS[lang].lost);
    expect(look.lit).toEqual([false, false, false]);
    expect(look.pay).toBe("");
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    await expectNoFontFallback(page, `story results lost ${lang}`);
    await expectMarksWhole(page, `story results lost ${lang}`);
    await snap(page, info, `story-results-lost-${lang}-${size.name}`);
    expect(errors).toEqual([]);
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

// A star chest this win opened gets its own card and beat after the stars
// (chest-reveal.ts; docs/story-rewards.md): its card fades up, the closed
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
    const chest = payoutOf("chest:c1:6", { coins: 60, shards: 10 });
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
    const timing = await card.evaluate((c) =>
      c
        .getAnimations({ subtree: true })
        .map((a) => Number(a.effect?.getTiming().delay ?? 0)),
    );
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
        closed: getComputedStyle(c.querySelector(".story-chest-closed")!)
          .opacity,
        open: getComputedStyle(c.querySelector(".story-chest-open")!).opacity,
      })),
    ).toEqual({ card: "1", closed: "0", open: "1" });
    expect(
      await layoutProblems(page, {
        phone: size.phone,
        inset: size.island ? ISLAND : undefined,
      }),
    ).toEqual([]);
    await expectNoFontFallback(page, `story chest vi ${size.name}`);
    await expectMarksWhole(page, `story chest vi ${size.name}`);
    await snap(page, info, `story-results-chest-vi-${size.name}`);
    expect(errors).toEqual([]);
    await page.close();
  });

// Chapter 1's Keeper beaten: with the title and the coins, who just moved
// into your den (docs/den-keepers.md).
const T8_PAY = payoutOf(
  stageRef("c1-t8"),
  storyStage("c1-t8")!.stage.firstClear,
);
for (const lang of ["es", "vi"] as const)
  test(`the Keeper you beat moves into your den (${lang} at ${SIZES[0].name})`, async ({
    browser,
  }, info) => {
    const size = SIZES[0];
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
    });
    const errors = await openStage(page, size, lang, "c1-t8", "ffa");
    await push(page, `s.phase = "finished"; s.winner = "me";`);
    await tell(page, {
      stageId: "c1-t8",
      encore: false,
      status: "saved",
      stars: 0b001,
      seconds: 83,
      recorded: { stars: 0b001, added: 0b001, encore: false, paid: [T8_PAY] },
    });
    const moved = page.locator("#arena-overlay .dk-prize");
    await expect(moved).toContainText("Cragmuff");
    await settle(page);
    await expectMarksWhole(page, `story-keeper-moves-in-${lang}`);
    await snap(page, info, `story-keeper-moves-in-${lang}-${size.name}`);
    expect(await layoutProblems(page, "#arena-overlay")).toEqual([]);
    expect(errors).toEqual([]);
    await page.close();
  });
