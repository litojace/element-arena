import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import es from "../../apps/client/src/i18n/areas/story/es";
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
import type { StarGoal } from "../../packages/shared/src/story/star-goals";
import { rememberDelays } from "./asked-delays";
import { expectNoFontFallback } from "./font-fallback";
import {
  exposeBattleGame,
  openHub,
  pushUntilBattle,
  settle,
  snap,
  resultsTakePresses,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { resultsProblems } from "./results-check";
import { NO_INSET } from "../../scripts/results-2-0/ends";

/*
 * What a story stage adds to its results (results/end/story-end.ts,
 * results/screen/story-show.ts): its three star goals, the met ones lit and
 * NEW on those this fight added, what the first clear paid, whether the
 * stars are saved, and the show of the stars and the chests. How they stand
 * at each size and in each language: results-fit.spec.ts. Started through
 * the dev way in (story-stage-dev.ts); the harness's rooms stand in for the
 * stage's, and the server's `story-result` is fired as the server sends it
 * (story-finish.ts).
 */
const SMALL = { width: 667, height: 375 };

/** The room `mode`, entered as the story stage `stageId`. */
async function openStage(
  page: Page,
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

/** What the results say of the stage, read once. */
const read = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector<HTMLElement>("#arena-overlay .rx")!,
      all = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(s)),
      // (Not innerText: the title is set in capitals.)
      text = (s: string) =>
        (all(s)[0]?.textContent ?? "").replace(/\u00a0/g, " ").trim(),
      goals = all(".rx-goals > li:not(.story-stars-glow)");
    return {
      heading: text("h2"),
      goals: goals.map((g) => g.innerText),
      met: goals.map((g) => g.classList.contains("is-met")),
      fresh: all(".rx-goals .ui-tag.is-new").length,
      status: text(".rx-status"),
      coins: text(".rx-reward.is-coins b"),
    };
  });
/** Every part of the show at its end. */
const showOver = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(() =>
          document
            .querySelector(".rx-words")!
            .getAnimations({ subtree: true })
            .every((a) => a.playState === "finished"),
        ),
      { timeout: 10_000 },
    )
    .toBe(true);
/** The clear and "every round": two stars, both new, and the first clear's pay. */
const TWO_STARS = {
  stageId: "c1-t2",
  encore: false,
  status: "saved",
  stars: 0b011,
  seconds: 83,
};

const T2_PAY = payoutOf(
  stageRef("c1-t2"),
  storyStage("c1-t2")!.stage.firstClear,
);

const twoStars = () => ({
  ...TWO_STARS,
  recorded: { stars: 0b011, added: 0b011, encore: false, paid: [T2_PAY] },
});

test("a won stage says its goals, then what the server saved", async ({
  browser,
}, info) => {
  const page = await browser.newPage({ viewport: SMALL });
  const errors = await openStage(page, "es", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  await expect(page.locator("#arena-overlay .rx.is-win")).toBeVisible();
  // A win always earns the first star: lit before the server says.
  let now = await read(page);
  expect(now.heading).toBe(es["story.result.cleared"]);
  expect(now.goals).toHaveLength(3);
  expect(now.goals[1]).toBe(es["story.goal.everyRound"]);
  expect(now.met).toEqual([true, false, false]);
  expect(now.status).toBe(es["story.result.saving"]);
  await tell(page, twoStars());
  await expect(page.locator(".rx-status.is-saved")).toBeVisible();
  now = await read(page);
  expect(now.met).toEqual([true, true, false]);
  expect(now.fresh).toBe(2);
  expect(now.coins).toBe(`+${T2_PAY.coins.toLocaleString("en-US")}`);
  // The stars won come in one after the other: 500 ms in, then a beat
  // (400 ms) later, each from when it first showed (star-reveal.ts).
  const delays = await page
    .locator(".rx-goals .is-met .story-star-won")
    .evaluateAll((stars) =>
      stars.map((s) => (window as any).__askedDelays.get(s)),
    );
  expect(delays).toHaveLength(2);
  expect(delays[1]).toBe(900);
  // The first showed with the win: its run has gone on since.
  expect(delays[0]).toBeLessThanOrEqual(500);
  await snap(page, info, "story-results-won-es-667x375");
  expect(errors).toEqual([]);
  await page.close();
});

/** Everything the toast says while a story stage's results are up. */
const watchToast = (page: Page) =>
  page.evaluate(() => {
    const said: string[] = ((window as any).__saidOverSheet = []);
    const toast = document.getElementById("toast")!;
    new MutationObserver(() => {
      if (
        toast.classList.contains("show") &&
        document.querySelector("#arena-overlay .rx")?.getClientRects().length
      )
        said.push(toast.textContent ?? "");
    }).observe(toast, { attributes: true, childList: true });
  });

// On a small phone the shards' toast lay over "Stars saved" for its 4.5 s
// (24 Dec 2026). The results list them; a Mythical ready to unlock is told
// once they are left.
test("no toast lies on a stage's results", async ({ browser }, info) => {
  const page = await browser.newPage({ viewport: SMALL });
  const errors = await openStage(page, "vi", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  await expect(page.locator("#arena-overlay .rx")).toHaveCount(1);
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
  await resultsTakePresses(page);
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
    const page = await browser.newPage({ viewport: SMALL });
    await openStage(page, lang, "c1-t2", "ffa");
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
      // The server's word draws the words again; every goal met and new,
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
      const name = `story-results-goals-${lang}-${raid}`,
        whole = async (what: string) => {
          expect(
            await resultsProblems(page, { inset: NO_INSET, touch: true }),
            what,
          ).toEqual([]);
          await expectNoFontFallback(page, what);
          await expectMarksWhole(page, what);
          await snap(page, info, what);
        };
      await whole(name);
      // Too long for the front: their stars stay, the words are in Details.
      const away = await page.locator(".rx-goals.is-stars").count();
      if (away) {
        await page.locator("#result-details").click();
        await settle(page);
        await whole(`${name}-details`);
      }
      const rows = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            ".rx-goals:not(.is-stars) .story-goal-words",
          ),
        ).map((w) => {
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
        expect(lines, `${lang}: "${text}"`).toBeLessThanOrEqual(away ? 3 : 2);
      }
      if (away) await page.locator(".rx-sheet [data-ui-close]").click();
    }
    await page.close();
  });

test("Reduce motion shows the stars won at once", async ({ browser }) => {
  const page = await browser.newPage({ viewport: SMALL });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openStage(page, "es", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  await tell(page, twoStars());
  await expect(page.locator(".rx-goals .is-met")).toHaveCount(2);
  // At once: nothing animates, every star won is fully shown, no ring.
  expect(
    await page.evaluate(() =>
      Array.from(document.querySelectorAll(".rx-goals .is-met")).map((s) => [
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
  const page = await browser.newPage({ viewport: SMALL });
  await openStage(page, "vi", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  // Nothing is fetched while the stars come in: their sounds were fetched
  // and decoded behind the stage's loading screen (matchSounds), their art is the
  // screen's own.
  await expect(page.locator("#arena-overlay .rx")).toHaveCount(1);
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
  const sheet = page.locator("#arena-overlay .rx");
  await expect(sheet.locator(".rx-goals .is-met")).toHaveCount(3);
  await expect(sheet.locator(".story-stars-glow")).toHaveCount(1);
  // The reveal runs to its end: every star shown, every ring and light
  // gone again, three goals met.
  await showOver(page);
  expect(
    await page.evaluate(() => {
      const op = (s: string) =>
        Array.from(document.querySelectorAll(s)).map(
          (e) => getComputedStyle(e).opacity,
        );
      return {
        stars: op(".rx-goals .is-met .story-star-won"),
        rings: op(".story-star-ring"),
        lights: op(".story-goal-glow, .story-stars-glow"),
        met: document.querySelectorAll(".rx-goals .is-met").length,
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
  const page = await browser.newPage({ viewport: SMALL });
  await openStage(page, "es", "c1-t2", "ffa");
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
  await resultsTakePresses(page);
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
// (chest-reveal.ts; docs/story-rewards.md): its card fades up, the ready
// chest fades into the open one, its prizes come in; nothing blinks, and
// at the end only the open chest shows.
test("a chest opened by the win gets its own beat", async ({
  browser,
}, info) => {
  const page = await browser.newPage({ viewport: SMALL });
  const errors = await openStage(page, "vi", "c1-t2", "ffa");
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
  const card = page.locator("#arena-overlay .rx-chest");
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
  await showOver(page);
  expect(
    await card.evaluate((c) => ({
      card: getComputedStyle(c).opacity,
      ready: getComputedStyle(c.querySelector(".chest-art.is-ready")!).opacity,
      open: getComputedStyle(c.querySelector(".chest-art.is-open")!).opacity,
    })),
  ).toEqual({ card: "1", ready: "0", open: "1" });
  await snap(page, info, "story-results-chest-vi-667x375");
  expect(errors).toEqual([]);
  await page.close();
});

// The most at once: a Keeper's first clear, its note and both leads' third
// hearts with their shards. The smallest phone shows it all, in every
// chapter, with nothing to scroll to. (The finale ends with no Keeper, but a
// level still owed is paid at the next win: friendship.ts, friendPayoutsDue.)
for (const lang of ["es", "vi"] as const)
  for (const { id, finale, leads } of STORY_CHAPTERS)
    test(`${id}'s Keeper raises its leads' friendships, in sight (${lang})`, async ({
      browser,
    }, info) => {
      const page = await browser.newPage({ viewport: SMALL });
      const errors = await openStage(page, lang, finale, "ffa");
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
      await showOver(page);
      await settle(page);
      const name = `story-results-friends-${id}-${lang}`;
      await snap(page, info, name);
      expect(
        await resultsProblems(page, { inset: NO_INSET, touch: true }),
      ).toEqual([]);
      await expectMarksWhole(page, name);
      expect(errors).toEqual([]);
      await page.close();
    });

/** A tap shows the rest of the show at once, and it stays shown. */
test("a tap finishes the stars and the chest", async ({ browser }) => {
  const page = await browser.newPage({ viewport: SMALL });
  await openStage(page, "vi", "c1-t2", "ffa");
  await push(page, `s.phase = "finished"; s.winner = "me";`);
  await tell(page, twoStars());
  const lit = page.locator(".rx-goals .is-met");
  await expect(lit).toHaveCount(2);
  await page.locator(".rx-head h2").click();
  expect(
    await page
      .locator(".rx-goals .is-met .story-star-won")
      .evaluateAll((stars) => stars.map((s) => getComputedStyle(s).opacity)),
  ).toEqual(["1", "1"]);
  await page.close();
});
