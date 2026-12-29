// What comes up over the results (themes/poster/results-beside.css): the
// chat's drawer leaves every word and button in sight beside it (owner, 27
// Nov 2026: it hid the title and the rewards), and a toast stands over the
// court. The words are fitted again whenever their room changes.
import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  playOut,
  settled,
} from "../../scripts/results-2-0/ends";
import { settle, snap } from "./helpers";
import { ISLAND } from "./ui-measure";

const SIZES = [
  { width: 667, height: 375, phone: true, inset: NO_INSET },
  { width: 844, height: 390, phone: true, inset: NO_INSET },
  { width: 852, height: 393, phone: true, inset: ISLAND },
  { width: 1440, height: 900, phone: false, inset: NO_INSET },
];
const PIECES =
  ".rx-mode, .rx-head h2, .rx-line, .rx-moments li, .rx-reward, .rx-note, .rx-foot button";
const NOTICE = "Mina muốn làm bạn với bạn. Mở Bạn bè để trả lời.";

async function ended(
  browser: Browser,
  name: string,
  { width, height, phone, inset }: (typeof SIZES)[number],
) {
  const context = await browser.newContext({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
    }),
    page = await context.newPage();
  await playOut(
    page,
    ENDS.find((e) => e.name === name)!,
    {
      inset,
      lang: "vi",
    },
  );
  await expect(page.locator(".rx-foot button").first()).toBeVisible();
  await settled(page);
  return page;
}
/** Each of the words' pieces and the buttons, and what it says. */
const pieces = (page: Page) =>
  page.locator(PIECES).evaluateAll((all) =>
    all.map((el) => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      return { what: el.textContent, left, right, top, bottom };
    }),
  );
/** The names' own size, without what the room made of them. */
const cut = (page: Page) =>
  page
    .locator(".rx-head h2, .rx-moments b, .rx-foot button")
    .evaluateAll((all) =>
      all
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent),
    );
/**
 * The next frame, painted. The words are fitted to a new room in a
 * ResizeObserver, just before the paint: a reading between the two finds a
 * title nobody sees (351 px in 316 at 852x393, CI's run 52595511694).
 */
const painted = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );

for (const size of SIZES)
  test(`the chat beside the results at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const page = await ended(browser, "duel-level-up", size),
      before = await pieces(page);
    await page.locator("#chat-button").click();
    // A room, a party, Friends and System: the drawer at its widest.
    await page.evaluate(() => {
      document.body.dataset.chatTabs = "4";
    });
    const drawer = page.locator(".chat-drawer"),
      right = async () => {
        const box = (await drawer.boundingBox())!;
        return box.x + box.width;
      },
      covered = async () => {
        const edge = await right();
        return (await pieces(page))
          .filter((p) => p.left < edge || p.right > size.width)
          .map((p) => p.what);
      };
    await expect.poll(covered).toEqual([]);
    await painted(page);
    expect(await cut(page)).toEqual([]);
    await snap(page, info, `results-chat-${size.width}`);
    // Closed again, everything is back where it was.
    await page.locator(".chat-close").click();
    await expect(drawer).toBeHidden();
    await expect
      .poll(async () => (await pieces(page)).map((p) => Math.round(p.left)))
      .toEqual(before.map((p) => Math.round(p.left)));
    await page.context().close();
  });

for (const size of SIZES)
  test(`Details beside the chat at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const page = await ended(browser, "duel-level-up", size),
      sheet = page.locator(".rx-sheet");
    await page.locator(".rx-foot .rx-more").click();
    await expect(sheet).toBeVisible();
    await page.locator("#chat-button").click();
    await settle(page);
    const drawer = (await page.locator(".chat-drawer").boundingBox())!,
      words = sheet.locator("h2, h3, th, td, p, b, small, button");
    const covered = () =>
      words.evaluateAll(
        (all, edge) =>
          all
            .filter(
              (el) => el.getClientRects().length && el.textContent?.trim(),
            )
            .filter((el) => {
              const { left, right } = el.getBoundingClientRect();
              return left < edge + 4 || right > innerWidth;
            })
            .map((el) => el.textContent),
        drawer.x + drawer.width,
      );
    await expect.poll(covered).toEqual([]);
    // Its own edge too: none of the panel lies under the drawer.
    expect((await sheet.boundingBox())!.x).toBeGreaterThanOrEqual(
      drawer.x + drawer.width - 1,
    );
    await snap(page, info, `results-details-chat-${size.width}`);
    await page.context().close();
  });

for (const size of SIZES)
  test(`a toast stands over the court at ${size.width}x${size.height}`, async ({
    browser,
  }) => {
    const page = await ended(browser, "duel-level-up", size);
    await page.evaluate((words) => {
      const toast = document.getElementById("toast")!;
      toast.textContent = words;
      toast.style.transition = "none";
      toast.classList.add("show");
    }, NOTICE);
    const toast = (await page.locator("#toast").boundingBox())!,
      chat = (await page.locator("#chat-button").boundingBox())!,
      words = (await page.locator(".rx-body").boundingBox())!;
    expect(toast.x).toBeGreaterThanOrEqual(chat.x + chat.width);
    expect(toast.x + toast.width).toBeLessThanOrEqual(words.x);
    expect(toast.y).toBeGreaterThanOrEqual(0);
    await page.context().close();
  });

test("the screen gets another size: words and ground fit it", async ({
  browser,
}) => {
  const page = await ended(browser, "keeper-chest", SIZES[1]);
  await page.setViewportSize({ width: 667, height: 375 });
  await expect.poll(() => cut(page)).toEqual([]);
  // One ground, painted for the new size.
  await expect
    .poll(() =>
      page.locator(".rx-ground").evaluateAll((all) =>
        all.map((el) => {
          const { width, height } = el as HTMLCanvasElement;
          return (width / height).toFixed(2);
        }),
      ),
    )
    .toEqual([(667 / 375).toFixed(2)]);
  await page.context().close();
});

test("a medal says it: no toast says it again", async ({ browser }) => {
  const page = await ended(browser, "duel-busy", SIZES[1]);
  await expect(page.locator(".rx-moments li").first()).toBeVisible();
  await expect(page.locator(".is-rank").first()).toBeVisible();
  // (The harness has a toast of its own.)
  await expect(page.locator("#toast")).not.toContainText("Flare");
  await page.context().close();
});
