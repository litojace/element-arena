import { expect, test, type Page } from "@playwright/test";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPage } from "../../apps/client/src/story/comic/comic-types";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { allPagesIn, openComic, stepOnce, type Size } from "./comic-reading";
import { settle, snap } from "./helpers";
import { expectClearance } from "./clearance";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND } from "./ui-measure";

// A comic opens on its first page and paints the others behind it
// (docs/story-comics.md, "Quick to open"): the finale's reveal took 3.4 s to
// open in the cloud container, 18 on a machine four times slower, all of it
// before anything showed (31 Dec 2026).

const PHONE = { width: 667, height: 375, phone: true };

/** The scenery a page shows. */
const picturesOf = (page: ComicPage) =>
  page.panels.flatMap(({ backdrop }) =>
    Object.values(BACKDROPS[backdrop].layers).flatMap((pieces) =>
      (pieces ?? []).map((p) => p.picture),
    ),
  );

/** A comic one of whose pages, after the first, has scenery of its own: with
 *  that held back, the page can't be ready. */
const heldAt = (wanted: (page: ComicPage) => boolean) => {
  for (const comic of COMICS)
    for (const [i, page] of comic.pages.entries()) {
      if (!i || !wanted(comic.pages[i - 1])) continue;
      const before = new Set(comic.pages.slice(0, i).flatMap(picturesOf));
      const own = picturesOf(page).filter((name) => !before.has(name));
      if (own.length) return { id: comic.id, at: i, held: new Set(own) };
    }
  throw new Error("no comic has a later page with scenery of its own");
};
const PLAIN = heldAt((page) => !page.replies);
const ASKED = heldAt((page) => !!page.replies);

/** Open `comic` over the Lobby with that page's scenery held back, until the
 *  call it returns, and read on to the page before it. */
async function openHeld(
  browser: Parameters<typeof openComic>[0],
  { id, at, held }: typeof PLAIN,
  lang: Parameters<typeof openComic>[2],
  size: Size,
) {
  let go!: () => void;
  const gate = new Promise<void>((resolve) => (go = resolve));
  const opened = await openComic(browser, id, lang, size, {
    whole: false,
    inLobby: (page) =>
      page.route(
        ({ pathname, search }) =>
          !search &&
          held.has(/\/painted\/([^/]+)\.webp$/.exec(pathname)?.[1] ?? ""),
        async (route) => {
          await gate;
          await route.continue().catch(() => undefined);
        },
      ),
  });
  const { page } = opened;
  const { pages } = COMICS.find((c) => c.id === id)!;
  const steps = pages.slice(0, at).reduce((n, p) => n + p.panels.length, 0) - 1;
  for (let i = 0; i < steps; i++)
    await stepOnce(page, async () => {
      // (A page may still be on its way: a tap meanwhile does nothing.)
      await expect(waiting(page)).toHaveCount(0);
      await onward(page);
    });
  await expect(comic(page)).toHaveAttribute("data-page", pages[at - 1].id);
  return { ...opened, go, before: pages[at - 1].id, next: pages[at].id };
}

const comic = (page: Page) => page.locator(".story-comic");
const waiting = (page: Page) => page.locator(".sc-wait.is-shown");
/** Answer, if the page asks; else tap on. */
const onward = async (page: Page) => {
  const reply = page.locator(".sc-replies:not([hidden]) .sc-reply");
  if (await reply.count()) await reply.first().click({ force: true });
  else await page.locator(".sc-pages").click();
};

test("a page still being made is waited for, with words that say so, and Back and Skip work meanwhile", async ({
  browser,
}) => {
  const { context, page, errors, go, before, next } = await openHeld(
    browser,
    PLAIN,
    "en",
    PHONE,
  );
  await expect(comic(page)).not.toHaveAttribute("data-whole");
  await page.locator(".sc-pages").click();
  if (!(await waiting(page).count())) await page.locator(".sc-pages").click();
  await expect(waiting(page)).toBeVisible();
  // More taps are no more steps, and nothing of the page shows before it is
  // whole.
  for (let i = 0; i < 3; i++) await page.locator(".sc-pages").click();
  await expect(comic(page)).toHaveAttribute("data-page", before);
  await expect(page.locator(`.sc-page[data-page="${next}"] *`)).toHaveCount(0);

  // Back calls the step off: the page comes, and nobody is taken to it.
  await page.keyboard.press("ArrowLeft");
  await expect(waiting(page)).toHaveCount(0);
  await expect(page.locator(".sc-go")).toHaveCSS("opacity", "1");
  const where = await comic(page).getAttribute("data-page");
  const shown = await comic(page).getAttribute("data-shown");
  go();
  await allPagesIn(page);
  await expect(comic(page)).toHaveAttribute("data-page", where!);
  await expect(comic(page)).toHaveAttribute("data-shown", shown!);
  expect(errors).toEqual([]);
  await context.close();
});

test("the cast that has played out breathes on in fewer frames while a page is waited for", async ({
  browser,
}) => {
  const { context, page, errors, go } = await openHeld(
    browser,
    PLAIN,
    "en",
    PHONE,
  );
  await page.locator(".sc-pages").click();
  if (!(await waiting(page).count())) await page.locator(".sc-pages").click();
  await expect(waiting(page)).toBeVisible();
  // (live-frames.ts: about ten a second, or fewer on a slow machine.)
  const drawn = await page.evaluate(async (seconds) => {
    const proto = CanvasRenderingContext2D.prototype;
    const { clearRect } = proto;
    const frames = new Set<number>();
    proto.clearRect = function (...box) {
      if (this.canvas.classList.contains("sc-live"))
        frames.add(Number(document.timeline.currentTime));
      return clearRect.apply(this, box);
    };
    await new Promise((done) => setTimeout(done, seconds * 1000));
    proto.clearRect = clearRect;
    return frames.size;
  }, 3);
  expect(drawn, "frames in 3 s").toBeGreaterThan(3);
  expect(drawn, "frames in 3 s").toBeLessThan(36);
  go();
  expect(errors).toEqual([]);
  await context.close();
});

test("the step that waited is taken by itself, once, when the page is there", async ({
  browser,
}) => {
  const { context, page, errors, go, next } = await openHeld(
    browser,
    PLAIN,
    "en",
    PHONE,
  );
  await page.keyboard.press("ArrowRight");
  if (!(await waiting(page).count())) await page.keyboard.press("ArrowRight");
  await expect(waiting(page)).toBeVisible();
  go();
  await expect(comic(page)).toHaveAttribute("data-page", next);
  await expect(comic(page)).toHaveAttribute("data-shown", "1");
  await expect(waiting(page)).toHaveCount(0);
  await expect(page.locator(".sc-page.is-current .sc-live")).toHaveCount(1);
  expect(errors).toEqual([]);
  await context.close();
});

// Turned as fast as it goes: each page is looked at in the very moment it
// comes up, and again when all are there.
test("no page shows with a figure missing, however fast it is read", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(
    browser,
    "c8.reveal",
    "en",
    PHONE,
    {
      whole: false,
      before: () => {
        const seen: Record<string, string> = {};
        const made = (node: Element) =>
          Array.from(node.querySelectorAll(".sc-panel"), (panel) =>
            // (The live game's own is on whichever panel plays.)
            Array.from(panel.querySelectorAll<HTMLCanvasElement>("canvas"))
              .filter((c) => !c.closest(".sc-live"))
              .map((c) => `${c.width}x${c.height}`)
              .join(" "),
          ).join(" | ") +
          ` bubbles ${node.querySelectorAll(".sc-bubble").length}`;
        Object.assign(window, { __seen: seen, __made: made });
        new MutationObserver(() => {
          const id =
            document.querySelector<HTMLElement>(".story-comic")?.dataset.page;
          const node = document.querySelector(`.sc-page[data-page="${id}"]`);
          if (id && node && !(id in seen)) seen[id] = made(node);
        }).observe(document, {
          subtree: true,
          childList: true,
          attributeFilter: ["data-page"],
        });
      },
    },
  );
  expect(await comic(page).getAttribute("data-whole")).toBeNull();
  const { pages } = COMICS.find((c) => c.id === "c8.reveal")!;
  await expect(async () => {
    await onward(page);
    expect(await comic(page).getAttribute("data-page")).toBe(pages.at(-1)!.id);
  }).toPass({ timeout: 80_000, intervals: [50] });
  const { seen, now } = await page.evaluate(() => {
    const w = window as unknown as {
      __seen: Record<string, string>;
      __made(node: Element): string;
    };
    const all = document.querySelectorAll<HTMLElement>(".sc-page");
    return {
      seen: w.__seen,
      now: Object.fromEntries(
        Array.from(all, (node) => [node.dataset.page, w.__made(node)]),
      ),
    };
  });
  expect(Object.keys(seen)).toEqual(pages.map((p) => p.id));
  expect(seen).toEqual(now);
  expect(errors).toEqual([]);
  await context.close();
});

// The painting reads each figure's pixels back; nothing else does so then.
test("leaving stops the painting", async ({ browser }) => {
  const { context, page, errors } = await openComic(
    browser,
    "c8.reveal",
    "en",
    PHONE,
    {
      whole: false,
      before: () => {
        let read = 0;
        const own = CanvasRenderingContext2D.prototype.getImageData;
        CanvasRenderingContext2D.prototype.getImageData = function (...a) {
          read++;
          return own.apply(this, a);
        };
        Object.assign(window, { __read: () => read });
      },
    },
  );
  const read = () =>
    page.evaluate(() => (window as unknown as { __read(): number }).__read());
  expect(await comic(page).getAttribute("data-whole")).toBeNull();
  await page.keyboard.press("Escape");
  await expect(comic(page)).toHaveCount(0);
  const left = await read();
  await page.waitForTimeout(2000);
  expect(await read()).toBe(left);
  expect(errors).toEqual([]);
  await context.close();
});

const SIZES = [
  ...LOCALES.map(({ id }) => ({ lang: id, size: PHONE, name: "667x375" })),
  {
    lang: "vi" as const,
    size: { width: 852, height: 393, phone: true, inset: ISLAND },
    name: "852x393-island",
  },
  {
    lang: "es" as const,
    size: { width: 1440, height: 900, phone: false },
    name: "1440x900",
  },
];
for (const { lang, size, name } of SIZES)
  test(`the words that a page is coming read whole, in ${lang} at ${name}`, async ({
    browser,
  }, info) => {
    // Where replies were: the widest thing the words stand in for.
    const { context, page, errors } = await openHeld(
      browser,
      ASKED,
      lang,
      size,
    );
    await snap(page, info, `story-comic-page-asked-${lang}-${name}`);
    await onward(page);
    await expect(waiting(page)).toBeVisible();
    await settle(page);
    await expect(page.locator(".sc-go")).toHaveCSS("opacity", "0");
    await snap(page, info, `story-comic-page-wait-${lang}-${name}`);
    const problems = await page.evaluate(() => {
      const box = (q: string) =>
        document.querySelector(q)!.getBoundingClientRect();
      const words = box(".sc-wait"),
        back = box(".sc-back"),
        pages = box(".sc-pages");
      const found: string[] = [];
      if (words.left < back.right + 12) found.push("over Back");
      if (words.top < pages.bottom) found.push("over the panels");
      if (words.right > innerWidth || words.bottom > innerHeight)
        found.push("off the screen");
      if (Math.abs(words.top + words.bottom - back.top - back.bottom) > 2)
        found.push("not level with Back");
      return found;
    });
    expect(problems).toEqual([]);
    await expectMarksWhole(page, `story-comic-page-wait-${lang}`);
    await expectClearance(page, `story-comic-page-wait-${lang}`);
    expect(errors).toEqual([]);
    await context.close();
  });
