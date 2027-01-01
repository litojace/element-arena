import {
  expect,
  test,
  type Browser,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { BRIEFING, openGuide } from "./briefing-page";
import {
  createRoom,
  openHub,
  openPlayPanel,
  openRaidHall,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { detailsText } from "./results-read";
import { resultsProblems } from "./results-check";
import { SPIRE_WEEKLY_RULE_IDS } from "../../packages/shared/src/spire-weekly";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

// The Spire's weekly challenge: its tab on the Spire's page, the start, and
// a real room of it on the court (harness/rooms.ts, `weekly`): the briefing
// with its rule, the floors counted from 1 to 5, and both ends.
interface Size {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
}
const SMALL: Size = {
  name: "small-phone",
  width: 667,
  height: 375,
  phone: true,
};
const SIZES: Size[] = [
  { name: "desktop", width: 1440, height: 900, phone: false },
  { name: "phone", width: 844, height: 390, phone: true },
  { name: "phone-island", width: 852, height: 393, phone: true, inset: ISLAND },
  SMALL,
];
const NONE: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
/** A Wednesday morning in California, zone 4's week of Snack Attack. */
const NOW = new Date("2027-01-06T18:00:00Z");
const climbed = (highestFloor: number, weekly: object) => ({
  season: 0,
  highestFloor,
  checkpoint: 1,
  attempts: 2,
  claimed: [],
  clears: { grumblecrag: 2 },
  weekly: {
    week: "2027-01-04",
    places: [],
    hard: false,
    weeks: 0,
    hardWeeks: 0,
    ...weekly,
  },
});
const NEW = climbed(2, {});
const VETERAN = climbed(34, { places: [1, 2, 3], weeks: 3, hardWeeks: 1 });
const DONE = climbed(34, {
  places: [1, 2, 3, 4, 5],
  hard: true,
  weeks: 4,
  hardWeeks: 2,
});

async function open(browser: Browser, size: Size, spire: unknown, lang = "en") {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  const page = await context.newPage();
  await page.clock.install({ time: NOW });
  await page.addInitScript(
    ({ spire, lang }) => {
      (window as any).__spire = spire;
      localStorage.setItem("ea-locale", lang);
    },
    { spire, lang },
  );
  const errors = await openHub(page);
  if (size.inset) await setInsets(page, size.inset);
  return { page, errors, close: () => context.close() };
}
async function openWeekly(page: Page) {
  await openRaidHall(page);
  await page.locator(".rh-room [data-raid-spire]").click();
  await page.locator('[data-ui-spire-tab="weekly"]').click();
  await expect(page.locator(".wk-rule")).toBeVisible();
  await settle(page);
}
async function fight(page: Page, o: object) {
  await page.evaluate((o) => (window as any).__room("spire", o), o);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // The page picks a fighter in a room already past its lobby: that toast
  // is the harness's, and would cover what we look at.
  await expect(page.locator("#toast")).not.toHaveClass(/show/);
}
/** How much of the briefing's words is out of sight (px). */
const briefingHidden = (page: Page) =>
  page
    .locator("#arena-overlay .spire-briefing")
    .evaluate((el) => el.scrollHeight - el.clientHeight);
/** The same room, further on. */
const show = (page: Page, o: object) =>
  page.evaluate((o) => {
    (window as any).__room("spire", o);
    (window as any).__push();
  }, o);

for (const size of SIZES)
  test(`the weekly tab at ${size.name}`, async ({ browser }, info) => {
    const { page, errors, close } = await open(browser, size, VETERAN);
    try {
      await openWeekly(page);
      const tab = page.locator('[data-raid-region="body"]');
      await expect(tab.locator(".wk-floor")).toHaveCount(5);
      await expect(tab.locator(".wk-floor.is-done")).toHaveCount(3);
      await expect(tab.locator(".wk-floor.is-next")).toHaveCount(1);
      await expect(tab.locator(".wk-floor").last()).toContainText("80");
      await expect(tab.locator(".wk-goal")).toContainText("Rule Bender");
      // The rule, what more weeks give, all five floors with their prizes and
      // the difficulty need no scrolling: nothing is cut at the fold.
      const body = (await tab.boundingBox())!;
      for (const part of [".wk-goal", ".wk-floors", ".wk-level"]) {
        const box = (await tab.locator(part).boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(body.y + body.height);
      }
      expect(
        await layoutProblems(page, { phone: size.phone, inset: size.inset }),
      ).toEqual([]);
      await snap(page, info, `weekly-tab-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await close();
    }
  });

test("a new climber plays Normal; Hard says what opens it", async ({
  browser,
}, info) => {
  const { page, close } = await open(browser, SMALL, NEW);
  try {
    await openWeekly(page);
    await expect(page.locator('[data-ui-weekly-level="hard"]')).toBeDisabled();
    await expect(page.locator(".wk-level")).toContainText("floor 30");
    await expect(page.locator(".wk-floor.is-done")).toHaveCount(0);
    await snap(page, info, "weekly-tab-new");
    // Solo asks once, with the rule, then asks the server for the challenge.
    await page.locator('[data-raid-start="solo"]').click();
    const confirm = page.locator('[data-solo-start="weekly"]');
    await expect(confirm).toBeVisible();
    await settle(page);
    await snap(page, info, "weekly-confirm");
    await page.evaluate(() => {
      const w = window as any,
        answer = w.__reply;
      w.__emitted = [];
      w.__reply = (ev: string, data: unknown) => {
        w.__emitted.push([ev, data]);
        return answer?.(ev, data) ?? { ok: false, error: "no room" };
      };
    });
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as any).__emitted.filter(([e]: [string]) => e === "create"),
        ),
      )
      .toMatchObject([["create", { mode: "raid", weekly: "normal" }]]);
  } finally {
    await close();
  }
});

test("a finished week says so, and Hard starts Hard", async ({
  browser,
}, info) => {
  const { page, close } = await open(browser, SMALL, DONE);
  try {
    await openWeekly(page);
    await page.locator('[data-ui-weekly-level="hard"]').click();
    await expect(page.locator('[data-ui-weekly-level="hard"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator(".wk-run")).toContainText("See you Monday");
    await settle(page);
    await snap(page, info, "weekly-tab-done");
  } finally {
    await close();
  }
});

test("the pick room names the week's rule", async ({ browser }, info) => {
  const { page, close } = await open(browser, SMALL, VETERAN);
  try {
    await page.evaluate(() =>
      (window as any).__room("spire", {
        phase: "lobby",
        weekly: { rule: "glass-day", difficulty: "hard" },
      }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await expect(page.locator(".pr-mode")).toHaveText(
      "Weekly challengeGlass Day",
    );
    await expect(page.locator(".pr-foe")).toContainText("Hard · Everyone hits");
    // Its top bar stays on one line, on the smallest phone too.
    const kicker = (await page.locator(".pr-kicker").boundingBox())!;
    expect(kicker.height).toBeLessThan(20);
    await settle(page);
    await snap(page, info, "weekly-pick-room");
  } finally {
    await close();
  }
});

for (const size of [SIZES[0], SMALL])
  test(`the challenge on the court at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const { page, errors, close } = await open(browser, size, VETERAN);
    const overlay = page.locator("#arena-overlay");
    try {
      await fight(page, {
        stage: "briefing",
        weekly: { rule: "big-friends" },
      });
      await expect(overlay.locator(".bf-kicker")).toHaveText(
        "Weekly challenge · Normal",
      );
      await expect(overlay.locator(".bf-head .bf-title")).toHaveText(
        "Big Friends",
      );
      await expect(overlay).toContainText("Floor 1/5");
      await settle(page);
      await snap(page, info, `weekly-page-${size.name}`);
      await openGuide(page);
      // Every rule whole, with nothing to scroll.
      expect(await briefingHidden(page)).toBeLessThanOrEqual(1);
      await snap(page, info, `weekly-briefing-${size.name}`);
      await show(page, { stage: "playing", weekly: { rule: "big-friends" } });
      await expect(page.locator('#raid-hud [data-hud="phase"]')).toHaveText(
        /^Floor 1\/5 · Wave 1\/4 · \d Echo(es)?$/,
      );
      await page.evaluate(() => (window as any).__spireStep(0.5));
      await page.waitForTimeout(500);
      await snap(page, info, `weekly-fight-${size.name}`);
      await expect(page.locator('#raid-hud [data-hud="title"]')).toHaveText(
        "BIG FRIENDS",
      );
      await show(page, { stage: "again", weekly: { rule: "big-friends" } });
      await expect(overlay.locator("h2")).toHaveText(
        "The Echoes held floor 3 of 5",
      );
      await expect(overlay.locator(".rx")).toContainText("+30");
      await page.waitForTimeout(1500);
      expect(
        await resultsProblems(page, {
          inset: size.inset ?? NONE,
          touch: size.phone,
        }),
      ).toEqual([]);
      await snap(page, info, `weekly-held-${size.name}`);
      expect(await detailsText(page)).toContain("2/5");
      expect(errors).toEqual([]);
    } finally {
      await close();
    }
  });

for (const size of SIZES)
  test(`the challenge won at ${size.name}`, async ({ browser }, info) => {
    // The desktop's takes up to 1.3 minutes on CI, and ran out of the suite's
    // 90 s on a slow runner (#2113).
    test.setTimeout(180_000);
    const { page, close } = await open(browser, size, VETERAN);
    try {
      await fight(page, {
        stage: "finished",
        weekly: { rule: "big-friends", difficulty: "hard" },
      });
      const end = page.locator("#arena-overlay .rx");
      await expect(end.locator("h2")).toHaveText("Hard challenge complete!");
      await expect(end).toContainText("+150");
      await expect(end).toContainText("+15");
      await expect(end.locator(".rx-moments")).toContainText("Rule Bender");
      await page.waitForTimeout(1500);
      expect(
        await resultsProblems(page, {
          inset: size.inset ?? NONE,
          touch: size.phone,
        }),
      ).toEqual([]);
      await snap(page, info, `weekly-won-${size.name}`);
    } finally {
      await close();
    }
  });

for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"]) {
  const look = async (page: Page, info: TestInfo, name: string) => {
    await settle(page);
    await expectMarksWhole(page, `weekly-${lang}-${name}`);
    await snap(page, info, `weekly-${lang}-${name}`);
  };
  test(`the weekly tab in ${lang}`, async ({ browser }, info) => {
    const { page, close } = await open(browser, SMALL, VETERAN, lang);
    try {
      await openWeekly(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await look(page, info, "tab");
      await page.locator('[data-raid-start="solo"]').click();
      await expect(page.locator('[data-solo-start="weekly"]')).toBeVisible();
      await look(page, info, "confirm");
    } finally {
      await close();
    }
  });
  test(`the challenge's room in ${lang}`, async ({ browser }, info) => {
    test.setTimeout(180_000);
    const { page, close } = await open(browser, SMALL, VETERAN, lang);
    const weekly = { rule: "bubble-wrap", difficulty: "hard" };
    try {
      await fight(page, { stage: "briefing", weekly });
      await expect(page.locator(BRIEFING)).toBeVisible();
      await look(page, info, "briefing");
      await openGuide(page);
      await look(page, info, "briefing-guide");
      // Every rule, alone and with friends (their revive line is the longer).
      const hidden: string[] = [];
      for (const seats of [1, 4])
        for (const rule of SPIRE_WEEKLY_RULE_IDS) {
          await show(page, {
            stage: "briefing",
            seats,
            weekly: { ...weekly, rule },
          });
          await settle(page);
          const px = await briefingHidden(page);
          if (px > 1) hidden.push(`${rule}, party of ${seats}: ${px} px`);
        }
      expect(hidden, "briefings with words out of sight").toEqual([]);
      await show(page, { stage: "finished", weekly });
      await expect(page.locator("#arena-overlay .rx h2")).toBeVisible();
      await page.waitForTimeout(1500);
      expect(await resultsProblems(page, { inset: NONE, touch: true })).toEqual(
        [],
      );
      await look(page, info, "won");
    } finally {
      await close();
    }
  });
}
