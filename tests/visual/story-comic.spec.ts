import {
  expect,
  test,
  type Browser,
  type Page,
  type TestInfo,
} from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { askReducedMotion, openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The story comic (story/comic/), behind the story flag: opened the way the
// development build opens it (story-dev.ts), as the harness's fighter.
// Chapter 1's opening in all six languages at the smallest phone held
// sideways: every bubble, caption and button whole and inside its box,
// bubbles three lines at most (03-chapter-1.md, "How long a bubble may
// be"), Vietnamese marks whole, no letter in a fallback font, stacked words
// clear (expectMarksWhole). Then reading it: Next, Back, a reply's own
// page, Skip, and nothing fetched while it is read.
const COMIC = "ch1.opening";
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const PHONE = { width: 667, height: 375 };
const SIZES = [
  { width: 667, height: 375, phone: true, inset: undefined },
  { width: 844, height: 390, phone: true, inset: undefined },
  { width: 852, height: 393, phone: true, inset: ISLAND },
  { width: 1440, height: 900, phone: false, inset: undefined },
] as const;

type Size = { width: number; height: number; phone: boolean; inset?: Insets };
const label = (s: Size) => `${s.width}x${s.height}${s.inset ? "-island" : ""}`;

/** The Lobby in `lang` at `size`, the comic opened over it. */
async function openComic(browser: Browser, lang: Locale, size: Size) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
    deviceScaleFactor: size.phone ? 2 : 1,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  const errors = await openLobby(page);
  if (size.inset) await setInsets(page, size.inset);
  await page.evaluate((id) => {
    const w = window as unknown as {
      __storyComic: { open(id: string): Promise<unknown> };
      __comicDone?: Promise<unknown>;
    };
    w.__comicDone = w.__storyComic.open(id);
  }, COMIC);
  await expect(page.locator(".story-comic")).toBeVisible({ timeout: 30_000 });
  return { context, page, errors };
}

const shownPanels = (page: Page) =>
  page.locator(".story-comic .sc-page.is-current .sc-panel.is-shown");

/** Tap Next until the page's panels are all shown. */
async function showWholePage(page: Page) {
  const next = page.locator(".story-comic .sc-next");
  const total = await page
    .locator(".story-comic .sc-page.is-current .sc-panel")
    .count();
  while ((await shownPanels(page).count()) < total) await next.click();
  await settle(page);
}

/** What is wrong with the comic as shown, box by box. */
function comicProblems(page: Page, inset: Insets | undefined) {
  return page.evaluate((inset) => {
    const out: string[] = [];
    const R = (e: Element) => e.getBoundingClientRect();
    const root = document.querySelector(".story-comic")!;
    const L = inset?.left ?? 0,
      Rt = innerWidth - (inset?.right ?? 0),
      B = innerHeight - (inset?.bottom ?? 0);
    const words = (e: Element) => (e.textContent ?? "").trim().slice(0, 40);
    const within = (a: DOMRect, b: DOMRect, room = 0.5) =>
      a.left >= b.left - room &&
      a.right <= b.right + room &&
      a.top >= b.top - room &&
      a.bottom <= b.bottom + room;
    for (const e of root.querySelectorAll(
      ".sc-head > *, .sc-foot .ui-btn:not([hidden]), .sc-page.is-current .sc-panel",
    )) {
      const r = R(e);
      if (!r.width) continue;
      if (
        r.left < L - 0.5 ||
        r.right > Rt + 0.5 ||
        r.bottom > B + 0.5 ||
        r.top < -0.5
      )
        out.push(`outside the safe area: ${words(e) || e.className}`);
    }
    for (const b of root.querySelectorAll(".sc-foot .ui-btn")) {
      const r = R(b);
      if (!r.width) continue;
      if (r.height < 44)
        out.push(`button under 44 px: ${words(b)} (${r.height})`);
      if (b.scrollWidth > b.clientWidth + 1) out.push(`label cut: ${words(b)}`);
    }
    const back = root.querySelector(".sc-back")!;
    const next = root.querySelector<HTMLElement>(".sc-next")!;
    if (!next.hidden && Math.abs(R(back).width - R(next).width) > 0.5)
      out.push(`Back and Next differ: ${R(back).width} / ${R(next).width}`);
    const replies = [...root.querySelectorAll(".sc-reply")].map(R);
    if (replies.some((r) => Math.abs(r.width - replies[0].width) > 0.5))
      out.push(`replies differ in width: ${replies.map((r) => r.width)}`);
    for (const panel of root.querySelectorAll(
      ".sc-page.is-current .sc-panel",
    )) {
      const box = R(panel);
      const bubbles = [...panel.querySelectorAll(".sc-bubble")];
      for (const b of bubbles) {
        const r = R(b);
        const tag = R(b.querySelector(".sc-who")!);
        const text = b.querySelector(".sc-words")!;
        const lines = Math.round(
          R(text).height / parseFloat(getComputedStyle(text).lineHeight),
        );
        if (!within(r, box) || !within(tag, box))
          out.push(`bubble leaves its panel: ${words(text)}`);
        if (lines > 3)
          out.push(`bubble over three lines (${lines}): ${words(text)}`);
        if (text.scrollWidth > text.clientWidth + 1)
          out.push(`bubble words cut: ${words(text)}`);
      }
      for (let i = 0; i < bubbles.length; i++)
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = R(bubbles[i]),
            c = R(bubbles[j]);
          if (
            a.left < c.right &&
            c.left < a.right &&
            a.top < c.bottom &&
            c.top < a.bottom
          )
            out.push(
              `bubbles overlap: ${words(bubbles[i])} / ${words(bubbles[j])}`,
            );
        }
      for (const c of panel.querySelectorAll(".sc-caption, .sc-you")) {
        if (!within(R(c), box))
          out.push(`words leave their panel: ${words(c)}`);
        for (const b of bubbles) {
          const a = R(c),
            d = R(b);
          if (
            a.left < d.right &&
            d.left < a.right &&
            a.top < d.bottom &&
            d.top < a.bottom
          )
            out.push(`words under a bubble: ${words(c)}`);
        }
      }
      for (const a of panel.querySelectorAll<HTMLCanvasElement>(".sc-actor"))
        if (!a.width || !a.height)
          out.push(`a figure didn't paint: ${a.dataset.who}`);
    }
    return out;
  }, inset ?? null);
}

/** Every page of the comic, whole, checked; the reply that adds a page. */
async function checkEveryPage(
  page: Page,
  name: string,
  size: Size,
  info?: TestInfo,
) {
  const pages: string[] = [];
  for (;;) {
    await showWholePage(page);
    const id = await page.locator(".story-comic").getAttribute("data-page");
    pages.push(id!);
    expect(await comicProblems(page, size.inset), `${name} ${id}`).toEqual([]);
    expect(
      await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      `${name} ${id}`,
    ).toEqual([]);
    await expectMarksWhole(page, `${name}-${id}`);
    if (info) await snap(page, info, `${name}-${id}`);
    const reply = page.locator('.story-comic .sc-reply[data-reply="rockOkay"]');
    if (await reply.count()) await reply.click();
    else if (await page.locator(".story-comic .sc-next").isVisible())
      await page.locator(".story-comic .sc-next").click();
    if (!(await page.locator(".story-comic").count())) break;
  }
  return pages;
}

for (const lang of LANGS)
  test(`the comic reads whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const { context, page, errors } = await openComic(browser, lang, {
      ...PHONE,
      phone: true,
    });
    try {
      const pages = await checkEveryPage(
        page,
        `story-comic-${lang}`,
        { ...PHONE, phone: true },
        info,
      );
      expect(pages).toEqual(["road", "wake", "rock"]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("reading: next, back, a reply's own page, skip; nothing fetched", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const { context, page, errors } = await openComic(browser, "en", {
    ...PHONE,
    phone: true,
  });
  try {
    const comic = page.locator(".story-comic");
    // The Lobby under the comic warms the battle kit in the background
    // (courts, world art): wait until the page has fetched nothing for
    // 2 s, then count only what reading the comic fetches.
    const fetched: string[] = [];
    page.on("request", (r) => fetched.push(r.url()));
    for (let quiet = 0, seen = -1; quiet < 4;) {
      quiet = fetched.length === seen ? quiet + 1 : 0;
      seen = fetched.length;
      await page.waitForTimeout(500);
    }
    fetched.length = 0;
    await expect(comic).toHaveAttribute("data-page", "road");
    await expect(page.locator(".sc-back")).toBeDisabled();
    // A tap on the page goes on, as Next does.
    await page.locator(".sc-pages").click();
    await expect(comic).toHaveAttribute("data-page", "wake");
    await expect(shownPanels(page)).toHaveCount(1);
    await page.locator(".sc-next").click();
    await expect(shownPanels(page)).toHaveCount(2);
    // Back hides the last panel, then goes to the page before.
    await page.locator(".sc-back").click();
    await expect(shownPanels(page)).toHaveCount(1);
    await page.locator(".sc-back").click();
    await expect(comic).toHaveAttribute("data-page", "road");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    // The replies wait: a tap on the page doesn't skip them.
    await expect(page.locator(".sc-reply")).toHaveCount(2);
    await expect(page.locator(".sc-next")).toBeHidden();
    await page.locator(".sc-pages").click();
    await expect(comic).toHaveAttribute("data-page", "wake");
    await expect(page.locator(".sc-pageno")).toHaveText("2 / 2");
    await page.locator('.sc-reply[data-reply="rockOkay"]').click();
    await expect(comic).toHaveAttribute("data-page", "rock");
    await expect(page.locator(".sc-pageno")).toHaveText("3 / 3");
    // Back to the replies: the picked one shows cream (aria-pressed).
    await page.locator(".sc-back").click();
    await expect(
      page.locator('.sc-reply[data-reply="rockOkay"]'),
    ).toHaveAttribute("aria-pressed", "true");
    // The other reply skips the extra page and ends the comic.
    await page.locator('.sc-reply[data-reply="bringIt"]').click();
    await expect(comic).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__comicDone)).toEqual({
      picked: { wake: "bringIt" },
      skipped: false,
    });
    expect(fetched, "fetched while reading").toEqual([]);

    // Skip ends it at once, from anywhere; so does Escape.
    for (const how of ["button", "key"] as const) {
      await page.evaluate(() => {
        const w = window as any;
        w.__comicDone = w.__storyComic.open("ch1.opening");
      });
      await expect(comic).toBeVisible({ timeout: 30_000 });
      if (how === "button") await page.locator(".sc-skip").click();
      else await page.keyboard.press("Escape");
      await expect(comic).toHaveCount(0);
      expect(await page.evaluate(() => (window as any).__comicDone)).toEqual({
        picked: {},
        skipped: true,
      });
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const lang of ["en", "vi"] as const)
  for (const size of SIZES)
    test(`the comic in ${lang} at ${label(size)}, page by page`, async ({
      browser,
    }, info) => {
      test.setTimeout(150_000);
      const { context, page, errors } = await openComic(browser, lang, size);
      try {
        const pages = await checkEveryPage(
          page,
          `story-comic-${lang}-${label(size)}`,
          size,
        );
        expect(pages).toEqual(["road", "wake", "rock"]);
        // The pictures, page by page (reopened, each page whole).
        await page.evaluate(() => {
          const w = window as any;
          w.__comicDone = w.__storyComic.open("ch1.opening");
        });
        for (const id of ["road", "wake", "rock"]) {
          await expect(page.locator(".story-comic")).toHaveAttribute(
            "data-page",
            id,
          );
          await showWholePage(page);
          await snap(page, info, `story-comic-${lang}-${label(size)}-${id}`);
          const reply = page.locator('.sc-reply[data-reply="rockOkay"]');
          if (await reply.count()) await reply.click();
          else await page.locator(".sc-next").click();
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("motion: the newest panel plays the live rigs; Auto turns panels; Reduce motion holds stills", async ({
  browser,
}) => {
  test.setTimeout(150_000);
  const phone = { ...PHONE, phone: true };
  const { context, page, errors } = await openComic(browser, "en", phone);
  try {
    const comic = page.locator(".story-comic");
    await expect(comic).toHaveClass(/is-moving/);
    // A tap turns the page without the phone's tap highlight flashing
    // over the panels.
    expect(
      await page
        .locator(".sc-pages")
        .evaluate((e) => getComputedStyle(e).webkitTapHighlightColor),
    ).toBe("rgba(0, 0, 0, 0)");
    // One live canvas, in the playing panel, drawn (its stills hidden).
    await expect(page.locator(".sc-live")).toHaveCount(1);
    await expect(
      page.locator(
        '.sc-page[data-page="road"] .sc-panel.is-playing.is-live .sc-live',
      ),
    ).toHaveCount(1);
    await page.locator(".sc-pages").click();
    await expect(
      page.locator('.sc-page[data-page="wake"] .sc-panel.is-playing .sc-live'),
    ).toHaveCount(1);
    await expect(page.locator(".sc-panel.is-playing")).toHaveCount(1);
    // Auto: the next panel comes by itself once this one has been read.
    await page.locator(".sc-auto").click();
    await expect(page.locator(".sc-auto")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator(".story-comic")).toHaveAttribute(
      "data-shown",
      "2",
      {
        timeout: 15_000,
      },
    );
    await page.locator(".sc-skip").click();
    await expect(comic).toHaveCount(0);

    // Reduce motion: no live rigs, no camera; stills and the fade only.
    await askReducedMotion(page, true);
    await page.evaluate(() => {
      const w = window as any;
      w.__comicDone = w.__storyComic.open("ch1.opening");
    });
    await expect(comic).toBeVisible({ timeout: 30_000 });
    await expect(comic).not.toHaveClass(/is-moving/);
    await expect(page.locator(".sc-live")).toHaveCount(0);
    await expect(
      page.locator('.sc-page[data-page="road"] .sc-panel .sc-actor').first(),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document
            .querySelector(".story-comic")!
            .getAnimations({ subtree: true })
            .filter((a) => !(a as CSSTransition).transitionProperty).length,
      ),
      "CSS animations with Reduce motion",
    ).toBe(0);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
