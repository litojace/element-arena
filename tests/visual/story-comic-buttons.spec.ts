import { expect, test, type Page } from "@playwright/test";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import { openComic } from "./comic-reading";
import { expectClearance } from "./clearance";
import { expectNoFontFallback } from "./font-fallback";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems } from "./ui-measure";

/*
 * A comic is read by its buttons alone, and Skip says it is held (owner,
 * 31 Dec 2026: "chỉ bấm nút được thôi ... nút skip nên có gì đó indicates
 * hold mấy giây đó để skip").
 */
const COMIC = "ch1.opening";
const PHONE = { width: 667, height: 375, phone: true };
const comic = (page: Page) => page.locator(".story-comic");
const hint = (page: Page) => page.locator(".hs-hint");

/** Where the reader is: the page, and how many of its panels are shown. */
const place = (page: Page) =>
  comic(page).evaluate(
    (e: HTMLElement) => `${e.dataset.page}/${e.dataset.shown}`,
  );
/** The newest panel still plays (its own motion, not what loops nor the
 *  sky behind it). */
const playing = (page: Page) =>
  page
    .locator(".sc-panel.is-playing")
    .last()
    .evaluate((panel) =>
      panel
        .getAnimations({ subtree: true })
        .some(
          (a) =>
            a.playState === "running" &&
            a.effect!.getTiming().iterations !== Infinity &&
            !(a as CSSAnimation).animationName?.startsWith("sc-scene-"),
        ),
    );
/** How much of Skip's block is cream, 0 to 1. */
const filled = (page: Page) =>
  page.locator(".hs-full").evaluate((full) => {
    const [, right] = getComputedStyle(full).clipPath.match(
      /inset\(0(?:px|%)? ([\d.]+)%/,
    ) ?? [null, "0"];
    return 1 - Number(right) / 100;
  });

/** One finger on the page, as a phone's. */
async function finger(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, touchPoints: { x: number; y: number }[]) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints } as never);
  return {
    down: (x: number, y: number) => touch("touchStart", [{ x, y }]),
    move: (x: number, y: number) => touch("touchMove", [{ x, y }]),
    up: () => touch("touchEnd", []),
  };
}
const middle = async (page: Page, selector: string) => {
  const b = (await page.locator(selector).boundingBox())!;
  return [b.x + b.width / 2, b.y + b.height / 2] as const;
};

test("only the buttons turn a page, and a double tap on Next is one press", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(
    browser,
    COMIC,
    "en",
    PHONE,
  );
  const start = await place(page);
  // Played out, one press of Next would turn it: a tap on the picture, the
  // chapter's name or the foot between the buttons doesn't.
  await expect.poll(() => playing(page), { timeout: 15_000 }).toBe(false);
  for (const where of [".sc-pages", ".sc-heading", ".sc-foot"]) {
    await page.waitForTimeout(DOUBLE_TAP_MS);
    await page.touchscreen.tap(...(await middle(page, where)));
    expect(await place(page), where).toBe(start);
  }
  // The presses are made in the page, so a slow machine can't part them.
  const press = (times: number) =>
    page.evaluate(
      async ({ times, apart }) => {
        await new Promise((done) => setTimeout(done, apart));
        const next = document.querySelector<HTMLElement>(".sc-next")!;
        for (let i = 0; i < times; i++) next.click();
      },
      { times, apart: DOUBLE_TAP_MS },
    );
  // On a panel that has played out, two quick presses are one step, and the
  // panel it brings plays on.
  await press(2);
  await expect(comic(page)).toHaveAttribute("data-page", "why");
  expect(await playing(page), "the second tap finished it").toBe(true);
  // On one that plays they finish it, no more.
  await press(2);
  expect(await playing(page)).toBe(false);
  await expect(comic(page)).toHaveAttribute("data-page", "why");
  // And a press after a moment goes on.
  await press(1);
  await expect(comic(page)).toHaveAttribute("data-page", "wake");
  expect(errors).toEqual([]);
  await context.close();
});

for (const reduced of [false, true])
  test(`Skip is held to leave${reduced ? ", with Reduce motion" : ""}: let go or slid off it runs back and says so`, async ({
    browser,
  }) => {
    const { context, page, errors } = await openComic(
      browser,
      COMIC,
      "en",
      PHONE,
      { saved: reduced ? { "ea-reduce-motion": "on" } : {} },
    );
    await expect(page.locator(".hs-button")).toHaveText(/Hold to skip/);
    const touch = await finger(page);
    const skip = await middle(page, ".hs-button");
    const startsAgain = async (how: string) => {
      // Filling, as far as it got; then back to nothing, with the words.
      await expect.poll(() => filled(page), how).toBeGreaterThan(0.1);
      return async () => {
        await expect(hint(page), how).toHaveText("Hold it a little longer");
        await expect(hint(page), how).toHaveCSS("opacity", "1");
        await expect(page.locator(".sc-heading")).toHaveCSS("opacity", "0");
        await expect.poll(() => filled(page), how).toBe(0);
        // They go by themselves, and the chapter's name is back.
        await expect(hint(page), how).toHaveCSS("opacity", "0");
        await expect(page.locator(".sc-heading")).toHaveCSS("opacity", "1");
        await expect(comic(page), how).toBeVisible();
      };
    };
    expect(await filled(page)).toBe(0);
    await touch.down(...skip);
    const lifted = await startsAgain("lifted");
    await touch.up();
    await lifted();
    await touch.down(...skip);
    const slid = await startsAgain("slid off");
    await touch.move(skip[0], skip[1] + 120);
    await slid();
    await touch.up();

    // Held to the end it leaves. The finger is still down then, over the
    // Lobby's coins, which open the Shop: its lift presses nothing.
    await page.evaluate(() => {
      const w = window as any;
      w.__clicks = 0;
      document.addEventListener("click", () => w.__clicks++);
    });
    await touch.down(...skip);
    await expect(comic(page)).toHaveCount(0);
    await touch.up();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as any).__clicks)).toBe(0);
    // The next press is the player's own.
    await page.mouse.click(...skip);
    expect(await page.evaluate(() => (window as any).__clicks)).toBe(1);
    expect(await page.evaluate(() => (window as any).__comicDone)).toEqual({
      picked: {},
      skipped: true,
    });
    expect(errors).toEqual([]);
    await context.close();
  });

for (const { id: lang } of LOCALES)
  for (const size of [
    PHONE,
    { width: 852, height: 393, phone: true, inset: ISLAND },
  ])
    test(`Skip's words, its hint and every comic's title fit (${lang} at ${size.width})`, async ({
      browser,
    }, info) => {
      const name = `story-comic-skip-${lang}-${size.width}`;
      const { context, page, errors } = await openComic(
        browser,
        COMIC,
        lang,
        size,
      );
      const words = MESSAGES[lang] as Record<string, string>;
      const broken = await page.evaluate(
        (titles) => {
          const at = (q: string) => document.querySelector<HTMLElement>(q)!;
          const [kicker, title] = [at(".sc-kicker"), at(".sc-title")];
          const heading = at(".sc-heading");
          const was = [kicker.textContent, title.textContent];
          const ink = document.createRange();
          const wrong = titles.filter(([, over, name, earlier]) => {
            heading.classList.toggle("is-earlier", earlier);
            kicker.textContent = over;
            title.textContent = name;
            ink.selectNodeContents(title);
            const box = ink.getBoundingClientRect();
            const line = parseFloat(getComputedStyle(title).lineHeight);
            const tools = at(".sc-tools").getBoundingClientRect();
            return (
              box.height > line * 1.5 ||
              box.right > tools.left - 8 ||
              heading.getBoundingClientRect().height > tools.height
            );
          });
          [kicker.textContent, title.textContent] = was;
          heading.classList.remove("is-earlier");
          return wrong.map(([id, over]) => `${id} (${over})`);
        },
        // Under its chapter's name, and under "earlier" on a later read.
        COMICS.flatMap((c) =>
          [false, true].map((earlier) => {
            const chapter = words[c.kicker];
            const over = earlier
              ? words["story.comic.earlier"].replace("{chapter}", chapter)
              : chapter;
            return [c.id, over, words[c.title], earlier] as const;
          }),
        ),
      );
      expect(broken, "titles not on one line beside the buttons").toEqual([]);

      const [x, y] = await middle(page, ".hs-button");
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.waitForTimeout(100);
      await page.mouse.up();
      await expect(hint(page)).toHaveCSS("opacity", "1");
      const beside = await page.evaluate(() => {
        const box = (q: string) =>
          document.querySelector(q)!.getBoundingClientRect();
        const [words, auto, head] = [".hs-hint", ".sc-auto", ".sc-head"].map(
          box,
        );
        return {
          clearOfAuto: auto.left - words.right >= 8,
          inside: words.left >= head.left,
          inTheHead: words.top >= head.top && words.bottom <= head.bottom,
        };
      });
      expect(beside).toEqual({
        clearOfAuto: true,
        inside: true,
        inTheHead: true,
      });
      await settle(page);
      await snap(page, info, name);
      await expectMarksWhole(page, name);
      await expectClearance(page, name);
      await expectNoFontFallback(page, name, { root: ".story-comic .sc-head" });
      expect(await layoutProblems(page, size), name).toEqual([]);

      // The longest of them, read later: two lines in the buttons' height.
      await expect(hint(page)).toHaveCSS("opacity", "0");
      const dream = COMICS.find((c) => c.id === "ch4.opening")!;
      await page.locator(".sc-heading").evaluate(
        (heading, [over, title]) => {
          heading.classList.add("is-earlier");
          heading.querySelector(".sc-kicker")!.textContent = over;
          heading.querySelector(".sc-title")!.textContent = title;
        },
        [
          words["story.comic.earlier"].replace(
            "{chapter}",
            words[dream.kicker],
          ),
          words[dream.title],
        ],
      );
      await expect(page.locator(".sc-heading")).toHaveCSS("opacity", "1");
      await snap(page, info, `${name}-earlier`);
      await expectMarksWhole(page, `${name}-earlier`);
      await expectClearance(page, `${name}-earlier`);
      expect(errors).toEqual([]);
      await context.close();
    });
