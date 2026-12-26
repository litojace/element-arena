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
// docs/localization.md): the reward reveal, the daily gift and the first
// match's coach hold in Vietnamese, Spanish, Chinese, Japanese and Korean
// what their own specs hold in English (reward-reveal, daily-gift,
// battle-coach; the results themselves: results-fit.spec.ts), on the
// smallest phone held sideways, with the Dynamic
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

// ----------------------------------------------------------- reward reveal

for (const lang of LANGS)
  for (const device of DEVICES)
    test(`the reward reveal in ${lang} fits on a ${device.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(90_000);
      const m = MESSAGES[lang];
      const { context, page, errors } = await open(
        browser,
        lang,
        device.sizes[0],
        async () => {},
      );
      try {
        // An appearance with Equip now, then a title.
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
