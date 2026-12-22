import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  snap,
  startPractice,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * The match's boxed cards in Poster (themes/poster/screens.css, "The
 * match's boxed cards"): a pause ("Opponent disconnected"), and in practice
 * a round's break and the result, which stay a card over the arena rather
 * than a whole-screen sheet. They were the old look's dark card, 20 px
 * round, with a mixed-case title (owner, 4 Dec 2026: "update lại mấy panel
 * giữa trận đi chưa match thiết kế poster mới kìa còn bo tròn góc"). Now
 * square with a hard shadow, the title Anton capitals, and the result's
 * recap an ink table with its own hard shadow.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, island: true },
  { name: "1280x720", width: 1280, height: 720 },
];

const CARDS: [string, Record<string, unknown>][] = [
  ["paused", { phase: "paused", pauseRemaining: 20 }],
  [
    "break",
    {
      phase: "intermission",
      roundWinner: "me",
      roundWinnerTeam: 0,
      remaining: 4,
    },
  ],
  ["won", { phase: "finished", winner: "me", winnerTeam: 0 }],
  ["lost", { phase: "finished", winner: "bot", winnerTeam: 1 }],
];

const look = (page: Page) =>
  page.evaluate(() => {
    const card = document.querySelector<HTMLElement>(
      "#arena-overlay > .overlay-card",
    );
    if (!card) return null;
    const cs = getComputedStyle(card);
    const h2 = card.querySelector<HTMLElement>(":scope > h2")!;
    const display = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-display")
      .trim()
      .split(",")[0]!
      .replace(/["']/g, "");
    const recap = card.querySelector<HTMLElement>("table.recap");
    const r = card.getBoundingClientRect();
    return {
      radius: cs.borderTopLeftRadius,
      shadow: cs.boxShadow,
      title: {
        upper: getComputedStyle(h2).textTransform,
        display: getComputedStyle(h2).fontFamily.includes(display),
        cut: h2.scrollWidth > h2.clientWidth + 1,
      },
      recap: recap && {
        radius: getComputedStyle(recap).borderTopLeftRadius,
        shadow: getComputedStyle(recap).boxShadow,
        digits: getComputedStyle(
          recap.querySelector("td")!,
        ).fontFamily.includes(display),
      },
      buttons: Array.from(card.querySelectorAll<HTMLElement>("button"))
        .filter((b) => b.getBoundingClientRect().height > 0)
        .map((b) => ({
          label: b.textContent!.trim(),
          h: b.getBoundingClientRect().height,
          cut: b.scrollWidth > b.clientWidth + 1,
        })),
      inView:
        r.left >= 0 &&
        r.top >= 0 &&
        r.right <= innerWidth &&
        r.bottom <= innerHeight,
    };
  });

for (const size of SIZES)
  test(`Poster: the match's boxed cards are square with a hard shadow (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const phone = size.height < 500;
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await ctx.newPage();
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("practice", { arena: "classic" }),
      );
      await openPlayPanel(page);
      await startPractice(page);
      await pushUntilBattle(page);
      if (size.island) await setInsets(page, ISLAND);
      for (const [name, change] of CARDS) {
        await page.evaluate((change) => {
          const w = window as any;
          Object.assign(w.__snap, change);
          w.__push();
        }, change);
        await expect
          .poll(() =>
            page.evaluate(
              () => !!document.querySelector("#arena-overlay > .overlay-card"),
            ),
          )
          .toBe(true);
        await settle(page);
        const seen = (await look(page))!;
        const where = `${name} at ${size.name}`;
        expect(seen.radius, where).toBe("0px");
        expect(seen.shadow, where).toMatch(/8px 8px 0px/);
        expect(seen.title, where).toEqual({
          upper: "uppercase",
          display: true,
          cut: false,
        });
        if (name === "won" || name === "lost") {
          expect(seen.recap, where).toMatchObject({
            radius: "0px",
            digits: true,
          });
          expect(seen.recap!.shadow, where).not.toBe("none");
          expect(seen.buttons.length, where).toBeGreaterThan(0);
        }
        for (const b of seen.buttons) {
          expect(b.h, `${b.label}: ${where}`).toBeGreaterThanOrEqual(44);
          expect(b.cut, `${b.label}: ${where}`).toBe(false);
        }
        expect(seen.inView, where).toBe(true);
        await snap(page, info, `poster-match-card-${name}-${size.name}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
