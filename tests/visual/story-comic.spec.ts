import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  allPagesIn,
  checkEveryPage,
  label,
  openComic,
  openOver,
  showWholePage,
  shownPanels,
  stepOnce,
} from "./comic-reading";
import { askReducedMotion, snap } from "./helpers";
import { ISLAND } from "./ui-measure";
import { measure } from "./word-contrast";

// The story comic (story/comic/), behind the story flag: opened the way the
// development build opens it (story-dev.ts), as the harness's fighter.
// Chapter 1's opening in all six languages at the smallest phone held
// sideways: every bubble, caption and button whole and inside its box,
// bubbles four lines at most (comic-bubble-problems.ts), Vietnamese marks
// whole, no letter in a fallback font, stacked words
// clear (expectMarksWhole). Then reading it: Next, Back, a reply's own
// page, Skip, and nothing fetched while it is read.
const COMIC = "ch1.opening";
/** Its pages in order, with the reply that asks after the rock. */
const PAGES = ["road", "why", "wake", "burst", "reply", "rock"];
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const PHONE = { width: 667, height: 375 };
const SIZES = [
  { width: 667, height: 375, phone: true, inset: undefined },
  { width: 844, height: 390, phone: true, inset: undefined },
  { width: 852, height: 393, phone: true, inset: ISLAND },
  { width: 1440, height: 900, phone: false, inset: undefined },
] as const;

/** Hold Skip down for `ms`, then let go. */
async function holdSkip(page: Page, ms: number) {
  const b = (await page.locator(".story-comic .sc-skip").boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

/**
 * A page's near layer (a framing tuft, or the burst's clods of dirt): how
 * opaque it is and which animations run on it.
 */
const nearLayer = (page: Page, id: string) =>
  page.evaluate((id) => {
    const near = document.querySelector<HTMLElement>(
      `.story-comic .sc-page[data-page="${id}"] .sc-layer.is-near`,
    )!;
    return {
      opacity: getComputedStyle(near).opacity,
      animations: near
        .getAnimations()
        .map((a) => (a as CSSAnimation).animationName),
    };
  }, id);

for (const lang of LANGS)
  test(`the comic reads whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const { context, page, errors } = await openComic(browser, COMIC, lang, {
      ...PHONE,
      phone: true,
    });
    try {
      const pages = await checkEveryPage(
        page,
        `story-comic-${lang}`,
        { ...PHONE, phone: true },
        { info, reply: "rockOkay" },
      );
      expect(pages).toEqual(PAGES);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("reading: next, back, a reply's own page, skip; nothing fetched", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  // The music is off here, so the game asks for no song. With it on, a
  // Lobby song that fails to load is asked for again three times, seconds
  // apart (audio.ts, RETRY_MS), and CI's Chromium can decode none of the
  // songs (no AAC decoder: "Unable to decode audio data"): the last ask
  // came while the comic was being read, in every run (20 Dec 2026).
  const { context, page, errors } = await openComic(
    browser,
    COMIC,
    "en",
    { ...PHONE, phone: true },
    { musicOff: true, whole: false },
  );
  try {
    const comic = page.locator(".story-comic");
    // The Lobby under the comic warms the battle kit in the background
    // (courts, world art): wait until the page has fetched nothing for
    // 2 s, then count only what reading the comic fetches. Fetched means
    // over the network: a blob: or data: picture is art the page already
    // holds. The Lobby paints its fighter's 64 rig layers from blob:
    // pictures in idle moments (fighter-prepaint.ts), and where idle
    // moments don't come each layer waits out two 1.5 s limits, longer
    // than the 2 s of quiet (the issue #1488, 20 Dec 2026).
    const fetched: string[] = [];
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) fetched.push(r.url());
    });
    // A reader has touched the game before a comic opens. A key the comic
    // doesn't act on starts the audio now, as that touch would: the full
    // Chromium asks for the tab's icon again when a page's audio starts,
    // which is the browser's fetch, not the comic's. (At once: it asks at
    // the first sound to be heard, and the first page has one.)
    await page.keyboard.press("Shift");
    await allPagesIn(page);
    for (let quiet = 0, seen = -1; quiet < 4;) {
      quiet = fetched.length === seen ? quiet + 1 : 0;
      seen = fetched.length;
      await page.waitForTimeout(500);
    }
    fetched.length = 0;
    await expect(comic).toHaveAttribute("data-page", "road");
    await expect(page.locator(".sc-back")).toBeDisabled();
    // A tap on the page goes on, as Next does; a tap while a panel still
    // plays finishes its motion first.
    const tapPage = () => page.locator(".sc-pages").click();
    await stepOnce(page, tapPage);
    await expect(comic).toHaveAttribute("data-page", "why");
    await stepOnce(page, tapPage);
    await expect(comic).toHaveAttribute("data-page", "wake");
    await expect(shownPanels(page)).toHaveCount(1);
    // Panel 2 has just begun (it plays 3 s): the first tap finishes it.
    await tapPage();
    await expect(comic).toHaveAttribute("data-page", "wake");
    await tapPage();
    await expect(comic).toHaveAttribute("data-page", "burst");
    // A turn fades, never cuts: the new page is on top, and the page it
    // left hides only once the new one has faded in.
    expect(
      await page.evaluate(() => {
        const at = (id: string) =>
          getComputedStyle(
            document.querySelector(`.story-comic .sc-page[data-page="${id}"]`)!,
          );
        return {
          onTop: at("burst").zIndex,
          leftHides: at("wake").transitionDelay,
        };
      }),
    ).toEqual({ onTop: "1", leftHides: "0.26s" });
    // Back goes to the page before, one page at a time.
    await page.locator(".sc-back").click();
    await expect(comic).toHaveAttribute("data-page", "wake");
    await page.locator(".sc-back").click();
    await expect(comic).toHaveAttribute("data-page", "why");
    await page.locator(".sc-back").click();
    await expect(comic).toHaveAttribute("data-page", "road");
    for (let i = 0; i < 4; i++)
      await stepOnce(page, () => page.keyboard.press("ArrowRight"));
    // The replies wait: a tap on the page doesn't skip them.
    await expect(comic).toHaveAttribute("data-page", "reply");
    await expect(page.locator(".sc-reply")).toHaveCount(2);
    await expect(page.locator(".sc-next")).toBeHidden();
    await tapPage();
    await tapPage();
    await expect(comic).toHaveAttribute("data-page", "reply");
    // No page count: a reply's own page would change its total.
    await expect(page.locator(".sc-pageno")).toHaveCount(0);
    await page.locator('.sc-reply[data-reply="rockOkay"]').click();
    await expect(comic).toHaveAttribute("data-page", "rock");
    // Back to the replies: the picked one shows cream (aria-pressed).
    await page.locator(".sc-back").click();
    await expect(
      page.locator('.sc-reply[data-reply="rockOkay"]'),
    ).toHaveAttribute("aria-pressed", "true");
    // The other reply skips the extra page and ends the comic, which fades
    // off the Lobby under it (never a cut), taking no more taps.
    const closing = await page.evaluate(() => {
      document
        .querySelector<HTMLElement>('.sc-reply[data-reply="bringIt"]')!
        .click();
      const layer = document.querySelector<HTMLElement>(".story-comic");
      const style = layer && getComputedStyle(layer);
      return {
        there: !!layer,
        closing: !!layer?.classList.contains("is-closing"),
        fade: style?.transitionProperty + " " + style?.transitionDuration,
        taps: style?.pointerEvents,
      };
    });
    expect(closing).toEqual({
      there: true,
      closing: true,
      fade: "opacity 0.28s",
      taps: "none",
    });
    await expect(comic).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__comicDone)).toEqual({
      picked: { reply: "bringIt" },
      skipped: false,
    });
    expect(fetched, "fetched while reading").toEqual([]);

    // Skip leaves on a hold; a short press does nothing. Escape leaves at once.
    for (const how of ["hold", "key"] as const) {
      await page.evaluate(() => {
        const w = window as any;
        w.__comicDone = w.__storyComic.open("ch1.opening");
      });
      await expect(comic).toBeVisible({ timeout: 30_000 });
      if (how === "hold") {
        await holdSkip(page, 150);
        await page.waitForTimeout(700);
        await expect(comic).toBeVisible();
        await holdSkip(page, 900);
      } else await page.keyboard.press("Escape");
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

for (const lang of ["en", "vi", "es"] as const)
  for (const size of SIZES)
    test(`the comic in ${lang} at ${label(size)}, page by page`, async ({
      browser,
    }, info) => {
      // More than twice its slowest on CI (102 s at 1440x900, 26 Dec).
      test.setTimeout(240_000);
      const { context, page, errors } = await openComic(
        browser,
        COMIC,
        lang,
        size,
      );
      try {
        const pages = await checkEveryPage(
          page,
          `story-comic-${lang}-${label(size)}`,
          size,
          { reply: "rockOkay" },
        );
        expect(pages).toEqual(PAGES);
        // The pictures, page by page (reopened, each page whole).
        await openOver(page, COMIC);
        for (const id of PAGES) {
          await expect(page.locator(".story-comic")).toHaveAttribute(
            "data-page",
            id,
          );
          await showWholePage(page);
          // The newest panel's motion played out (its live figures at
          // their last pose, as a reader sees the page).
          await page.waitForTimeout(4600);
          await snap(page, info, `story-comic-${lang}-${label(size)}-${id}`);
          const reply = page.locator('.sc-reply[data-reply="rockOkay"]');
          if (await reply.count()) await reply.click();
          else await stepOnce(page, () => page.locator(".sc-next").click());
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("a turn to a page that opens on part of its width fades the page beside it", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(
    browser,
    "ch1.oneNight",
    "en",
    { ...PHONE, phone: true },
  );
  try {
    const comic = page.locator(".story-comic");
    const tapPage = () => page.locator(".sc-pages").click();
    const left = page.locator('.sc-page[data-page="everybody"] .sc-panel');
    // A whole page over a whole page: the one left stays till it is covered.
    for (let turns = 0; turns < 3; turns++) await stepOnce(page, tapPage);
    await expect(comic).toHaveAttribute("data-page", "everybody");
    await expect(comic).not.toHaveClass(/is-part-shown/);
    // The next page's first panel is half of it: beside it the page it left
    // would stand whole, then go in one frame (seen in its clip, 23 Dec).
    await stepOnce(page, tapPage);
    await expect(comic).toHaveAttribute("data-page", "all-day-long");
    await expect(comic).toHaveClass(/is-part-shown/);
    expect(
      await left.evaluate((e) => getComputedStyle(e).transitionProperty),
    ).toBe("opacity, visibility");
    await expect(left).toHaveCSS("opacity", "0");
    // Its second half fills the page, and the page left stays away.
    await stepOnce(page, tapPage);
    await expect(shownPanels(page)).toHaveCount(2);
    await expect(comic).not.toHaveClass(/is-part-shown/);
    await expect(left).toBeHidden();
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
  const { context, page, errors } = await openComic(
    browser,
    COMIC,
    "en",
    phone,
  );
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
    // Panel 1's jolt (the sour note) leaves its framing tuft in place: only
    // the burst's shake throws its near layer past the camera.
    await page.waitForTimeout(2600);
    const road = await nearLayer(page, "road");
    expect(road.opacity).toBe("1");
    expect(road.animations).not.toContain("sc-fly");
    await stepOnce(page, () => page.locator(".sc-pages").click());
    await expect(
      page.locator('.sc-page[data-page="why"] .sc-panel.is-playing .sc-live'),
    ).toHaveCount(1);
    await expect(page.locator(".sc-panel.is-playing")).toHaveCount(1);
    // Auto: the next panel comes by itself once this one has been read.
    // (On the burst, its clods of dirt fly: checked when it comes.)
    await page.locator(".sc-auto").click();
    await expect(page.locator(".sc-auto")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator(".story-comic")).toHaveAttribute(
      "data-page",
      "burst",
      {
        timeout: 15_000,
      },
    );
    expect((await nearLayer(page, "burst")).animations).toContain("sc-fly");
    await page.keyboard.press("Escape");
    await expect(comic).toHaveCount(0);

    // Reduce motion: the rigs still change pose (live, as the stages'), but
    // the camera stands at its last keyframe, nothing slides or shakes,
    // sound appears without its ramp and bubbles only fade.
    await askReducedMotion(page, true);
    await page.evaluate(() => {
      const w = window as any;
      w.__comicDone = w.__storyComic.open("ch1.opening");
    });
    await expect(comic).toBeVisible({ timeout: 30_000 });
    await allPagesIn(page);
    await expect(comic).not.toHaveClass(/is-moving/);
    await expect(page.locator(".sc-live")).toHaveCount(1);
    // Still: panel 1's tuft stays; the burst's clods aren't drawn.
    expect((await nearLayer(page, "road")).opacity).toBe("1");
    expect((await nearLayer(page, "burst")).opacity).toBe("0");
    for (let i = 0; i < PAGES.indexOf("burst"); i++)
      await stepOnce(page, () => page.locator(".sc-pages").click());
    await expect(comic).toHaveAttribute("data-page", "burst");
    await page.waitForTimeout(1500);
    const moving = await page.evaluate(() =>
      document
        .querySelector(".story-comic")!
        .getAnimations({ subtree: true })
        .map((a) => (a as CSSAnimation).animationName)
        .filter((n) =>
          /^sc-(camera|depth|shake|shake-strong|fly|pop|stamp|drift)$/.test(
            n ?? "",
          ),
        ),
    );
    expect(moving, "moving animations with Reduce motion").toEqual([]);
    // Its live figures stand in for their stills: nobody shows twice.
    const playing = page.locator(
      '.sc-page[data-page="burst"] .sc-panel.is-playing',
    );
    await expect(playing).toHaveClass(/is-rigged/);
    // (Wombolder, Terradon asleep behind, you.)
    expect(
      await playing
        .locator(".sc-actor")
        .evaluateAll((all) => all.map((e) => getComputedStyle(e).visibility)),
      "the playing panel's stills with Reduce motion",
    ).toEqual(["hidden", "hidden", "hidden"]);
    // The burst panel's camera stands at its last keyframe (zoom 1.08).
    expect(
      await page
        .locator(
          '.sc-page[data-page="burst"] .sc-panel[data-panel="0"] .sc-shot',
        )
        .evaluate((e) => getComputedStyle(e).transform),
    ).toBe("matrix(1.08, 0, 0, 1.08, 0, 0)");
    // With Reduce motion the comic closes at once, as its pages turn.
    const gone = await page.evaluate(() => {
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
      return document.querySelectorAll(".story-comic").length;
    });
    expect(gone).toBe(0);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the page is black, its words read and its panels keep an edge", async ({
  browser,
}, info) => {
  const { context, page, errors } = await openComic(browser, COMIC, "vi", {
    ...PHONE,
    phone: true,
  });
  try {
    await showWholePage(page);
    const look = await page.locator(".story-comic").evaluate((comic) => {
      const paint = document.createElement("canvas").getContext("2d")!;
      const brightness = (css: string) => {
        paint.clearRect(0, 0, 1, 1);
        paint.fillStyle = css;
        paint.fillRect(0, 0, 1, 1);
        const [r, g, b] = paint.getImageData(0, 0, 1, 1).data;
        return Math.max(r, g, b);
      };
      const ground = getComputedStyle(comic);
      const panel = getComputedStyle(
        comic.querySelector(".sc-page.is-current .sc-panel.is-shown")!,
      );
      return {
        ground: brightness(ground.backgroundColor),
        pattern: ground.backgroundImage,
        edge: brightness(panel.outlineColor),
        edgeStyle: panel.outlineStyle,
        edgeWidth: parseFloat(panel.outlineWidth),
      };
    });
    expect(look.ground, "the page's brightest channel").toBeLessThan(24);
    expect(look.pattern, "no dots on the page").toBe("none");
    // A night panel's ink frame would melt into the page without it.
    expect(look.edgeStyle).toBe("solid");
    expect(look.edgeWidth).toBeGreaterThanOrEqual(1);
    expect(look.edge, "the panel's edge").toBeGreaterThan(120);
    // The chapter, the title, Auto, Skip and Next, from the page's pixels.
    expect(await measure(page, "story comic")).toEqual([]);
    await snap(page, info, "story-comic-black-page");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
