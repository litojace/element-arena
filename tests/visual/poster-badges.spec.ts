import { expect, test, type Page } from "@playwright/test";
import { box, openLobby, skipTour } from "./helpers";

// Every notification indicator in the Plaza's shape (owner, 28 Nov 2026):
// themes/poster/badges.css. Counts and dots are red squares with an ink
// edge and a hard shadow; news is a violet square with a white ✦.
/** Shows every kind on the Lobby (the fake server has nothing waiting). */
const showAll = (page: Page) =>
  page.evaluate(() => {
    const b = (id: string) =>
      document.querySelector<HTMLElement>(`[data-badge-for="${id}"]`)!;
    Object.assign(b("friends"), { hidden: false, textContent: "3" });
    const m = b("missions");
    Object.assign(m, { hidden: false, textContent: "" });
    m.classList.add("is-dot");
    // News (violet ✦): no badge carries it on the Lobby today (the Spire's
    // moved to PLAY's tile, 6 Dec 2026); Ranks' slot shows the style.
    const r = b("ranks");
    Object.assign(r, { hidden: false, textContent: "" });
    r.classList.add("is-new");
    const c = document.querySelector<HTMLElement>(".chat-unread")!;
    Object.assign(c, { hidden: false, textContent: "2" });
  });

const look = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const el = document.querySelector(selector)!;
    const cs = getComputedStyle(el);
    const before = getComputedStyle(el, "::before");
    const g = document.createElement("canvas").getContext("2d")!;
    const rgb = (c: string) => {
      g.fillStyle = c;
      g.fillRect(0, 0, 1, 1);
      return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    };
    return {
      radius: cs.borderTopLeftRadius,
      bg: rgb(cs.backgroundColor),
      image: cs.backgroundImage,
      shadow: cs.boxShadow,
      mark: before.maskImage,
    };
  }, selector);

for (const size of [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
])
  test(`indicators are the Plaza's squares at ${size.name}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    const page = await context.newPage();
    await openLobby(page);
    await skipTour(page).catch(() => {});
    await showAll(page);
    const [hot] = await page.evaluate(() => {
      const g = document.createElement("canvas").getContext("2d")!;
      const i = document.createElement("i");
      i.style.color = "var(--hot-fill)";
      document.body.append(i);
      g.fillStyle = getComputedStyle(i).color;
      g.fillRect(0, 0, 1, 1);
      return [[...g.getImageData(0, 0, 1, 1).data.slice(0, 3)]];
    });
    for (const selector of [
      '[data-badge-for="friends"]',
      '[data-badge-for="missions"]',
      ".chat-unread",
    ]) {
      const s = await look(page, selector);
      expect(s.radius, selector).toBe("0px");
      expect(s.bg, selector).toEqual(hot);
      expect(s.image, selector).toBe("none"); // no gloss
      expect(s.shadow, selector).toContain("1.5px"); // the ink edge
    }
    const news = await look(page, '[data-badge-for="ranks"]');
    expect(news.radius).toBe("0px");
    expect(news.bg).not.toEqual(hot);
    expect(news.image).toBe("none"); // no glow gradient
    expect(news.shadow).not.toMatch(/10px/); // no soft glow
    expect(news.mark).toContain("svg"); // the ✦, not colour alone
    if (!size.phone) {
      // Beside the words on a desktop: the count stays clear of its word.
      const count = await box(page, '[data-badge-for="friends"]');
      const word = await box(
        page,
        '.lobby-rail [data-lobby-action="friends"] > span',
      );
      expect(count.x + count.width).toBeLessThanOrEqual(word.x);
    }
    await context.close();
  });

// The rail stays in view beside an open screen, and so does its badges'
// ping: paused under the screen, it stood still as a ring around Missions'
// dot until the screen closed (owner, 3 Dec 2026).
test("a badge's ping plays on beside an open screen", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await skipTour(page);
  await openLobby(page);
  // Shown now: its ping starts (three times, 1.4 s each, 0.3 s in).
  await showAll(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  const ping = () =>
    page.evaluate(() => {
      const dot = document.querySelector('[data-badge-for="missions"]');
      const a = document
        .getAnimations()
        .find(
          (a) =>
            (a.effect as KeyframeEffect | null)?.target === dot &&
            (a as CSSAnimation).animationName === "lobby-badge-ping",
        );
      return a
        ? { state: a.playState, time: Number(a.currentTime) }
        : { state: "finished", time: Infinity };
    });
  const first = await ping();
  expect(first.state).not.toBe("paused");
  // It moves on (or has played out). Asked over a few seconds, not once
  // after 500 ms: on CI's slow renderer, opening the fitting room can hold
  // the page's frames for that long, and the ping's clock then reads the
  // same twice while it is running (CI, 6 Dec 2026).
  await expect
    .poll(
      async () => {
        const later = await ping();
        return (
          later.state !== "paused" &&
          (later.state !== "running" || later.time > first.time)
        );
      },
      { timeout: 4000 },
    )
    .toBe(true);
  await context.close();
});
