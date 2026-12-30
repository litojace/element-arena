import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

/**
 * Picking a rite, in every language: PvP's between rounds, a raid's at its
 * start and the Spire's blessings, all on the whole-screen choice
 * (screens/raid-rites.css), and the ultimate button's READY.
 */
const SMALL = { width: 667, height: 375, island: false };
const SCREENS = [
  ...["en", "vi", "es", "zh-Hans", "ja", "ko"].map((lang) => ({
    lang,
    ...SMALL,
  })),
  ...["vi", "es"].flatMap((lang) => [
    { lang, width: 852, height: 393, island: true },
    { lang, width: 1440, height: 900, island: false },
  ]),
];

/** Both majors, then a minor; one that needs words, and two that do not. */
const PVP_OFFER = [
  "astrabun-harvest-moon",
  "astrabun-double-hop",
  "astrabun-gooey-mochi",
];
const RAID_OFFERS = [
  ["shelter", "sharing", "core", "rescue", "courage", "mending"],
  ["grounded", "fireproof", "polished", "lucid", "footing", "lamplighter"],
];

const push = (page: Page, change: string) =>
  page.evaluate((change) => {
    const w = window as any;
    new Function("s", change)(w.__snap);
    w.__push();
  }, change);

/** What is cut, spills or overlaps on the choice shown now. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const screen = document.querySelector(".rites-screen")!;
    const words = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect();
    };
    const inside = (a: DOMRect, b: DOMRect) =>
      a.left >= b.left - 0.5 &&
      a.right <= b.right + 0.5 &&
      a.top >= b.top - 0.5 &&
      a.bottom <= b.bottom + 0.5;
    const page = new DOMRect(0, 0, innerWidth, innerHeight);
    for (const el of screen.querySelectorAll(
      ".rites-kicker, .rites-title, .rites-note, summary",
    ))
      if (el.checkVisibility() && !inside(words(el), page))
        out.push(`"${el.textContent}" leaves the screen`);
    const head = screen.querySelector(".rites-title")!;
    const timer = screen.querySelector(".raid-choice-timer")!;
    if (words(head).right > timer.getBoundingClientRect().left)
      out.push("the title runs into the timer");
    for (const card of screen.querySelectorAll<HTMLElement>(".choice-card")) {
      const name = card.querySelector(".cc-name b")!.textContent;
      const parts = [
        ...card.querySelectorAll(
          ":scope > :is(.cc-art, .cc-name, .cc-figure, .cc-text)",
        ),
      ];
      const boxes = parts.map((el) =>
        el.matches(".cc-art") ? el.getBoundingClientRect() : words(el),
      );
      // Two lines at most under a small card's picture: a third reaches it.
      const text =
        card.matches(".is-grid > *") && card.querySelector(".cc-text");
      if (text && text.checkVisibility()) {
        const line = parseFloat(getComputedStyle(text).lineHeight);
        if (words(text).height > line * 2.6)
          out.push(`${name}: over two lines of words`);
      }
      boxes.forEach((box, i) => {
        if (!inside(box, card.getBoundingClientRect()))
          out.push(`${name}: ${parts[i].className} leaves its card`);
        for (const other of boxes.slice(i + 1))
          if (
            box.left < other.right - 1 &&
            other.left < box.right - 1 &&
            box.top < other.bottom - 1 &&
            other.top < box.bottom - 1
          )
            out.push(`${name}: ${parts[i].className} runs into the next`);
      });
    }
    return out;
  });

for (const { lang, width, height, island } of SCREENS)
  test(`picking a rite reads whole in ${lang} at ${width}x${height}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const phone = width < 1000;
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
    });
    const page = await context.newPage();
    await page.addInitScript(
      (id) => localStorage.setItem("ea-locale", id),
      lang,
    );
    await skipTour(page);
    const errors = await openHub(page);
    if (island) await setInsets(page, ISLAND);
    const check = async (name: string) => {
      const full = `${name}-${lang}-${width}`;
      await settle(page);
      await snap(page, info, full);
      expect(await problems(page), full).toEqual([]);
      // Whole marks, and stacked words that never touch.
      await expectMarksWhole(page, full);
    };

    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    // The harness's own notice, never in the game here.
    await page.addStyleTag({ content: "#toast { display: none !important }" });
    if (phone) {
      // READY stands whole on the ultimate button's edge.
      await push(page, `s.players.find((p) => p.id === "me").ult = 100;`);
      const ready = page.locator(".touch-ultimate.ult-ready .touch-cooldown");
      await expect(ready).toBeVisible();
      const button = page.locator(".touch-ultimate");
      expect(
        await button.evaluate((b) => getComputedStyle(b).overflow),
        "the round button cuts READY at both ends",
      ).toBe("visible");
      await snap(page, info, `ready-${lang}-${width}`);
    }
    await push(
      page,
      `const me = s.players.find((p) => p.id === "me"); me.character = "astrabun"; s.phase = "intermission"; s.remaining = 12; s.roundWinner = "me"; me.riteOffer = ${JSON.stringify(PVP_OFFER)};`,
    );
    await expect(page.locator(".choice-card[data-rite]")).toHaveCount(3);
    await check("pvp-rites");

    for (const [i, offers] of RAID_OFFERS.entries()) {
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "grumblecrag" }),
      );
      await push(
        page,
        `s.phase = "intermission"; s.remaining = 15; s.raid.offers.me = ${JSON.stringify(offers)};`,
      );
      await expect(
        page.locator(`.choice-card[data-raid-rite="${offers[0]}"]`),
      ).toBeVisible();
      await check(`raid-rites-${i + 1}`);
    }

    await page.evaluate(() =>
      (window as any).__room("spire", { floor: 3, stage: "intermission" }),
    );
    await push(page, "s.remaining = 18;");
    await expect(page.locator(".rites-screen [data-raid-rite]")).toHaveCount(3);
    await check("spire-blessings");
    expect(errors).toEqual([]);
    await context.close();
  });
