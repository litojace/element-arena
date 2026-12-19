import { expect, test, type Page } from "@playwright/test";
import { openHub, openLobby, openPlaza, skipTour, snap } from "./helpers";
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

// The hint is said once the Plaza is whole on screen, not while it loads
// under the Lobby–Plaza cover (hub-cover.ts). It used to start 3.5 s after
// your boxes were counted, cover or no cover: on a slow start its toast
// came up over the cover and its 4.5 s ran out before the Plaza showed
// (main's full run, 19 Dec: no toast left to read on a slow CI runner).
test("the gift hint waits until the Plaza is whole on screen", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    // A slow start: from the moment the Plaza's layer is in the page, no
    // frame is drawn until the test lets them go, so it is never whole
    // and the cover stays up.
    await page.addInitScript(() => {
      const w = window as any,
        raf = window.requestAnimationFrame.bind(window),
        held: FrameRequestCallback[] = [];
      w.__frames = {
        hold: false,
        seen: false,
        release() {
          this.hold = false;
          for (const cb of held.splice(0)) raf(cb);
        },
      };
      window.requestAnimationFrame = (cb) =>
        w.__frames.hold ? (held.push(cb), 0) : raf(cb);
      new MutationObserver(() => {
        if (w.__frames.seen || !document.querySelector(".plaza-layer")) return;
        w.__frames.seen = w.__frames.hold = true;
        // (The document: its root element is not there yet at this point.)
      }).observe(document, { childList: true, subtree: true });
    });
    const errors = await openLobby(page);
    await page.evaluate(() => localStorage.setItem("ea-plaza-help", "1"));
    await page.click('#hub-scenes [data-hub-scene="plaza"]');
    // (No frames from here: read the page, never click or wait on layout.)
    const state = () =>
      page.evaluate(() => {
        const cover = document.getElementById("hub-cover");
        return {
          boxes: document.getElementById("pz-treats")?.textContent ?? "",
          cover: !!cover && !cover.hidden,
          toast: document.querySelector("#toast.show")?.textContent ?? "",
          feed: ((window as any).__plaza?.feed() as string[] | undefined) ?? [],
        };
      });
    // Your boxes are counted (the hint's old clock started here)…
    await expect
      .poll(async () => Number((await state()).boxes), {
        message: "gift boxes counted under the cover",
      })
      .toBeGreaterThan(0);
    // …and well past its old 3.5 s, with the cover still up, nothing is said.
    await page.waitForTimeout(4500);
    const loading = await state();
    expect(loading.cover, "the cover is still up").toBe(true);
    expect(loading.toast, "a toast over the loading cover").toBe("");
    expect(loading.feed.join(" | ")).not.toContain("Gift boxes");
    // The Plaza shows: now the hint, over the Plaza, not the cover.
    await page.evaluate(() => (window as any).__frames.release());
    await expect
      .poll(async () => (await state()).toast, { timeout: 15_000 })
      .toContain("Toss gift boxes to players near you");
    const shown = await state();
    expect(shown.cover, "the cover has gone when the hint shows").toBe(false);
    expect(shown.feed.join(" | ")).toContain(
      "Gift boxes: toss one for the players near you",
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
