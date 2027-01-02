import { expect, test, type Page } from "@playwright/test";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPage } from "../../apps/client/src/story/comic/comic-types";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import {
  TIME_TO_BE_WHOLE,
  allPagesIn,
  openComic,
  stepOnce,
  type Size,
} from "./comic-reading";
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
      // (`onward` gives the first reply: a page another one leads to is never
      // read.)
      if (page.after && page.after !== comic.pages[i - 1].replies?.[0].id)
        continue;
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
  // The pages before it are there first: a tap onto one still on its way does
  // nothing, and the words that say so come only after a moment.
  await expect(page.locator(".sc-page:not(:empty)")).toHaveCount(at, {
    timeout: TIME_TO_BE_WHOLE,
  });
  for (let i = 0; i < steps; i++) await stepOnce(page, () => onward(page));
  await expect(comic(page)).toHaveAttribute("data-page", pages[at - 1].id);
  return { ...opened, go, before: pages[at - 1].id, next: pages[at].id };
}

const comic = (page: Page) => page.locator(".story-comic");
const waiting = (page: Page) => page.locator(".sc-wait.is-shown");
/** Answer, once the page asks; till then press Next (which takes no press
 *  while the next page is waited for: force it, so the script doesn't wait
 *  as well). */
const onward = async (page: Page) => {
  const reply = page.locator(".sc-go.is-answering .sc-reply");
  if (await reply.count()) await reply.first().click();
  else await page.locator(".sc-next").click({ force: true });
};
/** On, to where the next page is waited for. */
const intoTheWait = (page: Page) =>
  expect(async () => {
    if (!(await waiting(page).count())) await onward(page);
    expect(await waiting(page).count()).toBe(1);
  }).toPass({ timeout: 20_000, intervals: [DOUBLE_TAP_MS] });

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
  await intoTheWait(page);
  // More presses are no more steps, and nothing of the page shows before it
  // is whole.
  for (let i = 0; i < 3; i++) {
    await page.waitForTimeout(DOUBLE_TAP_MS);
    await page.keyboard.press("ArrowRight");
  }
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

test("the cast that has played out comes to rest on its stills while a page is waited for", async ({
  browser,
}) => {
  const { context, page, errors, go, next } = await openHeld(
    browser,
    PLAIN,
    "en",
    PHONE,
  );
  const panel = page.locator(".sc-panel.is-playing");
  const live = page.locator(".sc-page.is-current .sc-live");
  await intoTheWait(page);
  // (Its rigs go once they have faded off its stills, which stay.)
  await expect(panel).toHaveClass(/is-resting/);
  await expect(live).toHaveCount(0);
  const stills = panel.locator(".sc-shot > .sc-actor");
  expect(await stills.count()).toBeGreaterThan(0);
  for (const still of await stills.all())
    await expect(still).toHaveCSS("visibility", "visible");
  // The page they waited for plays, its cast alive.
  go();
  await expect(comic(page)).toHaveAttribute("data-page", next);
  await expect(live).toHaveCount(1);
  await expect(panel).not.toHaveClass(/is-resting/);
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
  await intoTheWait(page);
  go();
  await expect(comic(page)).toHaveAttribute("data-page", next);
  await expect(comic(page)).toHaveAttribute("data-shown", "1");
  await expect(waiting(page)).toHaveCount(0);
  await expect(page.locator(".sc-page.is-current .sc-live")).toHaveCount(1);
  expect(errors).toEqual([]);
  await context.close();
});

// Turned as fast as it goes: each page is looked at in the very moment it
// comes up, and again, all there, on the way back.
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
  type Looked = {
    __seen: Record<string, string>;
    __made(node: Element): string;
  };
  const seen = await page.evaluate(() => (window as unknown as Looked).__seen);
  await allPagesIn(page);
  // (Read back: a page further off lets its copies' pixels go.)
  const now: Record<string, string> = {};
  for (const { id } of pages.toReversed()) {
    await expect(async () => {
      if ((await comic(page).getAttribute("data-page")) !== id)
        await page.keyboard.press("ArrowLeft");
      expect(await comic(page).getAttribute("data-page")).toBe(id);
    }).toPass({ timeout: 20_000, intervals: [100] });
    now[id] = await page
      .locator(".sc-page.is-current")
      .evaluate((node) => (window as unknown as Looked).__made(node));
  }
  expect(Object.keys(seen)).toEqual(pages.map((p) => p.id));
  expect(seen).toEqual(now);
  expect(errors).toEqual([]);
  await context.close();
});

// The painting reads each figure's pixels back; nothing else does so then.
/** The painted things a page shows. */
const thingsOf = (page: ComicPage) =>
  page.panels.flatMap(({ props = [] }) =>
    props.flatMap((prop) => ("picture" in prop ? [prop.picture] : [])),
  );
/** A page after the first, with others after it, whose painted things are
 *  its own. */
const THINGS = (() => {
  for (const comic of COMICS)
    for (const [i, page] of comic.pages.entries()) {
      if (!i || i > comic.pages.length - 2) continue;
      const before = new Set(comic.pages.slice(0, i).flatMap(thingsOf));
      const own = thingsOf(page);
      if (own.length && own.every((name) => !before.has(name)))
        return { at: i, own, id: comic.id, pages: comic.pages };
    }
  throw new Error("no comic has a middle page with painted things of its own");
})();

test("a panel that can't have its pictures has its words, and the pages after it come", async ({
  browser,
}, info) => {
  const logged: string[] = [];
  const { context, page, errors } = await openComic(
    browser,
    THINGS.id,
    "en",
    PHONE,
    {
      whole: false,
      // A phone short of memory: these pictures can't be drawn on a canvas.
      inLobby: (page) => {
        page.on(
          "console",
          (line) => line.type() === "error" && logged.push(line.text()),
        );
        return page.evaluate((names) => {
          const { prototype } = CanvasRenderingContext2D;
          const draw = prototype.drawImage;
          prototype.drawImage = function (...args: any[]) {
            const { src = "" } = args[0] as HTMLImageElement;
            if (names.some((name) => src.includes(`/${name}.webp`)))
              throw new Error(`no canvas for ${src}`);
            return (draw as any).apply(this, args);
          } as typeof draw;
        }, THINGS.own);
      },
    },
  );
  await allPagesIn(page);
  const { id, panels } = THINGS.pages[THINGS.at];
  const hurt = page.locator(`.sc-page[data-page="${id}"]`);
  await expect(hurt.locator(".sc-panel")).toHaveCount(panels.length);
  const alone = hurt.locator(".sc-panel:not(:has(.sc-shot canvas))");
  expect(await alone.count()).toBeGreaterThan(0);
  // It is read as any other.
  const steps = THINGS.pages
    .slice(0, THINGS.at)
    .reduce((n, p) => n + p.panels.length, 0);
  for (let i = 0; i < steps; i++) await stepOnce(page, () => onward(page));
  await expect(comic(page)).toHaveAttribute("data-page", id);
  await settle(page);
  await snap(page, info, "a-panel-left-its-words");
  // The pages after it are whole.
  for (const { id, panels } of THINGS.pages.slice(THINGS.at + 1))
    if (panels.some((panel) => panel.actors.length))
      expect(
        await page
          .locator(`.sc-page[data-page="${id}"] .sc-shot canvas`)
          .count(),
      ).toBeGreaterThan(0);
  // The log says which page it was, and nothing else went wrong.
  expect(logged.filter((line) => line.includes("no canvas"))).toEqual([
    expect.stringContaining(`comic ${THINGS.id}, page ${id}: no canvas`),
  ]);
  expect(errors).toEqual([]);
  await context.close();
});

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
    await intoTheWait(page);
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
