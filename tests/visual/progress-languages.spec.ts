import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { shopServer } from "./shop-server";
import { namesRoom } from "./clamped-marks";
import { expectMarksWhole } from "./marks-cut";

// Missions (with the daily gift on top), the Journey's three tabs and the
// Shop's Pets tab in Vietnamese, Spanish, Chinese, Japanese and Korean
// (i18n/areas/progress/), on the smallest phone held sideways, with the
// Dynamic Island, and on a desktop: what missions, journey and pets.spec
// hold in English. The shared layout rules pass (ui-measure.ts: buttons in
// a group one size, labels whole, a finger's reach, inside the safe area),
// and no title, tab, tag or button's words are cut or run out of their box.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
/** iPads held sideways: the 11-inch and the older 9.7-inch. */
const IPADS = [
  { width: 1180, height: 820 },
  { width: 1024, height: 768 },
];
const label = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;

// 21:30 in California on Wednesday 4 Nov 2026: missions renew in 2 h 30 min.
const SERVER_TIME = Date.parse("2026-11-05T05:30:00Z");
const today = "2026-11-04";
const MISSIONS = [
  ["play-2", "easy", "Play 2 matches", 2, 2, 40, true],
  ["raid-play-1", "easy", "Finish a raid, win or lose", 0, 1, 40, false],
  ["earth-water", "medium", "Win a match as Terradon or Tidefin", 0, 1, 70],
  ["pvp-wins-2", "medium", "Win 2 matches against players", 0, 2, 70, false],
  ["teams-unharmed", "hard", "Win a 2v2 without being knocked out", 0, 1, 120],
  ["raid-solo-p2", "hard", "Clear 2 raids with no downs", 0, 2, 120, false],
].map(([id, tier, text, progress, target, coins, done], slot) => ({
  day: today,
  slot,
  id,
  tier,
  text,
  progress,
  target,
  coins,
  done: !!done,
}));
const JOURNEY = {
  xp: 61550 + 1200,
  recent: [],
  season: {
    id: "2026-11",
    xp: 14600,
    week: "2026-11-02",
    goals: { play: 3, skills: 50, raids: 1, arcade: 0 },
    completed: ["skills"],
    tiers: 30,
    tierXp: 1200,
    itemTiers: [5, 12, 20, 30],
  },
  spark: { day: today, used: 120, limit: 500 },
  unlocked: [],
};

/** The Pets tab's own parts (the fitting room around them is another screen's). */
const PETS_PARTS = ".fit-room :is(.pet-stage, .fit-body, .ui-panel-foot)";

/** Words cut short or spilling out of their box, in `root`. */
async function cut(page: Page, root: string) {
  await settle(page);
  return page.evaluate((root) => {
    const sel = [
      "button",
      ".ui-btn",
      "[role=tab]",
      ".ui-title",
      ".ui-kicker",
      ".ui-h",
      ".ui-tag",
      ".ui-timer",
      ".missions-diff",
      ".missions-paid",
      ".missions-sum > *",
      ".missions-streak-text",
      ".journey-tier em",
      ".journey-prize > *",
      ".journey-lvl-text > *",
      ".journey-tier-count",
      ".journey-row > *",
      ".journey-banner-spark > *",
      ".journey-foot-text > *",
      ".pet-card > *",
      ".pet-card-status",
      ".pet-power-head > *",
      ".pet-skins-head > *",
      ".fit-foot-text > *",
    ]
      .map((s) => `${root} ${s}`)
      .join(",");
    // A season tier's words stay inside its tile (a long kind wrapped
    // under the tile's edge).
    const spill = Array.from(
      document.querySelectorAll<HTMLElement>(`${root} .journey-tier > em`),
    )
      .filter((e) => {
        const r = e.getBoundingClientRect();
        const tile = e.parentElement!.getBoundingClientRect();
        return r.height > 0 && r.bottom > tile.bottom + 1;
      })
      .map((e) => `tile: ${e.textContent!.trim()}`);
    return Array.from(document.querySelectorAll<HTMLElement>(sel))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        const s = getComputedStyle(e);
        if (!r.width || !r.height || s.visibility === "hidden") return false;
        // Icon buttons (Close, ↻) have no words to cut.
        if (!e.textContent!.trim()) return false;
        // A scrolling row (the season road) runs sideways on purpose.
        if (/(auto|scroll)/.test(s.overflowX)) return false;
        return (
          e.scrollWidth > e.clientWidth + 1 ||
          (s.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth)
        );
      })
      .map((e) => `${e.className || e.tagName}: ${e.textContent!.trim()}`)
      .concat(spill);
  }, root);
}

async function check(
  page: Page,
  root: string,
  o: { inset?: Insets; phone: boolean },
  what: string,
) {
  expect(await layoutProblems(page, o), `${what}: layout`).toEqual([]);
  expect(await cut(page, root), `${what}: words cut`).toEqual([]);
}

/** The Levels tab's tiles whose parts overlap or leave the tile. */
const tilesOverfull = (page: Page) =>
  page.locator(".journey-prize").evaluateAll((tiles) =>
    tiles
      .filter((tile) => {
        const box = tile.getBoundingClientRect();
        // From its words: a name's room for its marks lies over the line
        // above it (themes/poster/vietnamese.css).
        const parts = Array.from(tile.children, (c) => {
          const { top, bottom } = c.getBoundingClientRect();
          return {
            top: top + parseFloat(getComputedStyle(c).paddingTop),
            bottom,
          };
        });
        return parts.some(
          (p, i) =>
            p.top < box.top ||
            p.bottom > box.bottom + 0.5 ||
            (i > 0 && p.top < parts[i - 1].bottom - 0.5),
        );
      })
      .map((tile) => tile.querySelector("b")?.textContent),
  );

/** The rewards' names with less than 1 px round their marks: over the
 *  highest, under the lowest dot, between two lines, or past a title's
 *  gradient paint. */
const tightNames = async (page: Page) =>
  (await namesRoom(page, ".journey-prize b"))
    .filter((n) => Math.min(n.above, n.below, n.between, n.paint) < 1)
    .map((n) => JSON.stringify(n));

/**
 * How far the Missions title's lowest ink stays above the masthead's cream
 * line (3 px, drawn inside its foot). The line once covered the dots under
 * NHIỆM VỤ on a phone, which then read NHIÊM VU.
 */
const titleOverLine = (page: Page) =>
  page.locator(".missions-sheet .ui-title").evaluate((title) => {
    const head = title.closest(".ui-panel-head")!.getBoundingClientRect();
    const s = getComputedStyle(title);
    // An empty inline block's bottom sits on the words' baseline.
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0";
    title.append(probe);
    const baseline = probe.getBoundingClientRect().bottom;
    probe.remove();
    // Measured ten times larger: the canvas answers in whole pixels.
    const canvas = document.createElement("canvas").getContext("2d")!;
    canvas.font = `${s.fontWeight} ${parseFloat(s.fontSize) * 10}px ${s.fontFamily}`;
    const below =
      canvas.measureText(title.textContent!.toUpperCase())
        .actualBoundingBoxDescent / 10;
    return head.bottom - 3 - (baseline + below);
  });

/** How far the bonus's coin and number sit off the middle of its words, in
 * px, on the line over the missions ("1/3 done · all 3: 50"). */
const bonusOffWords = (page: Page) =>
  page
    .locator(".missions-sum > span")
    .first()
    .evaluate((line) => {
      const middle = (r: DOMRect) => r.top + r.height / 2;
      const words = document.createRange();
      words.selectNodeContents(line.querySelector("b")!);
      const price = line.querySelector(".ui-price")!;
      const at = middle(words.getBoundingClientRect());
      return ["svg", "span:not(.sr-only)"].map((part) =>
        Math.abs(
          middle(price.querySelector(part)!.getBoundingClientRect()) - at,
        ),
      );
    });

for (const lang of LANGS)
  for (const size of SIZES)
    test(`Missions, Journey and Pets in ${lang} fit at ${label(size)}`, async ({
      browser,
    }, info) => {
      // About twice its slowest CI time: vi at 1440x900 took 1.7 min on a
      // shard (14 Dec), and timed out at 150 s on a slower runner (#1276).
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        await page.addInitScript(
          ({ lang, missions, journey, serverTime, today }) => {
            localStorage.setItem("ea-locale", lang);
            const w = window as any;
            w.__missions = missions;
            w.__economyPatch = { journey };
            w.__serverTime = serverTime;
            // Today's gift, still to take: Missions' card offers Claim.
            w.__gift = {
              today,
              day: 3,
              claimed: false,
              weeks: 0,
              ownsItem: false,
            };
            w.__giftGiven = { day: 3, coins: 80, xp: 0, item: null };
          },
          {
            lang,
            missions: MISSIONS,
            journey: JOURNEY,
            serverTime: SERVER_TIME,
            today: new Intl.DateTimeFormat("en-CA", {
              timeZone: "America/Los_Angeles",
            }).format(new Date()),
          },
        );
        await shopServer(page, {
          balance: 900,
          pets: {
            pets: {
              quillpup: {
                adopted: true,
                trialUsed: true,
                powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
              },
            },
            skins: [],
            active: "quillpup",
            wearing: {},
          },
        });
        const errors = await openLobby(page);
        const inset = size.island ? ISLAND : undefined;
        if (inset) await setInsets(page, inset);
        const o = { inset, phone: size.phone };
        const m = MESSAGES[lang];
        const name = (s: string) => `progress-${lang}-${s}-${label(size)}`;

        // The gift's calendar may open by itself: put it away.
        const gift = page.locator("[data-gift]");
        await page.waitForTimeout(1000);
        if (await gift.count()) {
          await page.keyboard.press("Escape");
          await expect(gift).toHaveCount(0);
        }

        // Missions, the gift on top, then a mission's guide open.
        await page.click('.lobby-rail [data-lobby-action="missions"]');
        const sheet = page.locator(".missions-sheet");
        await expect(sheet.locator(".ui-title")).toHaveText(
          m["progress.missions.title"],
        );
        await expect(page.locator(".missions-row")).toHaveCount(6);
        await expect(sheet.locator(".missions-gift-open")).toHaveText(
          m["progress.gift.claim"],
        );
        await expect(page.locator(".missions-row").nth(2)).toContainText(
          m["progress.mission.earth-water"],
        );
        await check(page, ".missions-sheet", o, "Missions");
        expect
          .soft(await titleOverLine(page), "the title clears the head's line")
          .toBeGreaterThanOrEqual(2);
        for (const off of await bonusOffWords(page))
          expect
            .soft(off, "the bonus is centered on its words")
            .toBeLessThanOrEqual(0.75);
        await expectMarksWhole(page, name("missions"));
        await snap(page, info, name("missions"));
        await page.click('[data-mission-help="3"]');
        await expect(page.locator("#mission-guide-3")).toBeVisible();
        await check(page, ".missions-sheet", o, "Missions, a guide open");
        await page
          .locator(".missions-body")
          .evaluate((e) => e.scrollTo({ top: e.scrollHeight }));
        await check(page, ".missions-sheet", o, "Missions, scrolled down");
        await expectMarksWhole(page, name("missions-end"));
        await snap(page, info, name("missions-end"));
        await page.keyboard.press("Escape");
        await expect(sheet).toHaveCount(0);

        // The Journey: Season, Levels, Weekly arcade.
        await page.click("#lobby-journey");
        const room = page.locator(".journey-room");
        await expect(room.locator(".ui-title")).toHaveText(
          m["progress.journey.title"],
        );
        for (const tab of ["season", "levels", "arcade"] as const) {
          await page.click(`[data-ui-jtab="${tab}"]`);
          await expect(room).toHaveAttribute("data-journey-tab", tab);
          await expect(room.locator('[role="tab"]')).toHaveText([
            m["progress.journey.tab.season"],
            m["progress.journey.tab.levels"],
            m["progress.journey.tab.arcade"],
          ]);
          await check(page, ".journey-room", o, `Journey, ${tab}`);
          await expectMarksWhole(page, name(`journey-${tab}`));
          if (tab === "levels" && lang === "vi")
            expect.soft(await tightNames(page), "marks of names").toEqual([]);
          await snap(page, info, name(`journey-${tab}`));
          // An iPad is as wide as a small desktop, its reward tiles
          // narrower: "Marco Maestro Elemental" lost its end there.
          if (tab === "levels" && !size.phone) {
            for (const ipad of IPADS) {
              await page.setViewportSize(ipad);
              const at = `journey-levels-ipad-${ipad.width}x${ipad.height}`;
              await check(page, ".journey-room", o, at);
              expect(await tilesOverfull(page), `${at}: tiles`).toEqual([]);
              await expectMarksWhole(page, name(at));
              if (lang === "vi")
                expect.soft(await tightNames(page), `${at}: marks`).toEqual([]);
              await snap(page, info, name(at));
            }
            await page.setViewportSize({
              width: size.width,
              height: size.height,
            });
          }
          if (tab === "arcade") continue;
          await room
            .locator(".journey-body")
            .evaluate((e) => e.scrollTo({ top: e.scrollHeight }));
          await check(page, ".journey-room", o, `Journey, ${tab}, scrolled`);
          await expectMarksWhole(page, name(`journey-${tab}-end`));
          await snap(page, info, name(`journey-${tab}-end`));
        }
        await page.keyboard.press("Escape");
        await expect(room).toHaveCount(0);

        // The Shop's Pets tab: Quillpup out and awake, then Sproutling's
        // free day offered, a skin it can't afford in focus.
        await page.click('.lobby-rail [data-lobby-action="shop"]');
        await expect(page.locator(".fit-room")).toBeVisible();
        await page.click('[data-ui-section="pets"]');
        await expect(page.locator(".pet-grid .ui-tile")).toHaveCount(21);
        await expect(page.locator(".pet-skins-head small")).toHaveText(
          m["progress.pets.ownedCount"]
            .replace("{have}", "1")
            .replace("{total}", "21"),
        );
        await check(page, PETS_PARTS, o, "Pets");
        await expectMarksWhole(page, name("pets"));
        await snap(page, info, name("pets"));
        await page.click('[data-pet-species="sproutling"]');
        await expect(page.locator(".pet-plans > .ui-btn")).toHaveCount(4);
        await page.locator(".pet-grid .ui-tile").last().click();
        await expect(page.locator("[data-pet-buy]")).toBeVisible();
        await check(page, PETS_PARTS, o, "Pets, a skin to buy");
        await expectMarksWhole(page, name("pets-buy"));
        await snap(page, info, name("pets-buy"));
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
