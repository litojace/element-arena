import { expect, test, type Page } from "@playwright/test";
import { openHub, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// The Lobby's Today cards in Poster (owner, 27 Nov 2026: "A, the sticker,
// with the motion pack"; themes/poster/lobby.css):
// - each card but the Spire's wears a sticker on its top right corner, on
//   screen and clear of the card's words and of the top bar;
// - today's six missions are six pips, and with all six done the card is
//   gold and says so (rewards are paid as each is done: nothing to claim);
// - the cards keep their place: every word reads in full and the column
//   ends above PLAY at each size;
// - the entrance, the bars' fill and the stickers' pop play once, and not
//   at all with Reduce motion or on Low graphics.

const today = new Date().toISOString().slice(0, 10);
const missions = (done: number) =>
  [
    ["play-2", "easy", "Play 2 matches", 2, 2, 40],
    ["skills-30", "easy", "Use 30 skills", 18, 30, 40],
    ["win-1", "medium", "Win a match", 1, 1, 70],
    ["pvp-wins-2", "medium", "Win 2 matches against players", 0, 2, 70],
    ["hard-bots-3", "hard", "Beat 3 Hard bots", 1, 3, 120],
    ["raid-flawless", "hard", "Clear a raid with no downs", 0, 1, 120],
  ].map(([id, tier, text, progress, target, coins], slot) => ({
    day: today,
    slot,
    id,
    tier,
    text,
    progress,
    target,
    coins,
    done: slot < done,
  }));
const stage = (page: Page, done: number) =>
  page.addInitScript((list) => {
    const w = window as any;
    w.__missions = list;
    w.__serverTime = Date.parse("2026-10-18T04:30:00Z");
  }, missions(done));

const look = (page: Page) =>
  page.evaluate(() => {
    const box = (r: DOMRect) => ({
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
    });
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>(".lobby-cards > .lobby-card"),
    ).filter((c) => c.getBoundingClientRect().height > 0);
    const bar = Array.from(
      document.querySelectorAll<HTMLElement>(
        "#account-profile, .chat-button, .hub-coins, .header-menu > summary, #home-settings",
      ),
    )
      .filter((e) => e.getBoundingClientRect().height > 0)
      .map((e) => box(e.getBoundingClientRect()));
    return {
      width: innerWidth,
      limit: document.querySelector(".lobby-play")!.getBoundingClientRect().top,
      bar,
      cards: cards.map((card) => {
        const r = card.getBoundingClientRect();
        const s = getComputedStyle(card, "::before");
        const shown = s.display !== "none" && s.content !== "none";
        // The sticker's box, from its offsets on the card's border box
        // (its tilt adds about 2 px, allowed for below).
        const size = parseFloat(s.width);
        const right = r.right - parseFloat(s.right) - 3;
        const top = r.top + parseFloat(s.top) + 3;
        const words = Array.from(
          card.querySelectorAll<HTMLElement>("b, small, .lobby-card-kicker"),
        ).filter((e) => e.getBoundingClientRect().height > 0);
        return {
          id: card.id,
          classes: card.className,
          box: box(r),
          background: getComputedStyle(card).backgroundColor,
          sticker: shown
            ? {
                left: right - size,
                top,
                right,
                bottom: top + size,
                picture: s.backgroundImage.startsWith("url("),
              }
            : null,
          cut: words
            .filter((e) => e.scrollWidth > e.clientWidth + 1)
            .map((e) => e.textContent),
          words: words.map((e) => ({
            text: e.textContent,
            ...box(e.getBoundingClientRect()),
          })),
          title: card.querySelector("b")?.textContent ?? "",
          animations: [
            getComputedStyle(card).animationName,
            s.animationName,
            ...Array.from(card.querySelectorAll("progress, .guide-dots")).map(
              (e) => getComputedStyle(e).animationName,
            ),
          ],
          endless: [getComputedStyle(card), s].some(
            (c) => c.animationIterationCount === "infinite",
          ),
          pips: Array.from(card.querySelectorAll("progress")).map((p) => {
            const c = getComputedStyle(p);
            return (c.maskImage || c.webkitMaskImage || "none") !== "none";
          }),
        };
      }),
    };
  });
const overlap = (
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number },
  slack = 0,
) =>
  a.left < b.right - slack &&
  a.right > b.left + slack &&
  a.top < b.bottom - slack &&
  a.bottom > b.top + slack;

for (const view of [
  { name: "667x375", width: 667, height: 375, phone: true, island: false },
  { name: "844x390", width: 844, height: 390, phone: true, island: false },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false, island: false },
])
  test(`Poster: the Today cards wear their stickers, read in full and end above PLAY (${view.name})`, async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    for (const done of [4, 6]) {
      const context = await browser.newContext({
        viewport: { width: view.width, height: view.height },
        isMobile: view.phone,
        hasTouch: view.phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        await stage(page, done);
        const errors = await openHub(page);
        if (view.island) await setInsets(page, ISLAND);
        // Past the entrance (the last card starts 0.33 s in).
        await page.waitForTimeout(1_500);
        const s = await look(page);
        const journey = s.cards.find((c) => c.id === "lobby-journey-card")!;
        const day = s.cards.find((c) => c.id === "lobby-missions-card")!;
        expect(journey, "the Journey card shows").toBeTruthy();
        expect(day, "the Missions card shows").toBeTruthy();
        for (const card of s.cards) {
          const where = `${card.id}, ${done} done`;
          expect(card.cut, where).toEqual([]);
          expect(card.box.bottom, where).toBeLessThanOrEqual(s.limit - 8);
          expect(card.endless, where).toBe(false);
          if (!card.sticker) continue;
          expect(card.sticker.picture, where).toBe(true);
          // On screen (its tilt and hard shadow take 4 px more).
          expect(card.sticker.right + 4, where).toBeLessThanOrEqual(s.width);
          expect(card.sticker.top - 2, where).toBeGreaterThanOrEqual(0);
          // Clear of the card's words and of the top bar's buttons.
          for (const word of card.words)
            expect(
              overlap(card.sticker, word, 2),
              `${where}: the sticker over "${word.text}"`,
            ).toBe(false);
          for (const button of s.bar)
            expect(overlap(card.sticker, button), where).toBe(false);
        }
        // Six missions, six pips.
        expect(day.pips).toEqual([true]);
        expect(journey.pips).toEqual([false]);
        if (done === 6) {
          expect(day.classes).toContain("is-complete");
          expect(day.title).toBe("All 6 done!");
          expect(day.background).not.toBe(journey.background);
        } else {
          expect(day.classes).not.toContain("is-complete");
          expect(day.title).toBe("4 / 6 done");
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    }
  });

test("Poster: the Today cards' entrance plays once, and not with Reduce motion or on Low graphics", async ({
  browser,
}) => {
  test.setTimeout(90_000);
  for (const [name, options, graphics] of [
    ["normal", {}, "high"],
    ["reduced motion", { reducedMotion: "reduce" as const }, "high"],
    ["low graphics", {}, "low"],
  ] as const) {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      ...options,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await stage(page, 4);
      await page.addInitScript(
        (g) => localStorage.setItem("ea-graphics", g),
        graphics,
      );
      // Each animation that starts in the cards' column, from the first
      // frame (the entrance is over by the time the hub has settled).
      await page.addInitScript(() => {
        const w = window as any;
        w.__cardStarts = [];
        document.addEventListener(
          "animationstart",
          (e) => {
            if ((e.target as Element).closest?.(".lobby-cards"))
              w.__cardStarts.push(e.animationName);
          },
          true,
        );
        // And what script animates there (the fade ui/hub-panel.ts played
        // on the Lobby's parts as a screen closed).
        const animate = Element.prototype.animate;
        Element.prototype.animate = function (...args) {
          if (this.closest(".lobby-cards, .lobby-play"))
            w.__cardStarts.push(`script ${this.className}`);
          return animate.apply(this, args);
        };
      });
      const starts = () =>
        page.evaluate(() => {
          const w = window as any;
          const list: string[] = w.__cardStarts;
          w.__cardStarts = [];
          return list;
        });
      await openHub(page);
      // Past the entrance (the bars fill last, 1.08 s in).
      await page.waitForTimeout(1_800);
      const s = await look(page);
      const names = s.cards.flatMap((c) => c.animations);
      const played = await starts();
      if (name === "normal") {
        expect(played).toContain("poster-card-in");
        expect(played).toContain("poster-card-pop");
        expect(played).toContain("poster-card-fill");
        // And then they are over: nothing of the cards still runs.
        const running = await page.evaluate(
          () =>
            document
              .getAnimations()
              .filter(
                (a) =>
                  a.playState === "running" &&
                  ((a as CSSAnimation).animationName ?? "").startsWith(
                    "poster-card-",
                  ),
              ).length,
        );
        expect(running).toBe(0);
        // Not again when a screen that hid the cards closes (owner, 2 Dec
        // 2026: only at login and back from the Plaza or a match). On a
        // phone a sheet takes the cards out of the page, and a CSS
        // animation used to start over when they came back.
        for (const action of ["friends", "missions"]) {
          await page.click(`.lobby-rail [data-lobby-action="${action}"]`);
          await expect(page.locator(".ui-panel.ui-sheet")).toBeVisible();
          await expect(page.locator(".lobby-cards")).toBeHidden();
          await page.keyboard.press("Escape");
          await expect(
            page.locator(".ui-panel-host:not([data-ui-parked])"),
          ).toHaveCount(0, { timeout: 5_000 });
          await expect(page.locator(".lobby-cards")).toBeVisible();
          await page.waitForTimeout(600);
        }
        expect(await starts(), "the entrance after a sheet closed").toEqual([]);
        // Nor when a full screen that covered them closes (owner, 3 Dec
        // 2026: the cards and PLAY faded in again after every screen).
        for (const action of ["shop", "ranks"]) {
          await page.click(`.lobby-rail [data-lobby-action="${action}"]`);
          await expect(
            page.locator(".ui-panel:not(.ui-sheet, [data-ui-leaving])"),
          ).toBeVisible();
          await expect(page.locator(".lobby-cards")).toBeHidden();
          await page.keyboard.press("Escape");
          await expect(
            page.locator(".ui-panel-host:not([data-ui-parked])"),
          ).toHaveCount(0, { timeout: 5_000 });
          await expect(page.locator(".lobby-cards")).toBeVisible();
          await page.waitForTimeout(600);
        }
        expect(await starts(), "the cards after a screen closed").toEqual([]);
      } else {
        expect(new Set(names), name).toEqual(new Set(["none"]));
        expect(played, name).toEqual([]);
      }
      expect(s.cards.some((c) => c.endless)).toBe(false);
    } finally {
      await context.close();
    }
  }
});
