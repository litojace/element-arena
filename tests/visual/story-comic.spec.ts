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
import { measure } from "./word-contrast";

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

/**
 * The Lobby in `lang` at `size`, the comic opened over it. `musicOff`: the
 * Music slider at zero from the start, so the game asks for no song.
 */
async function openComic(
  browser: Browser,
  lang: Locale,
  size: Size,
  { musicOff = false } = {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
    deviceScaleFactor: size.phone ? 2 : 1,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  if (musicOff)
    await page.addInitScript(() => localStorage.setItem("arena-music", "0"));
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

/**
 * One step on: `act` again until the panel shown changes (a first tap on
 * a panel still playing only finishes its motion).
 */
async function stepOnce(page: Page, act: () => Promise<unknown>) {
  // A comic fading out after its close counts as closed.
  const comic = page.locator(".story-comic:not(.is-closing)");
  const where = async () =>
    (await comic.count())
      ? `${await comic.getAttribute("data-page")}/${await comic.getAttribute("data-shown")}`
      : "closed";
  const before = await where();
  for (let i = 0; i < 3; i++) {
    await act();
    if ((await where()) !== before) return;
  }
  throw new Error(`the comic didn't step on from ${before}`);
}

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
    // How far down a painted figure its crown is: the first row with a
    // real run of solid pixels (sparkles drawn around a figure are a few
    // pixels across, as comic-bubbles.ts reads it).
    const crownShare = (canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      const pixels = canvas
        .getContext("2d")!
        .getImageData(0, 0, width, height).data;
      for (let y = 0; y < height; y++) {
        let n = 0;
        for (let x = 0; x < width; x++)
          if (pixels[(y * width + x) * 4 + 3] >= 200) n++;
        if (n >= Math.max(3, width * 0.04)) return y / height;
      }
      return 0;
    };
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
        // Hugs its words (owner, 19 Dec): no wider than about two thirds
        // of its panel, no room left at its lines' end past the name
        // tag's own width, its tail inside it, pointing at its speaker.
        const bubble = b as HTMLElement;
        const panelEl = panel as HTMLElement;
        if (r.width > Math.max(panelEl.clientWidth * 0.7, 202) + 1)
          out.push(`bubble too wide (${Math.round(r.width)}): ${words(text)}`);
        const range = document.createRange();
        range.selectNodeContents(text);
        const lineRects = Array.from(range.getClientRects());
        const line =
          Math.max(...lineRects.map((l) => l.right)) -
          Math.min(...lineRects.map((l) => l.left));
        const room = text.clientWidth - line;
        const atFloor =
          Math.abs(r.width - parseFloat(bubble.style.minWidth)) < 1.5;
        if (room > 4 && !atFloor)
          out.push(
            `bubble ${Math.round(room)} px wider than its words: ${words(text)}`,
          );
        // A later bubble from the same speaker has no tail: a link joins
        // it to the bubble before it.
        if (bubble.classList.contains("is-follow")) {
          const link = [
            ...panel.querySelectorAll<HTMLElement>(".sc-bubble-link"),
          ].find((l) => l.dataset.join?.endsWith(`,${bubble.dataset.index}`));
          const before = panel.querySelector(
            `.sc-bubble[data-index="${Number(bubble.dataset.index) - 1}"]`,
          );
          const touches = (x: DOMRect, y: DOMRect) =>
            x.left <= y.right &&
            y.left <= x.right &&
            x.top <= y.bottom &&
            y.top <= x.bottom;
          if (
            !link ||
            !before ||
            !touches(R(link), r) ||
            !touches(R(link), R(before))
          )
            out.push(`follow-on bubble not linked: ${words(text)}`);
          continue;
        }
        // The tail, from its root on the bottom edge along its real lean,
        // runs into its speaker's head (the top of the figure), and its tip
        // stops short of it.
        const style = getComputedStyle(bubble);
        const tail = parseFloat(style.getPropertyValue("--tail"));
        const length = parseFloat(style.getPropertyValue("--tail-len"));
        const lean =
          (parseFloat(style.getPropertyValue("--tail-slant")) * Math.PI) / 180;
        if (!(tail >= 12 && tail <= r.width - 12))
          out.push(`bubble tail out of its body (${tail}): ${words(text)}`);
        const figure = panel.querySelector<HTMLElement>(
          `.sc-actor[data-who="${bubble.dataset.who}"]`,
        );
        // Every bubble names its speaker; one standing in the panel is
        // aimed at (a speaker off-panel has no figure to reach).
        if (!bubble.dataset.who) {
          out.push(`bubble without a speaker: ${words(text)}`);
          continue;
        }
        if (!figure) continue;
        // The head: from the figure's crown (its cut-out keeps sparkles and
        // soft pixels above it), the top 40% of what is left.
        const f = R(figure);
        const canvas = figure as unknown as HTMLCanvasElement;
        const crown = f.top + f.height * crownShare(canvas);
        const head = {
          left: f.left,
          right: f.right,
          top: crown,
          bottom: crown + (f.bottom - crown) * 0.4,
        };
        const away = (x: number, y: number) =>
          Math.hypot(
            Math.max(head.left - x, 0, x - head.right),
            Math.max(head.top - y, 0, y - head.bottom),
          );
        let nearest = Infinity;
        for (let d = 0; d < 600; d += 2)
          nearest = Math.min(
            nearest,
            away(r.left + tail + d * Math.tan(lean), r.bottom + d),
          );
        if (nearest > 10)
          out.push(
            `bubble tail misses its speaker by ${Math.round(nearest)} px: ${words(text)}`,
          );
        const tip = {
          x: r.left + tail + length * Math.tan(lean),
          y: r.bottom + length,
        };
        if (away(tip.x, tip.y) === 0 && tip.y > head.top + 4)
          out.push(
            `bubble tail stabs into its speaker (tip ${Math.round(tip.y - head.top)} px past the crown, bubble bottom ${Math.round(r.bottom - head.top)}, length ${Math.round(length)}): ${words(text)}`,
          );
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
      // Lettered sound never covers a figure (its final pose's still; a
      // little overlap at the boxes' padded corners is allowed).
      // (A soft snore floats by its sleeper's head on purpose.)
      for (const sfx of panel.querySelectorAll(".sc-sound.is-loud"))
        for (const fig of panel.querySelectorAll<HTMLCanvasElement>(
          ".sc-actor",
        )) {
          const a = R(sfx),
            box = R(fig);
          // From its crown down: not the sparkles around it.
          const top = box.top + box.height * crownShare(fig);
          const f = {
            left: box.left,
            right: box.right,
            top,
            bottom: box.bottom,
          };
          const w = Math.min(a.right, f.right) - Math.max(a.left, f.left);
          const h = Math.min(a.bottom, f.bottom) - Math.max(a.top, f.top);
          if (w > 8 && h > 8)
            out.push(
              `sound over ${fig.dataset.who}: ${words(sfx)} (${Math.round(w)}x${Math.round(h)})`,
            );
        }
      // Lettered sound (KRUMP!) is never under a bubble.
      for (const sfx of panel.querySelectorAll(".sc-sound"))
        for (const b of bubbles) {
          // A snore's Zzz has drifted off and faded by now.
          if (parseFloat(getComputedStyle(sfx).opacity) < 0.05) continue;
          const a = R(sfx),
            d = R(b);
          if (
            a.left < d.right &&
            d.left < a.right &&
            a.top < d.bottom &&
            d.top < a.bottom
          )
            out.push(
              `sound under a bubble: ${words(sfx)} (${Math.round(Math.min(a.right, d.right) - Math.max(a.left, d.left))}x${Math.round(Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top))} of ${Math.round(a.width)}x${Math.round(a.height)})`,
            );
        }
      // "You" under your fighter: its top clear of the feet, and over the
      // live figures' canvas, which would cover a capital's mark (Spanish
      // "TÚ" read "TU", 19 Dec).
      for (const tag of panel.querySelectorAll<HTMLElement>(".sc-you")) {
        const fig = panel.querySelector<HTMLCanvasElement>(
          '.sc-actor[data-who="you"]',
        );
        if (fig) {
          // The painted feet: the last row with solid pixels.
          const { width, height } = fig;
          const px = fig
            .getContext("2d")!
            .getImageData(0, 0, width, height).data;
          let last = height - 1;
          rows: for (; last > 0; last--)
            for (let x = 0; x < width; x++)
              if (px[(last * width + x) * 4 + 3] >= 200) break rows;
          const box = R(fig);
          const feet = box.top + (box.height * (last + 1)) / height;
          if (R(tag).top < feet + 3)
            out.push(
              `"${words(tag)}" touches your fighter's feet (${Math.round(R(tag).top - feet)} px)`,
            );
        }
        const live = panel.querySelector<HTMLElement>(".sc-live");
        if (
          live &&
          !(
            Number(getComputedStyle(tag).zIndex) >
            (Number(getComputedStyle(live).zIndex) || 0)
          )
        )
          out.push(`"${words(tag)}" is under the live figures`);
      }
      for (const c of panel.querySelectorAll(".sc-caption, .sc-you")) {
        if (!within(R(c), box))
          out.push(`words leave their panel: ${words(c)}`);
        // A bubble's name tag sits above its box: it counts as the bubble.
        for (const b of bubbles.flatMap((b) => [
          b,
          b.querySelector(".sc-who")!,
        ])) {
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

/**
 * Your fighter's shadow, on every shown panel where its feet are in frame:
 * there, centred under the feet (owner, 18 Dec: only the shadow under your
 * fighter, no skin ring). The picture's foot is its lowest painted row.
 */
function shadowProblems(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const panels = document.querySelectorAll(
      ".story-comic .sc-page.is-current .sc-panel.is-shown",
    );
    panels.forEach((panel, i) => {
      const frame = panel.getBoundingClientRect();
      const you = panel.querySelector<HTMLElement>('.sc-actor[data-who="you"]');
      if (!you) return;
      const body = you.getBoundingClientRect();
      if (body.bottom > frame.bottom - 2) return; // feet out of frame
      const shade = panel.querySelector<HTMLElement>(
        '.sc-shade[data-who="you"]',
      );
      if (!shade) return out.push(`panel ${i}: no shadow under you`);
      const s = shade.getBoundingClientRect();
      const dx = s.x + s.width / 2 - (body.x + body.width / 2);
      const dy = s.y + s.height / 2 - body.bottom;
      if (Math.abs(dx) > s.width * 0.1)
        out.push(`panel ${i}: shadow ${dx.toFixed(1)} px off your middle`);
      if (Math.abs(dy) > s.height * 0.25)
        out.push(`panel ${i}: shadow ${dy.toFixed(1)} px off your feet`);
    });
    return out;
  });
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
    expect(await shadowProblems(page), `${name} ${id}`).toEqual([]);
    expect(
      await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      `${name} ${id}`,
    ).toEqual([]);
    await expectMarksWhole(page, `${name}-${id}`);
    if (info) await snap(page, info, `${name}-${id}`);
    const reply = page.locator('.story-comic .sc-reply[data-reply="rockOkay"]');
    if (await reply.count()) await reply.click();
    else if (await page.locator(".story-comic .sc-next").isVisible())
      await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
    if (!(await page.locator(".story-comic:not(.is-closing)").count())) break;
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
      expect(pages).toEqual(["road", "wake", "burst", "reply", "rock"]);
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
    "en",
    { ...PHONE, phone: true },
    { musicOff: true },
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
    // which is the browser's fetch, not the comic's.
    await page.keyboard.press("Shift");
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
    await expect(comic).toHaveAttribute("data-page", "road");
    for (let i = 0; i < 3; i++)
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
      test.setTimeout(150_000);
      const { context, page, errors } = await openComic(browser, lang, size);
      try {
        const pages = await checkEveryPage(
          page,
          `story-comic-${lang}-${label(size)}`,
          size,
        );
        expect(pages).toEqual(["road", "wake", "burst", "reply", "rock"]);
        // The pictures, page by page (reopened, each page whole).
        await page.evaluate(() => {
          const w = window as any;
          w.__comicDone = w.__storyComic.open("ch1.opening");
        });
        for (const id of ["road", "wake", "burst", "reply", "rock"]) {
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
    // Panel 1's jolt (the sour note) leaves its framing tuft in place: only
    // the burst's shake throws its near layer past the camera.
    await page.waitForTimeout(2600);
    const road = await nearLayer(page, "road");
    expect(road.opacity).toBe("1");
    expect(road.animations).not.toContain("sc-fly");
    await stepOnce(page, () => page.locator(".sc-pages").click());
    await expect(
      page.locator('.sc-page[data-page="wake"] .sc-panel.is-playing .sc-live'),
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
    await expect(comic).not.toHaveClass(/is-moving/);
    await expect(page.locator(".sc-live")).toHaveCount(1);
    // Still: panel 1's tuft stays; the burst's clods aren't drawn.
    expect((await nearLayer(page, "road")).opacity).toBe("1");
    expect((await nearLayer(page, "burst")).opacity).toBe("0");
    for (let i = 0; i < 2; i++)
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
  const { context, page, errors } = await openComic(browser, "vi", {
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
