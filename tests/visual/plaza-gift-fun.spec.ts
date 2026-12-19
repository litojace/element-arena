import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  openLobby,
  openPlaza,
  skipTour,
  snap,
  waitHubCoverGone,
} from "./helpers";
import { slowFrames } from "./slow-frames";
import { PLAZA_FOUNTAIN, PLAZA_GIFT } from "../../packages/shared/src/plaza";

// Gift boxes worth tossing (owner, 1 Dec 2026): a heart flies to the thrower
// and the feed names who caught their gift; a rainbow box leaves everyone
// near it sparkling; a lucky coin orb; coins for the thanks, the lucky orb
// and a whole Orb Shower come from the database's progress; and a one-time
// line in the feed says what the boxes are for. The harness runs the real
// PlazaWorld in the page (harness/plaza-sim.ts).
const teleport = (page: Page, x: number, y: number) =>
  page.evaluate(([x, y]) => (window as any).__plazaPosition(x, y), [x, y]);
const list = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.gifts() as any[]);
const feed = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.feed() as string[]);

type Viewport = {
  width: number;
  height: number;
  inset: { left: number; right: number } | null;
};
/** What says it reads in full, inside the screen and its safe areas: the
 * feed's lines where there is a feed (not on phones), and the toast. */
async function fits(page: Page, viewport: Viewport) {
  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll("#pz-feed > div span, #toast.show")]
      .filter((el) => el.checkVisibility())
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: el.textContent,
          left: r.left,
          right: r.right,
          bottom: r.bottom,
          clipped:
            el.scrollWidth > el.clientWidth + 1 ||
            el.scrollHeight > el.clientHeight + 1,
        };
      }),
  );
  expect(boxes.length).toBeGreaterThan(0);
  for (const b of boxes) {
    expect(b.left, b.text!).toBeGreaterThanOrEqual(viewport.inset?.left ?? 0);
    expect(b.right, b.text!).toBeLessThanOrEqual(
      viewport.width - (viewport.inset?.right ?? 0),
    );
    expect(b.bottom, b.text!).toBeLessThanOrEqual(viewport.height);
    expect(b.clipped, b.text!).toBe(false);
  }
}

for (const viewport of [
  { width: 667, height: 375, inset: null },
  { width: 844, height: 390, inset: null },
  {
    width: 852,
    height: 393,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
  { width: 1440, height: 900, inset: null },
]) {
  const size = `${viewport.width}x${viewport.height}`;
  test(`gift boxes thank the thrower, sparkle and pay at ${size}${viewport.inset ? " with a Dynamic Island" : ""}`, async ({
    browser,
  }, info) => {
    test.setTimeout(90_000);
    const phone = viewport.width < 1000;
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openPlaza(page, { giftHint: true });
      if (viewport.inset)
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, viewport.inset);
      // First visit with boxes to toss: what they are for, once.
      await expect
        .poll(async () => (await feed(page)).join(" | "), { timeout: 10_000 })
        .toContain("Gift boxes: toss one for the players near you");
      // Phones show no feed: the toast says it too.
      await expect(page.locator("#toast")).toContainText(
        "Toss gift boxes to players near you",
      );
      await fits(page, viewport);
      await snap(page, info, `plaza-gift-hint-${size}`);

      // A rainbow box lands by you: you sparkle; it has a lucky coin orb.
      await teleport(page, PLAZA_FOUNTAIN.x, PLAZA_FOUNTAIN.y + 300);
      const me = await page.evaluate(
        () =>
          (window as any).__plazaWorld.visitors.get("local").profile
            .id as number,
      );
      const nova = await page.evaluate(
        ([x, y]) => (window as any).__plazaOtherGift(x, y, false, true),
        [PLAZA_FOUNTAIN.x - 200, PLAZA_FOUNTAIN.y + 300],
      );
      await expect
        .poll(async () => (await list(page)).some((g) => g.rainbow))
        .toBe(true);
      const rainbow = (await list(page)).find((g) => g.rainbow)!;
      expect(rainbow.golden).toBe(false);
      expect(rainbow.orbs.length).toBe(PLAZA_GIFT.goldenOrbs);
      expect(rainbow.orbs.map(([id]: number[]) => id)).toContain(rainbow.lucky);
      await expect
        .poll(() =>
          page.evaluate((me) => (window as any).__plaza.sparkling(me), me),
        )
        .toBe(true);
      await snap(page, info, `plaza-gift-rainbow-${size}`);

      // Your box, caught by Nova: a heart to you and a line in your feed.
      await page.evaluate(() => {
        const w = window as any;
        w.__giftGone = [];
        w.__sock.on("plaza-gift-gone", (gone: number[][]) =>
          w.__giftGone.push(...gone),
        );
      });
      await page.click("#pz-treat");
      await expect
        .poll(async () => (await list(page)).some((g) => g.by === me))
        .toBe(true);
      const mine = (await list(page)).find((g) => g.by === me)!;
      const [, ox, oy] = mine.orbs[0];
      await page.evaluate(
        ([x, y]) =>
          Object.assign((window as any).__plazaWorld.bodyOf("gift-other"), {
            x,
            y,
          }),
        [ox, oy],
      );
      await expect
        .poll(
          () =>
            page.evaluate(
              ([box, nova]) =>
                ((window as any).__giftGone as number[][]).some(
                  ([g, , who]) => g === box && who === nova,
                ),
              [mine.id, nova],
            ),
          { timeout: 20_000 },
        )
        .toBe(true);
      await expect
        .poll(async () => (await feed(page)).join(" | "))
        .toContain("Nova caught your gift!");
      await expect(page.locator("#toast")).toContainText(
        "Nova caught your gift!",
      );
      await snap(page, info, `plaza-gift-thanked-${size}`);

      // The database's word: thanks paid, a lucky coin, a whole shower.
      await page.evaluate((every) => {
        const w = window as any,
          p = structuredClone(w.__plaza.progress);
        p.giftThanks = every;
        p.lucky = 1;
        p.showerGifts = 1;
        p.gifts = (p.gifts ?? 0) + 1;
        w.__sock.fire("plaza-progress", p);
      }, PLAZA_GIFT.thanksEvery);
      await expect
        .poll(async () => (await feed(page)).join(" | "))
        .toContain(
          `Thanks for sharing your gifts · +${PLAZA_GIFT.thanksCoins}`,
        );
      const lines = (await feed(page)).join(" | ");
      expect(lines).toContain(`Lucky coin orb · +${PLAZA_GIFT.luckyCoins}`);
      expect(lines).toContain("Orb Shower caught in full · +1 gift box");
      await expect(page.locator("#toast")).toContainText("+1 gift box");
      await fits(page, viewport);
      await snap(page, info, `plaza-gift-paid-${size}`);
      // The line said once only.
      expect(
        (await feed(page)).filter((l) => l.includes("Gift boxes: toss")).length,
      ).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// The hint waits for the Plaza to be whole on screen. Its 3.5 s used to run
// from the boxes arriving, which they do under the loading cover: on a slow
// open the toast's 4.5 s were spent before the cover came down, and nobody
// (no player, and not the test above on a slow CI runner) saw it (the issue
// #1470, 19 Dec 2026). Here the Plaza's frames are held, as a slow phone
// holds them, so it stays under its cover well past the old 3.5 s.
test("the gift hint waits for the Plaza to be whole on screen", async ({
  browser,
}, info) => {
  const viewport = { width: 667, height: 375, inset: null };
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    // No frame runs from the moment the Plaza's layer is built until the
    // test lets them go: the Plaza is never whole meanwhile.
    await page.addInitScript(() => {
      const w = window as any;
      const frame = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) =>
        frame(function wait(time) {
          if (w.__framesHeld) return void frame(wait);
          callback(time);
        });
      new MutationObserver(() => {
        if (w.__framesHeld === undefined && document.getElementById("pz-cv"))
          w.__framesHeld = true;
      }).observe(document, { childList: true, subtree: true });
    });
    const errors = await openLobby(page);
    await page.evaluate(() => localStorage.setItem("ea-plaza-help", "1"));
    await page.click('#hub-scenes [data-hub-scene="plaza"]');
    // The boxes have arrived, under the cover.
    await expect(page.locator("#pz-treats")).not.toHaveText("0");
    expect(await page.evaluate(() => (window as any).__framesHeld)).toBe(true);
    await page.waitForTimeout(4500);
    await expect(page.locator("#hub-cover")).toBeVisible();
    expect((await feed(page)).join(" | ")).not.toContain("Gift boxes: toss");
    await expect(page.locator("#toast")).not.toHaveClass(/show/);
    // Whole on screen: now the hint, read in full.
    await page.evaluate(() => ((window as any).__framesHeld = false));
    await waitHubCoverGone(page);
    await expect
      .poll(async () => (await feed(page)).join(" | "), { timeout: 10_000 })
      .toContain("Gift boxes: toss one for the players near you");
    await expect(page.locator("#toast.show")).toContainText(
      "Toss gift boxes to players near you",
    );
    await fits(page, viewport);
    await snap(page, info, "plaza-gift-hint-after-cover");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Back in the Lobby before the hint was said: it is not said there, and it
// still counts as unsaid, so the next time the Plaza is whole it comes
// (plaza-gift-hint.ts). The toast used to show over the Lobby, and the hint
// counted as said from the moment the boxes arrived.
// And on a slow phone, whose frames are a second and more long: the cover
// starts to leave frames after the Plaza is whole, and the Plaza is hidden
// frames after you turn to the Lobby, and the hint's wait ran out inside
// those (main's full run on a slow runner, the issue #1478).
for (const frameMs of [0, 1500])
  test(`the gift hint is not said in the Lobby, and waits for the Plaza again${frameMs ? ` (frames ${frameMs} ms long)` : ""}`, async ({
    browser,
  }, info) => {
    test.setTimeout(frameMs ? 240_000 : 90_000);
    const viewport = { width: 667, height: 375, inset: null };
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      if (frameMs) await slowFrames(page, frameMs);
      // The page itself goes back to the Lobby the moment the Plaza is whole
      // (its cover starts to leave), well inside the hint's 3.5 s on any
      // machine: from here, a slow CI runner took longer than that to get to
      // the tap, and the hint was said in the Plaza first. And each time the
      // hint's toast shows, which scene it showed over.
      await page.addInitScript(() => {
        const w = window as any;
        w.__hintOver = [];
        let back = false;
        new MutationObserver(() => {
          const cover = document.getElementById("hub-cover");
          if (
            !back &&
            cover?.dataset.to === "plaza" &&
            cover.classList.contains("is-leaving")
          ) {
            back = true;
            w.__hintUnsaid = localStorage.getItem("ea-plaza-gift-hint");
            document
              .querySelector<HTMLElement>(
                '#hub-scenes [data-hub-scene="lobby"]',
              )!
              .click();
          }
          const toast = document.getElementById("toast");
          if (toast && !toast.dataset.watched) {
            toast.dataset.watched = "1";
            new MutationObserver(() => {
              if (
                toast.classList.contains("show") &&
                toast.textContent!.includes("Toss gift boxes")
              )
                w.__hintOver.push(document.body.dataset.hubScene);
            }).observe(toast, { attributes: true, attributeFilter: ["class"] });
          }
        }).observe(document, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ["class"],
        });
      });
      const errors = await openLobby(page);
      await page.evaluate(() => localStorage.setItem("ea-plaza-help", "1"));
      await page.click('#hub-scenes [data-hub-scene="plaza"]');
      // The Plaza was whole, and the page went back to the Lobby.
      await expect
        .poll(() => page.evaluate(() => (window as any).__hintUnsaid), {
          timeout: 30_000,
        })
        .toBeNull();
      await expect(page.locator(".lobby-layer")).toBeVisible();
      await waitHubCoverGone(page);
      const said = () =>
        page.evaluate(() => localStorage.getItem("ea-plaza-gift-hint"));
      const hintOver = () =>
        page.evaluate(() => (window as any).__hintOver as string[]);
      await page.waitForTimeout(4500);
      expect(await hintOver()).toEqual([]);
      expect(await said()).toBeNull();
      // Back in the Plaza: now it is said, and counted.
      await page.click('#hub-scenes [data-hub-scene="plaza"]');
      await expect(page.locator("#toast.show")).toContainText(
        "Toss gift boxes to players near you",
        { timeout: 15_000 },
      );
      expect(await hintOver()).toEqual(["plaza"]);
      expect(await said()).toBe("1");
      await waitHubCoverGone(page);
      await fits(page, viewport);
      if (!frameMs) await snap(page, info, "plaza-gift-hint-back-from-lobby");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Where the rules are written down: How to play, Plaza & friends.
for (const size of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
])
  test(`How to play explains the gift boxes at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const phone = size.width < 1000;
    const context = await browser.newContext({
      viewport: size,
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      const errors = await openHub(page);
      await page.locator("#home-settings").click();
      await page.locator('[data-settings-tab="help"]').click();
      await page.locator("#settings-howto").click();
      await page
        .locator('.htp-tabs [role="tab"]', { hasText: "Plaza & friends" })
        .click();
      for (const title of ["Gift boxes", "Catch the orbs"]) {
        const card = page.locator(".htp article, .htp li, .htp section", {
          hasText: title,
        });
        await card.last().scrollIntoViewIfNeeded();
        await expect(card.last()).toBeVisible();
      }
      await expect(page.locator(".htp")).toContainText(
        `Every ${PLAZA_GIFT.thanksEvery} they catch pay you ${PLAZA_GIFT.thanksCoins} coins`,
      );
      await expect(page.locator(".htp")).toContainText(
        `A gold coin orb pays ${PLAZA_GIFT.luckyCoins} coins`,
      );
      // Nothing cut short: every card's text reads in full.
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll(".htp p")]
          .filter(
            (p) =>
              p.scrollHeight > p.clientHeight + 1 ||
              p.scrollWidth > p.clientWidth + 1,
          )
          .map((p) => p.textContent),
      );
      expect(clipped).toEqual([]);
      const gift = page.locator(".htp", { hasText: "Gift boxes" });
      await page
        .getByText("Gift boxes", { exact: true })
        .scrollIntoViewIfNeeded();
      await snap(page, info, `help-gift-boxes-${size.width}x${size.height}`);
      await expect(gift).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
