// What the server saves arrives after the results are up: the line that says
// how the saving goes, the XP when its event was missed, and the card that
// hands over a cosmetic the match reached. And the longest names players can
// have. The results themselves: results-fit.spec.ts.
import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  SMALL,
  playOut,
  settled,
  type End,
} from "../../scripts/results-2-0/ends";
import { SEASON_THEMES, seasonTheme } from "../../packages/shared/src/journey";
import { colorOf, tokenColors } from "./css-color";
import { snap } from "./helpers";
import { resultsProblems } from "./results-check";
import { detailsText } from "./results-read";

const endOf = (name: string) => ENDS.find((e) => e.name === name)!;
async function ended(browser: Browser, end: End, lang: "en" | "vi" = "en") {
  const context = await browser.newContext({
      viewport: SMALL,
      isMobile: true,
      hasTouch: true,
    }),
    page = await context.newPage(),
    errors = await playOut(page, end, { inset: NO_INSET, lang });
  await expect(page.locator("#arena-overlay .rx")).toBeVisible();
  return { context, page, errors };
}
const fits = async (page: Page, what: string) =>
  expect(
    await resultsProblems(page, { inset: NO_INSET, touch: true }),
    what,
  ).toEqual([]);

test("the words on the saving are cream, and a sign says how it went", async ({
  browser,
}, info) => {
  const { context, page, errors } = await ended(browser, endOf("raid-clear"));
  const tokens = await tokenColors(page, ["--paper", "--tx-ok", "--tx-hot"]);
  for (const [status, tone, sign, token] of [
    ["pending", "is-busy", "", "--paper"],
    ["saved", "is-saved", "✓", "--tx-ok"],
    ["unavailable", "is-error", "!", "--tx-hot"],
  ] as const) {
    await page.evaluate((status) => {
      const w = window as any;
      w.__snap.raid.rewardStatus = status;
      w.__push();
    }, status);
    const line = `.rx-status.${tone}`,
      mark = page.locator(`${line} i`);
    await expect(page.locator(line)).toBeVisible();
    expect(await colorOf(page, line), status).toEqual(tokens["--paper"]);
    await expect(mark).toHaveCount(sign ? 1 : 0);
    if (sign) {
      await expect(mark).toHaveText(sign);
      expect(await colorOf(page, `${line} i`), status).toEqual(tokens[token]);
    }
    await snap(page, info, `results-saving-${status}`);
  }
  expect(errors).toEqual([]);
  await context.close();
});

// The rewards come into room that is held for them: the title, the score and
// the buttons don't move under a thumb already on its way.
for (const lang of ["en", "vi"] as const)
  test(`what stands while it saves stays there once saved (${lang})`, async ({
    browser,
  }) => {
    const { context, page } = await ended(browser, endOf("duel-saving"), lang);
    await expect(page.locator(".rx-status.is-busy")).toBeVisible();
    await settled(page);
    const places = () =>
        page
          .locator(".rx-mode, #rx-title, .rx-line, .rx-foot button")
          .evaluateAll((all) =>
            all.map((el) => Math.round(el.getBoundingClientRect().top)),
          ),
      before = await places();
    expect(before.length).toBeGreaterThanOrEqual(5);
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.activityStatus = "saved";
      w.__economyPatch = w.__after;
      w.__sock.fire("economy-changed");
      w.__push();
    });
    await expect(page.locator(".rx-reward.is-xp")).toBeVisible();
    await settled(page);
    expect(await places()).toEqual(before);
    await context.close();
  });

// The server saved the match, but its "economy-changed" never reached this
// game (an iPhone that went to the background just then and came back on a
// new connection). The results ask for the XP themselves instead of saying
// "Updating your XP…" for good (owner, 10 Dec 2026).
test("saved, but the economy-changed was missed: the XP still arrives", async ({
  browser,
}) => {
  const { context, page } = await ended(browser, {
    ...endOf("duel-win"),
    unsaved: true,
  });
  await expect(page.locator(".rx-status.is-busy")).toBeVisible();
  // The server has the XP; no event says so.
  await page.evaluate(() => {
    const w = window as any;
    w.__economyPatch = w.__after;
  });
  await expect(page.locator(".rx-reward.is-xp")).toBeVisible({
    timeout: 12_000,
  });
  await expect(page.locator(".rx-status.is-busy")).toHaveCount(0);
  await context.close();
});

// Equip now (owner, 30 Nov 2026): a cosmetic the match reached, here season
// tier 5's frame, is handed over on the reward card once the results stand.
test("a cosmetic the match reached comes on the reward card, once", async ({
  browser,
}, info) => {
  // 250 season XP from 3,850 to 4,100: tier 4 to tier 5.
  const { context, page, errors } = await ended(browser, {
    ...endOf("duel-win"),
    pay: { xpBefore: 5200, coins: 45, seasonXp: 4100 },
  });
  await page.evaluate(() => {
    const w = window as any;
    w.__equips = [];
    const fetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      if (!url.includes("/api/raids/equip")) return fetch(input, init);
      w.__equips.push(JSON.parse(String(init?.body)));
      return Response.json({ ok: true });
    };
  });
  const theme = seasonTheme("2026-12"),
    card = page.locator("#reward-reveal");
  await expect(card.locator(".reveal-card")).toHaveClass(/is-flipped/, {
    timeout: 10_000,
  });
  await expect(card.locator(".reveal-name")).toHaveText(
    `${SEASON_THEMES[theme].name} frame`,
  );
  await expect(card.locator(".reveal-source")).toHaveText(
    "Season tier 5 reward",
  );
  const equip = card.getByRole("button", { name: "Equip now" });
  await expect(equip).toBeFocused();
  for (const part of [card.locator(".reveal-card"), equip])
    await expect(part).toBeInViewport({ ratio: 1 });
  await snap(page, info, "results-reward-card");
  await equip.click();
  await expect(card.getByRole("button", { name: "Equipped ✓" })).toBeDisabled();
  expect(await page.evaluate(() => (window as any).__equips)).toEqual([
    { slot: "frame", item: `season-${theme}-frame` },
  ]);
  await card.locator(".reveal-next").click();
  await expect(card).toHaveCount(0);
  // Once per result: the words written again don't bring it back.
  await page.evaluate(() => (window as any).__push());
  await page.waitForTimeout(2500);
  await expect(card).toHaveCount(0);
  await fits(page, "after the card");
  expect(errors).toEqual([]);
  await context.close();
});

test("a match that reached no cosmetic shows no reward card", async ({
  browser,
}) => {
  const { context, page } = await ended(browser, endOf("duel-win"));
  await expect(page.locator(".rx-reward.is-xp")).toBeVisible();
  await page.waitForTimeout(2500);
  await expect(page.locator("#reward-reveal")).toHaveCount(0);
  await context.close();
});

// An Easy bot doesn't count for mastery (MASTERY_RULE, migration
// 20261206130000): Details says so.
test("an Easy bot win: Details says it doesn't count for mastery", async ({
  browser,
}) => {
  const { context, page } = await ended(browser, {
    ...endOf("bot-win"),
    end: endOf("bot-win").end.replace('"normal"', '"easy"'),
  });
  await expect(page.locator(".rx-reward.is-xp")).toBeVisible();
  expect(await detailsText(page)).toContain("count for mastery");
  await context.close();
});

/** Twenty characters, the most a name can have, the first the widest. */
const NAMES = `["WWWWWWWWWWWWWWWWWWWW", "Maximilian-the-Great", "Bartholomew_Crumpets", "Anastasia Nightshade"].forEach((name, i) => { if (s.players[i]) s.players[i].name = name; });`;
for (const name of ["duel-win", "teams-win", "ffa-third", "raid-four"])
  test(`the longest names fit: ${name}`, async ({ browser }, info) => {
    const end = endOf(name),
      { context, page, errors } = await ended(browser, {
        ...end,
        end: `${end.end} ${NAMES}`,
      });
    await settled(page);
    await fits(page, "beside the court");
    await snap(page, info, `results-names-${name}`);
    await page.locator("#result-details").tap();
    await expect(page.locator(".rx-sheet")).toBeVisible();
    await settled(page, 60);
    await fits(page, "in Details");
    await snap(page, info, `results-names-${name}-details`);
    expect(errors).toEqual([]);
    await context.close();
  });
