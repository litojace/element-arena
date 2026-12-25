import { expect, test, type Browser, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  openHub,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
  startPractice,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// After a match, in every language (apps/client/src/i18n/areas/results/,
// docs/localization.md): the result sheet's reward tiles, the recap and
// records, the reward reveal, the daily gift and the first match's coach
// hold in Vietnamese, Spanish, Chinese, Japanese and Korean what their own
// specs hold in English (result-rewards, reward-reveal, daily-gift,
// battle-coach), on the smallest phone held sideways, with the Dynamic
// Island, and on a desktop: every word whole, nothing over another, inside
// the safe area, buttons side by side one size.
//
// One phone opens the game once and is looked at in both phone sizes (the
// window turned to the next size), so the spec stays short.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const PHONE = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
];
const DESKTOP = [{ width: 1440, height: 900, phone: false, island: false }];
const DEVICES = [
  { name: "phone", sizes: PHONE },
  { name: "desktop", sizes: DESKTOP },
];
type Size = (typeof PHONE)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const NO_INSET = { left: 0, right: 0, bottom: 0, top: 0 };

async function open(
  browser: Browser,
  lang: Locale,
  size: Size,
  before: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  const page = await context.newPage();
  await skipTour(page);
  // As `?lang=` leaves it (i18n/index.ts): the language kept.
  await page.addInitScript((id) => {
    localStorage.setItem("ea-locale", id);
  }, lang);
  await before(page);
  const errors = await openHub(page);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);
  return { context, page, errors };
}
/** The window at `size`, with its safe-area insets. */
async function turnTo(page: Page, size: Size) {
  await page.setViewportSize({ width: size.width, height: size.height });
  await setInsets(page, size.island ? ISLAND : NO_INSET);
  // The scene switch takes its place for the new width on the next frame
  // (scene-switch-place.ts): measured at once, it still stood where the
  // wider window had it, over the coins ("scenes overlaps coins", CI only).
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
}
/** Every running animation at its end (a card's flip, a tile's pop). */
const finishMotion = (page: Page) =>
  page.evaluate(() => {
    for (const a of document.getAnimations())
      if (a.effect?.getTiming().iterations !== Infinity) a.finish();
  });

/**
 * What is wrong with the words and boxes: a line in `whole` cut or ellipsed
 * (wider than its box), a box in `boxes` outside the screen's safe area, a
 * box in `across` (in a part that scrolls up and down) past its left or
 * right edge.
 */
async function problems(
  page: Page,
  size: Size,
  o: { whole: string[]; boxes: string[]; across?: string[] },
) {
  await settle(page);
  return page.evaluate(
    ({ whole, boxes, across, inset }) => {
      const out: string[] = [];
      const shown = (e: Element) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      for (const sel of whole)
        for (const e of Array.from(
          document.querySelectorAll<HTMLElement>(sel),
        ).filter(shown))
          if (
            e.scrollWidth >
            e.clientWidth +
              (getComputedStyle(e).textOverflow === "ellipsis" ? 0 : 1)
          )
            out.push(`cut: ${sel} "${e.textContent?.trim()}"`);
      for (const sel of [...boxes, ...across])
        for (const e of Array.from(document.querySelectorAll(sel)).filter(
          shown,
        )) {
          const r = e.getBoundingClientRect();
          const sideways =
            r.left < inset.left - 0.5 ||
            r.right > innerWidth - inset.right + 0.5;
          if (
            sideways ||
            (!across.includes(sel) &&
              (r.top < -0.5 || r.bottom > innerHeight - inset.bottom + 0.5))
          )
            out.push(
              `outside: ${sel} ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}`,
            );
        }
      return out;
    },
    {
      whole: o.whole,
      boxes: o.boxes,
      across: o.across ?? [],
      inset: size.island ? ISLAND : NO_INSET,
    },
  );
}
const layout = (page: Page, size: Size) =>
  layoutProblems(page, {
    inset: size.island ? ISLAND : undefined,
    phone: size.phone,
  });

// ---------------------------------------------------------------- results

const AT = "2026-11-26T20:00:00Z";
/** The match `ref` gave 250 XP, from level 1 to 3 (result-rewards.spec). */
const journey = (ref: string) => ({
  xp: 260,
  recent: [
    { ref, amount: 75, source: "match", at: AT },
    { ref: "2026-11-26:1", amount: 50, source: "mission", at: AT },
    { ref: `match:${ref}`, amount: 75, source: "spark", at: AT },
    { ref: "mission:2026-11-26:1", amount: 50, source: "spark", at: AT },
  ],
  season: {
    id: "2026-11",
    xp: 900,
    week: "2026-W48",
    goals: {},
    completed: [],
    tiers: 30,
    tierXp: 800,
    itemTiers: [5, 12, 20, 30],
  },
  spark: { day: "2026-11-26", used: 125, limit: 500 },
  unlocked: [],
});
async function beforeResult(page: Page) {
  await page.addInitScript(
    ({ journey }) => {
      const w = window as any;
      w.__economyPatch = {
        journey: { ...journey, xp: 10, recent: [] },
        balance: 120,
      };
      w.__after = { journey, balance: 215 };
      w.__progress = {
        matches: 5,
        wins: 3,
        fighters: { voltkit: { matches: 5, wins: 3 } },
        achievements: [],
        season: { id: "2026-11", matches: 5, wins: 3 },
      };
      localStorage.setItem(
        "arena-unlocks:11111111-1111-4111-8111-111111111111",
        "9",
      );
    },
    { journey: journey("match:rw-lang") },
  );
}
/**
 * The rating news: on a phone a new tier (Spark I to Flare III, the longest
 * news), on a desktop a step up (Spark III to Spark II).
 */
const RATING = {
  newTier: {
    rating: 1110,
    before: 1090,
    matches: 9,
    rank: "Flare III",
    previousRank: "Spark I",
    next: { name: "Flare II", at: 1140 },
  },
  rankUp: {
    rating: 1040,
    before: 1012,
    matches: 9,
    rank: "Spark II",
    previousRank: "Spark III",
    next: { name: "Spark I", at: 1070 },
  },
};
/** A rated duel just won; then the server saved it. */
async function finishAndSave(page: Page, rating: object) {
  await page.evaluate(() => (window as any).__room("practice"));
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate((rating) => {
    const w = window as any;
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "match-report"
        ? {
            ok: true,
            report: {
              confirmed: true,
              records: [{ id: "kai-id", name: "Kai", wins: 2, losses: 1 }],
              achievements: [],
              rating,
            },
          }
        : reply(ev, data);
    delete w.__snap.practice;
    const rival = w.__snap.players.find((p: any) => p.id !== "me");
    rival.name = "Kai";
    Object.assign(w.__snap, {
      phase: "finished",
      matchId: "rw-lang",
      winner: "me",
      vsBot: null,
      activityStatus: "saved",
      scores: { me: 3, [rival.id]: 1 },
    });
    w.__push();
  }, rating);
  await expect(page.locator(".action-overlay h2")).toBeVisible();
  await page.evaluate(() => {
    const w = window as any;
    w.__economyPatch = w.__after;
    w.__sock.fire("economy-changed");
  });
  await expect(page.locator('.rw-tile[data-rw="xp"]')).toBeVisible();
  await page.evaluate(() => (window as any).__push());
  await expect(page.locator(".rw-tile")).toHaveCount(5);
  // The celebration run to its end; the rank's toast (main.ts) would cover
  // the tiles in the pictures.
  await finishMotion(page);
  await page.evaluate(() =>
    document.getElementById("toast")?.classList.remove("show"),
  );
}

for (const lang of LANGS)
  for (const device of DEVICES)
    test(`results in ${lang} fit on a ${device.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(90_000);
      const m = MESSAGES[lang];
      const phone = device.name === "phone";
      const { context, page, errors } = await open(
        browser,
        lang,
        device.sizes[0],
        beforeResult,
      );
      try {
        await finishAndSave(page, phone ? RATING.newTier : RATING.rankUp);
        const tiles = page.locator(".rw-tile");
        await expect(tiles.nth(0).locator(".rw-label")).toHaveText(
          m["results.xp.label"],
        );
        await expect(tiles.nth(0).locator(".rw-burst")).toHaveText(
          m["results.xp.burst"],
        );
        await expect(tiles.nth(1).locator(".rw-burst")).toHaveText(
          m[phone ? "results.rank.burst.newTier" : "results.rank.burst.up"],
        );
        await expect(tiles.nth(2).locator(".rw-burst")).toHaveText(
          m["results.season.burst"],
        );
        await expect(tiles.nth(3).locator(".rw-burst")).toHaveText(
          m["results.mastery.tier.Bronze"],
        );
        await expect(tiles.nth(4).locator(".rw-note")).toHaveText(
          m["results.coins.note"],
        );
        await expect(page.locator(".recap thead th").nth(1)).toHaveText(
          m["results.recap.dealt"],
        );
        for (const size of device.sizes) {
          await turnTo(page, size);
          const scroll = page.locator("#arena-overlay .panel-scroll");
          await scroll.evaluate((el) => (el.scrollTop = 0));
          // Each tile's words whole; its news (LEVEL UP) inside the tile
          // and clear of its label; its note in at most two lines.
          await settle(page);
          const tileBoxes = await tiles.evaluateAll((els) =>
            els.map((t) => {
              const r = t.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(t.querySelector(".rw-label")!);
              const words = range.getBoundingClientRect();
              const burst = t
                .querySelector(".rw-burst")
                ?.getBoundingClientRect();
              const note = t.querySelector<HTMLElement>(".rw-note");
              return {
                id: (t as HTMLElement).dataset.rw,
                burst: burst
                  ? {
                      inside:
                        burst.left >= r.left - 0.5 &&
                        burst.right <= r.right + 0.5 &&
                        burst.top >= r.top - 0.5,
                      // Measured to the words' own end: a label's box can
                      // run on under the news.
                      gap: burst.left - words.right,
                    }
                  : null,
                noteLines: note
                  ? Math.round(
                      note.getBoundingClientRect().height /
                        parseFloat(getComputedStyle(note).lineHeight),
                    )
                  : 0,
              };
            }),
          );
          const at = label(size);
          for (const t of tileBoxes) {
            if (t.burst) {
              expect
                .soft(t.burst.inside, `${at}: ${t.id}'s news inside its tile`)
                .toBe(true);
              expect
                .soft(t.burst.gap, `${at}: ${t.id}'s news clear of its label`)
                .toBeGreaterThanOrEqual(4);
            }
            expect
              .soft(t.noteLines, `${at}: ${t.id}'s note lines`)
              .toBeLessThanOrEqual(2);
          }
          expect
            .soft(
              await problems(page, size, {
                whole: [
                  ".rw-label",
                  ".rw-value",
                  ".rw-note",
                  ".rw-burst",
                  ".rw-levelup",
                  ".recap th",
                  ".records",
                  ".records > span",
                ],
                boxes: [],
                across: [".rw-tile", ".rw-levelup", ".recap", ".records"],
              }),
              at,
            )
            .toEqual([]);
          // A heading fits inside its column's padding: at 67.4 px in a 66 px
          // column RECIBIDO passed or failed by how the browser rounded.
          expect
            .soft(
              await page.locator(".recap thead th").evaluateAll((heads) =>
                heads.flatMap((th) => {
                  const words = document.createRange();
                  words.selectNodeContents(th);
                  const css = getComputedStyle(th);
                  const room =
                    th.getBoundingClientRect().width -
                    parseFloat(css.paddingLeft) -
                    parseFloat(css.paddingRight);
                  const width = words.getBoundingClientRect().width;
                  return width <= room
                    ? []
                    : [`${th.textContent}: ${width} px in ${room} px`];
                }),
              ),
              `${at}: headings inside their columns`,
            )
            .toEqual([]);
          expect.soft(await layout(page, size), at).toEqual([]);
          await expectMarksWhole(page, `results-${lang}-sheet-${at}`);
          await snap(page, info, `results-${lang}-sheet-${at}`);
          // The recap and records, scrolled to on a phone.
          await scroll.evaluate((el) => (el.scrollTop = el.scrollHeight));
          await expectMarksWhole(page, `results-${lang}-recap-${at}`);
          await snap(page, info, `results-${lang}-recap-${at}`);
        }

        // The reward reveal over it: an appearance with Equip now, then a
        // title.
        const path = new URL(
          "../../apps/client/src/reward-reveal.ts",
          import.meta.url,
        ).pathname;
        await page.evaluate(async (path) => {
          const r = await import(/* @vite-ignore */ `/@fs${path}`);
          const { RAID_REWARDS } = await import(
            /* @vite-ignore */ `/@fs${path.replace("apps/client/src/reward-reveal.ts", "packages/shared/src/raid.ts")}`
          );
          const pick = (id: string) =>
            RAID_REWARDS.find((x: { id: string }) => x.id === id);
          void r.showRewardReveal(
            [pick("conqueror"), pick("mountain-conqueror")],
            "voltkit",
            document.body,
            async () => {},
          );
        }, path);
        const reveal = page.locator("#reward-reveal");
        await expect(reveal.locator(".reveal-card")).toHaveClass(/is-flipped/);
        await expect(reveal.locator(".reveal-eyebrow")).toHaveText(
          m["results.reveal.count"].replace("{i}", "1").replace("{n}", "2"),
        );
        await expect(reveal.locator(".reveal-wear")).toHaveText(
          m["results.reveal.equip"],
        );
        const revealCheck = async (name: string) => {
          for (const size of [...device.sizes].reverse()) {
            await turnTo(page, size);
            await finishMotion(page);
            const at = label(size);
            expect
              .soft(
                await problems(page, size, {
                  whole: [
                    ".reveal-eyebrow",
                    ".reveal-slot",
                    ".reveal-name",
                    ".reveal-source",
                    ".reveal-actions button",
                  ],
                  boxes: [
                    ".reveal-card",
                    ".reveal-actions button",
                    ".reveal-hint",
                  ],
                }),
                `${name} ${at}`,
              )
              .toEqual([]);
            // Buttons side by side: one height, one top edge, labels whole.
            const row = await page.evaluate(() =>
              Array.from(
                document.querySelectorAll<HTMLElement>(
                  "#reward-reveal .reveal-actions button",
                ),
              ).map((b) => {
                const r = b.getBoundingClientRect();
                return {
                  text: b.textContent?.trim(),
                  h: r.height,
                  top: r.top,
                  whole: b.scrollWidth <= b.clientWidth + 1,
                };
              }),
            );
            for (const b of row) {
              expect.soft(b.whole, `${at}: ${b.text} whole`).toBe(true);
              expect
                .soft(Math.abs(b.h - row[0].h), `${at}: ${b.text} height`)
                .toBeLessThan(1);
              expect
                .soft(Math.abs(b.top - row[0].top), `${at}: ${b.text} top`)
                .toBeLessThan(1);
              if (size.phone)
                expect
                  .soft(b.h, `${at}: ${b.text} a finger tall`)
                  .toBeGreaterThanOrEqual(40);
            }
            await expectMarksWhole(page, `results-${lang}-${name}-${at}`);
            await snap(page, info, `results-${lang}-${name}-${at}`);
          }
        };
        await revealCheck("reveal-wear");
        await reveal.locator(".reveal-next").click();
        await expect(reveal.locator(".reveal-next")).toHaveText(
          m["results.reveal.awesome"],
        );
        await revealCheck("reveal-title");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

/**
 * The sheet's main button on a finished match: the block's room left and
 * right of its icon and words (the block is drawn behind, inset, ::before),
 * the room rule 5 asks for (1.1em, CLAUDE.md), and how near the row of
 * buttons comes to the screen's edge.
 */
const mainButtonRoom = (page: Page) =>
  page.evaluate(() => {
    const row = document.querySelector("#arena-overlay .result-actions")!;
    const button = row.querySelector("#rematch")!;
    const box = button.getBoundingClientRect();
    const block = getComputedStyle(button, "::before");
    const parts = [...button.querySelectorAll("svg, span")].map((e) =>
      e.getBoundingClientRect(),
    );
    const buttons = [...row.children].map((e) => e.getBoundingClientRect());
    return {
      left:
        Math.min(...parts.map((r) => r.left)) -
        (box.left + parseFloat(block.left)),
      right:
        box.right -
        parseFloat(block.right) -
        Math.max(...parts.map((r) => r.right)),
      asked: 1.1 * parseFloat(getComputedStyle(button).fontSize),
      edge: Math.min(
        ...buttons.map((r) => Math.min(r.left, innerWidth - r.right)),
      ),
    };
  });

// Spanish "JUGAR OTRA VEZ" had 8 px of its block on the left and 3 on the
// right, and its row ran into the sheet's 16 px margin on the smallest phone.
for (const lang of ["en", ...LANGS] as Locale[])
  test(`the results' main button has room round its label in ${lang}`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await open(
      browser,
      lang,
      PHONE[0],
      beforeResult,
    );
    try {
      await finishAndSave(page, RATING.newTier);
      for (const end of ["people-won", "bot-won", "bot-lost"] as const) {
        await page.evaluate((end) => {
          const w = window as any;
          const rival = w.__snap.players.find((p: any) => p.id !== "me");
          w.__snap.vsBot = end === "people-won" ? null : "hard";
          w.__snap.winner = end === "bot-lost" ? rival.id : "me";
          w.__push();
        }, end);
        const sheet = page.locator("#arena-overlay .match-sheet");
        await expect(sheet).toHaveClass(
          end === "bot-lost" ? /is-defeat/ : /is-victory/,
        );
        // Another fighter only against a bot, someone to add only against
        // people (the fake's stranger stays in the room, so it goes here).
        await expect(page.locator("#change-fighter")).toHaveCount(
          end === "people-won" ? 0 : 1,
        );
        if (end !== "people-won")
          await sheet
            .locator("[data-add-friend]")
            .evaluateAll((buttons) => buttons.forEach((b) => b.remove()));
        for (const [width, height] of [
          [667, 375],
          [844, 390],
        ]) {
          await turnTo(page, { width, height, phone: true, island: false });
          await settle(page);
          const at = `${lang}, ${end} at ${width}x${height}`;
          const room = await mainButtonRoom(page);
          expect(
            Math.min(room.left, room.right),
            `${at}: room beside the label`,
          ).toBeGreaterThan(room.asked - 0.6);
          expect(
            Math.abs(room.left - room.right),
            `${at}: label off the block's middle`,
          ).toBeLessThanOrEqual(1);
          expect(
            room.edge,
            `${at}: row to the screen's edge`,
          ).toBeGreaterThanOrEqual(16);
          await snap(page, info, `result-button-${lang}-${end}-${width}`);
        }
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// ------------------------------------------------------------- daily gift

const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(
    new Date(),
  );
/** A first week's day 7, its aura waiting (daily-gift.spec). */
async function beforeGift(page: Page) {
  await page.addInitScript((today) => {
    const w = window as any;
    w.__gift = { today, day: 7, claimed: false, weeks: 0, ownsItem: false };
    w.__giftGiven = { day: 7, coins: 0, xp: 0, item: "firefly-aura" };
    w.__giftAfter = { ownsItem: true };
    w.__economyCalls = 0;
  }, today());
}

for (const lang of LANGS)
  for (const device of DEVICES)
    test(`the daily gift in ${lang} fits on a ${device.name}`, async ({
      browser,
    }, info) => {
      // Three screens, each with the language checks (expectMarksWhole: in
      // Vietnamese the font check and five screenshots, whole at
      // 1440x900). On CI the Vietnamese desktop one passed in 39 to 59.6 s
      // in 21 of 22 full runs of main (10 to 13 Dec), by how fast its
      // runner was, and ran out of the 60 s it had on three tries (the
      // issue #1234). So: twice the slowest it has passed in.
      test.setTimeout(120_000);
      const m = MESSAGES[lang];
      const { context, page, errors } = await open(
        browser,
        lang,
        device.sizes[0],
        beforeGift,
      );
      try {
        const modal = page.locator("[data-gift] .gift-modal");
        await expect(modal).toBeVisible();
        await expect(modal.locator(".ui-kicker")).toHaveText(
          m["results.gift.kicker"].replace("{day}", "7").replace("{days}", "7"),
        );
        const check = async (name: string) => {
          for (const size of device.sizes) {
            await turnTo(page, size);
            const at = label(size);
            expect
              .soft(
                await problems(page, size, {
                  whole: [
                    ".gift-modal .ui-kicker",
                    ".gift-modal .ui-title",
                    ".gift-day small",
                    ".gift-day b",
                    ".gift-modal .ui-btn",
                  ],
                  boxes: [".gift-modal"],
                }),
                `${name} ${at}`,
              )
              .toEqual([]);
            expect.soft(await layout(page, size), `${name} ${at}`).toEqual([]);
            await expectMarksWhole(page, `results-${lang}-${name}-${at}`);
            await snap(page, info, `results-${lang}-${name}-${at}`);
          }
        };
        await check("gift-waiting");
        await modal.locator("[data-gift-claim]").click();
        // The aura on the reward card, Equip now beside Later.
        const card = page.locator("#reward-reveal");
        await expect(card.locator(".reveal-card")).toHaveClass(/is-flipped/);
        await expect(card.locator(".reveal-source")).toHaveText(
          m["results.gift.source"].replace("{day}", "7"),
        );
        await expect(card.locator(".reveal-next")).toHaveText(
          m["results.reveal.later"],
        );
        await finishMotion(page);
        const size = device.sizes.at(-1)!;
        expect
          .soft(
            await problems(page, size, {
              whole: [
                ".reveal-eyebrow",
                ".reveal-slot",
                ".reveal-source",
                ".reveal-actions button",
                ".reveal-hint",
              ],
              boxes: [".reveal-card", ".reveal-actions button"],
            }),
          )
          .toEqual([]);
        await expectMarksWhole(
          page,
          `results-${lang}-gift-reveal-${label(size)}`,
        );
        await snap(page, info, `results-${lang}-gift-reveal-${label(size)}`);
        await card.locator(".reveal-next").click();
        await expect(card).toHaveCount(0);
        await expect(modal.locator(".ui-title")).toHaveText(
          m["results.gift.title.given"]
            .replace("{day}", "7")
            .replace("{gift}", m["shop.look.firefly-aura"]),
        );
        await check("gift-claimed");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// ------------------------------------------------------------------ coach

async function beforeCoach(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__economyPatch = {
      journey: {
        xp: 0,
        recent: [],
        season: {
          id: "2026-10",
          xp: 0,
          week: "2026-W43",
          goals: {},
          completed: [],
        },
        unlocked: [],
      },
    };
    w.__accountPatch = { title: null, titleColor: null };
  });
}

for (const lang of LANGS)
  for (const device of DEVICES)
    test(`the coach in ${lang} fits on a ${device.name}`, async ({
      browser,
    }, info) => {
      const m = MESSAGES[lang];
      const phone = device.name === "phone";
      const { context, page, errors } = await open(
        browser,
        lang,
        device.sizes[0],
        beforeCoach,
      );
      try {
        await page.evaluate(() => (window as any).__room("practice"));
        await startPractice(page);
        await page.evaluate(() => {
          const w = window as any;
          delete w.__snap.practice;
          w.__snap.vsBot = "easy";
        });
        await pushUntilBattle(page);
        const coach = page.locator("#battle-coach");
        await expect(coach).toHaveAttribute("data-step", "move");
        await expect(coach.locator("span").first()).toHaveText(
          phone ? m["results.coach.move.touch"] : m["results.coach.move"],
        );
        if (phone)
          await expect(coach.locator("kbd")).toHaveText(
            m["results.coach.key.stick"],
          );
        for (const size of device.sizes) {
          await turnTo(page, size);
          expect
            .soft(
              await problems(page, size, {
                whole: [
                  "#battle-coach",
                  "#battle-coach > span",
                  "#battle-coach kbd",
                ],
                boxes: ["#battle-coach"],
              }),
              label(size),
            )
            .toEqual([]);
          await expectMarksWhole(page, `results-${lang}-coach-${label(size)}`);
          await snap(page, info, `results-${lang}-coach-${label(size)}`);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
