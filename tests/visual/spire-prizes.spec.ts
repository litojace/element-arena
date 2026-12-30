import { expect, test, type Browser, type Page } from "@playwright/test";
import { playOut, type End } from "../../scripts/results-2-0/ends";
import { drawn, expectTidy } from "./bought-tidy";
import {
  createRoom,
  dismissBought,
  openHub,
  openPlayPanel,
  openRaidHall,
  pushUntilBattle,
  settle,
  snap,
  wearBought,
} from "./helpers";
import { clearanceProblems } from "./clearance";
import { expectNoFontFallback } from "./font-fallback";
import { expectMarksWhole } from "./marks-cut";
import { resultsProblems } from "./results-check";
import { detailsText } from "./results-read";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

// The Spire's prizes kept in sight (spire/prize/): the next one on the
// Spire's page, over the blessing cards and at the end of a climb; how much
// of the boss was left; and a won piece put on right there.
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
const LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const;
const climbed = (highestFloor: number) => ({
  season: 0,
  highestFloor,
  checkpoint: 1,
  attempts: 4,
  claimed: Array.from({ length: highestFloor }, (_, i) => i + 1),
  clears: { grumblecrag: 2 },
});

async function open(browser: Browser, size: Size, highest: number) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  const page = await context.newPage();
  await page.addInitScript(
    (spire) => ((window as any).__spire = spire),
    climbed(highest),
  );
  return { page, close: () => context.close() };
}
const speak = (page: Page, lang: string) =>
  page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);

/** A climb that ends here; `end` changes the snapshot it ends with. */
const climb = (floor: number, end: string, seats = 1): End => ({
  name: "spire-prizes",
  what: "Spire",
  room: { kind: "spire", floor, seats },
  end,
});
const won = (floor: number, items: string[]) =>
  climb(
    floor,
    `s.raid.spire.saves = [{ floor: ${floor}, status: "saved", claims: [{ playerId: "me", coins: 150, titles: [], items: ${JSON.stringify(items)} }] }];`,
  );
/** Prismell held floor 50, close to falling. */
const BOSS_HELD = `s.raid.result = "defeat"; s.raid.spire.bossLeft = 0.234; s.raid.spire.best = 49; s.raid.spire.checkpoint = 46; s.raid.spire.floor = 50; s.raid.spire.saves = [{ floor: 49, status: "saved", claims: [] }]; s.players.forEach((p) => (p.hp = 0));`;

for (const size of SIZES)
  test(`the next prize on the Spire's page at ${size.name}`, async ({
    browser,
  }, info) => {
    const { page, close } = await open(browser, size, 7);
    try {
      const errors = await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      await openRaidHall(page);
      await page.locator(".rh-room [data-raid-spire]").click();
      const prize = page.locator("[data-spire-prize]");
      await expect(prize).toContainText("Stairwell frame");
      await expect(prize).toContainText("3 floors to go");
      await settle(page);
      // In sight as the page opens, with nothing scrolled.
      const body = (await page
        .locator('[data-raid-region="body"]')
        .boundingBox())!;
      for (const part of [
        prize,
        page.locator(".sp-preview h3"),
        page.locator(".sp-preview .ui-kicker"),
        page.locator(".sp-preview .sp-enemies"),
      ]) {
        const box = (await part.boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(body.y + body.height);
      }
      // Big enough to want: a frame, round your own avatar.
      const art = prize.locator(".sp-prize-art");
      expect((await art.boundingBox())!.width).toBeGreaterThanOrEqual(60);
      await expect(
        art.locator('[data-cosmetic="spire-stairwell-frame"] img'),
      ).toBeVisible();
      expect(
        await layoutProblems(page, { phone: size.phone, inset: size.inset }),
      ).toEqual([]);
      await snap(page, info, `prize-page-${size.name}`);
      await prize.click();
      const large = page.locator("[data-item-preview]");
      await expect(large).toContainText("Stairwell frame");
      await settle(page);
      await snap(page, info, `prize-large-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await close();
    }
  });

for (const size of SIZES)
  test(`the next prize over the blessing cards at ${size.name}`, async ({
    browser,
  }, info) => {
    const { page, close } = await open(browser, size, 6);
    try {
      await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      await blessings(page);
      const foot = page.locator(".rites-foot .sp-prize");
      // Floor 7 has just fallen: counted before the record is read again.
      await expect(foot).toContainText("3 floors up");
      await settle(page);
      expect(
        await layoutProblems(page, { phone: size.phone, inset: size.inset }),
      ).toEqual([]);
      await snap(page, info, `prize-cards-${size.name}`);
    } finally {
      await close();
    }
  });
async function blessings(page: Page) {
  await page.evaluate(() =>
    (window as any).__room("spire", { floor: 8, stage: "intermission" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page, { court: false });
}

for (const size of SIZES)
  test(`a boss that held says how close it was at ${size.name}`, async ({
    browser,
  }, info) => {
    const { page, close } = await open(browser, size, 49);
    try {
      await playOut(page, climb(50, BOSS_HELD), {
        lang: "en",
        inset: size.inset ?? NONE,
      });
      const end = page.locator("#arena-overlay .rx");
      await expect(end.locator(".rx-line")).toHaveText(
        "Ascendant Prismell had 23% left",
      );
      await expect(end.locator(".sp-prize")).toContainText("Guard of Honor");
      await expect(end.locator(".sp-prize")).toContainText("1 floor up");
      await expect(end.locator(".rx-go")).toContainText("From floor 46");
      await expect(end.locator("#raid-retry")).toBeEnabled();
      await page.waitForTimeout(1500);
      expect(
        await resultsProblems(page, {
          inset: size.inset ?? NONE,
          touch: size.phone,
        }),
      ).toEqual([]);
      await snap(page, info, `prize-held-${size.name}`);
      // A tap shows it large, over the results.
      await end.locator("[data-spire-prize]").click();
      const large = page.locator("[data-item-preview]");
      await expect(large).toContainText("Guard of Honor");
      await settle(page);
      await snap(page, info, `prize-held-large-${size.name}`);
      await large.locator("[data-ip-close]").click();
      await expect(large).toHaveCount(0);
      expect(await detailsText(page)).toContain("Climb time");
    } finally {
      await close();
    }
  });

test("a team sees where the next climb starts", async ({ browser }, info) => {
  const { page, close } = await open(browser, SMALL, 6);
  try {
    await playOut(page, climb(8, "", 3), { lang: "es", inset: NONE });
    const go = page.locator("#arena-overlay .rx .rx-go");
    await expect(go).toContainText("0/3");
    await expect(go).toContainText("piso");
    await page.waitForTimeout(1500);
    expect(await resultsProblems(page, { inset: NONE, touch: true })).toEqual(
      [],
    );
    await snap(page, info, "prize-team-es");
  } finally {
    await close();
  }
});

/** The popup on top, closed; the next prize's may open at once. */
const press = (page: Page, button: string) =>
  page.locator(`.bought[data-ui-confirm]:not([data-held]) ${button}`).click();
const wearBoughtOnce = (page: Page) => press(page, "[data-bought-wear]");
const dismissOnce = (page: Page) =>
  press(page, ".bought-actions [data-bought-later]");

/** The two ways a piece goes on, answered as the server does and noted. */
const answerWear = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      real = w.fetch.bind(w);
    w.__worn = [];
    w.fetch = async (url: string, init?: RequestInit) => {
      const path = new URL(String(url), location.href).pathname;
      if (!["/api/raids/equip", "/api/pets/choose"].includes(path))
        return real(url, init);
      w.__worn.push([path, JSON.parse(String(init?.body))]);
      return new Response(JSON.stringify({ ok: true, pets: w.__pets }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };
  });

for (const size of [SIZES[0], SMALL])
  test(`a prize goes on where it is won at ${size.name}`, async ({
    browser,
  }, info) => {
    const { page, close } = await open(browser, size, 9);
    try {
      await playOut(page, won(10, ["spire-stairwell-frame"]), {
        lang: "en",
        inset: NONE,
      });
      await answerWear(page);
      const popup = page.locator(".bought");
      await expect(popup).toContainText("Stairwell frame");
      await expect(popup).toContainText("The Spire · floor 10");
      await drawn(page);
      await expectTidy(page, `prize won at ${size.name}`);
      await snap(page, info, `prize-won-${size.name}`);
      expect(await page.evaluate(() => (window as any).__worn)).toEqual([]);
      await wearBought(page);
      expect(await page.evaluate(() => (window as any).__worn)).toEqual([
        ["/api/raids/equip", { slot: "frame", item: "spire-stairwell-frame" }],
      ]);
      // The one after it is what comes next now.
      await expect(page.locator(".rx .sp-prize")).toContainText("Tiny Climber");
      await page.waitForTimeout(600);
      await snap(page, info, `prize-won-after-${size.name}`);
    } finally {
      await close();
    }
  });

test("with no pet awake, its look says how to wear it", async ({
  browser,
}, info) => {
  const { page, close } = await open(browser, SMALL, 19);
  try {
    await playOut(
      page,
      won(20, [
        "pet-sproutling-tiny-climber",
        "pet-quillpup-tiny-climber",
        "pet-shellkin-tiny-climber",
      ]),
      { lang: "en", inset: NONE },
    );
    const popup = page.locator(".bought");
    await expect(popup).toContainText("Tiny Climber");
    await expect(popup.locator("[data-bought-wear]")).toHaveCount(0);
    await expect(popup.locator(".bought-note")).toContainText("Wake");
    await expectTidy(page, "prize for a pet asleep");
    await snap(page, info, "prize-pet-asleep");
    // One popup for the three.
    await dismissBought(page);
  } finally {
    await close();
  }
});

for (const lang of LANGS)
  test(`the next prize in ${lang}`, async ({ browser }, info) => {
    const { page, close } = await open(browser, SMALL, 6);
    try {
      await speak(page, lang);
      await openHub(page);
      await openRaidHall(page);
      await page.locator(".rh-room [data-raid-spire]").click();
      await expect(page.locator("[data-spire-prize]")).toBeVisible();
      await settle(page);
      await expectMarksWhole(page, `prize-page-${lang}`);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await snap(page, info, `prize-page-${lang}`);
      await page.keyboard.press("Escape");
    } finally {
      await close();
    }
  });
for (const lang of LANGS)
  test(`the cards and the end in ${lang}`, async ({ browser }, info) => {
    const { page, close } = await open(browser, SMALL, 49);
    try {
      await playOut(page, climb(50, BOSS_HELD), { lang, inset: NONE });
      await expect(page.locator(".rx .sp-prize")).toBeVisible();
      await page.waitForTimeout(1500);
      await expectMarksWhole(page, `prize-held-${lang}`);
      expect(await resultsProblems(page, { inset: NONE, touch: true })).toEqual(
        [],
      );
      await snap(page, info, `prize-held-${lang}`);
      await page.evaluate(() => {
        (window as any).__room("spire", { floor: 44, stage: "intermission" });
        (window as any).__push();
      });
      await expect(page.locator(".rites-foot .sp-prize")).toBeVisible();
      await settle(page);
      // The prize's own row: the header above the cards is raid-rites.css's.
      await expectNoFontFallback(page, `prize-cards-${lang}`);
      expect(
        (await clearanceProblems(page)).filter((p) => p.includes("sp-prize")),
      ).toEqual([]);
      await snap(page, info, `prize-cards-${lang}`);
    } finally {
      await close();
    }
  });

// Every other kind of prize, in the two longest languages, on the smallest
// phone: one popup after another for a climb that won several.
test("several prizes are handed over one by one", async ({ browser }, info) => {
  test.setTimeout(240_000);
  const { page, close } = await open(browser, SMALL, 60);
  try {
    const ids = [
      "spire-going-up-entrance",
      "spire-rooftop-aura",
      "spire-honor-guard-victory",
    ];
    await playOut(page, won(50, ids), { lang: "vi", inset: NONE });
    await answerWear(page);
    for (const id of ids) {
      await expect(
        page.locator(`.bought [data-preview-item="${id}"]`),
      ).toHaveCount(1);
      await drawn(page);
      await expectTidy(page, id);
      await expectMarksWhole(page, id);
      await snap(page, info, `prize-won-${id}`);
      if (id === ids[0]) await wearBoughtOnce(page);
      else await dismissOnce(page);
    }
    expect(await page.evaluate(() => (window as any).__worn)).toEqual([
      ["/api/raids/equip", { slot: "entrance", item: ids[0] }],
    ]);
  } finally {
    await close();
  }
});
