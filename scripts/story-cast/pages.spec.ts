/**
 * Every page of a story's comics at rest, in reading order, as a picture and
 * a note of where its figures and their shadows are and what the comics'
 * checks say of it. Run it on today's champions and on the 2.0 ones (each on
 * its own port), then lay the two next to each other with sheets.py:
 *
 *   COMICS=ch5 OUT=/tmp/pages npx playwright test \
 *     --config scripts/story-cast/playwright.config.ts --trace off --workers=2
 *   VISUAL_CAST=polished VISUAL_PORT=4189 … the same
 *
 * COMICS: a chapter (`ch5`) or comics by id, by comma. Options: PAGES=<page
 * ids>, SIZES=667x375,852x393 (the second has the island's insets),
 * LANGS=en. Each page is taken with Reduce motion, at the end of its last
 * panel: everyone where the page leaves them, looking the way it leaves them.
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Locale } from "../../apps/client/src/i18n/all";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { motionEnds } from "../../apps/client/src/story/comic/comic-timing";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  openComic,
  openOver,
  pageProblems,
  showWholePage,
  stepOnce,
  type Size,
} from "../../tests/visual/comic-reading";
import { ISLAND } from "../../tests/visual/ui-measure";
import { figuresOnPage } from "./figures";

const list = (name: string, none = "") =>
  (process.env[name] ?? none).split(",").filter(Boolean);
const ASKED = list("COMICS", "ch5");
const ONLY = list("PAGES");
const LANGS = list("LANGS", "en") as Locale[];
const CAST = process.env.VISUAL_CAST || "today";
const OUT = resolve(process.env.OUT ?? "story-cast-pages");

/** Sent to the page, before the game: its clocks run six times as fast. */
function hurryOn() {
  const times = 6;
  const now = performance.now.bind(performance);
  const frame = window.requestAnimationFrame.bind(window);
  performance.now = () => now() * times;
  window.requestAnimationFrame = (then) => frame((at) => then(at * times));
}

/** Wait till the page's own clock is `ms` on, and a few frames more. */
async function playOut(page: Page, ms: number) {
  const until = (await page.evaluate(() => performance.now())) + ms + 600;
  await page.waitForFunction((until) => performance.now() > until, until);
}

const SIZES: Readonly<Record<string, Size>> = {
  "667x375": { width: 667, height: 375, phone: true },
  "852x393": { width: 852, height: 393, phone: true, inset: ISLAND },
};
const wanted = COMICS.filter(({ id }) =>
  ASKED.some((ask) => id === ask || id.split(".")[0] === ask),
);
if (!wanted.length) throw new Error(`no comic is called ${ASKED.join(", ")}`);

// The reading order, for sheets.py (test files run in none).
mkdirSync(OUT, { recursive: true });
for (const chapter of new Set(wanted.map(({ id }) => id.split(".")[0])))
  writeFileSync(
    join(OUT, `order-${chapter}.txt`),
    COMICS.filter(({ id }) => id.startsWith(`${chapter}.`))
      .map(({ id }) => id)
      .join("\n"),
  );

/** The replies to read it once for: each that has pages of its own. */
const readings = (comic: Comic): (string | undefined)[] => {
  const after = new Set(comic.pages.flatMap((p) => p.after ?? []));
  return after.size ? [...after] : [undefined];
};

/** On to the next page, by `reply` where the page asks for it. */
async function turnPage(page: Page, reply?: string) {
  const replies = page.locator(".story-comic .sc-reply");
  const named = page.locator(`.story-comic .sc-reply[data-reply="${reply}"]`);
  if (await replies.count())
    await ((await named.count()) ? named : replies.first()).click();
  else
    await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
}

for (const lang of LANGS)
  for (const name of list("SIZES", Object.keys(SIZES).join(",")))
    for (const comic of wanted)
      test(`${comic.id} ${name} ${lang} on ${CAST}`, async ({ browser }) => {
        const size = SIZES[name];
        const folder = join(OUT, CAST, `${name}-${lang}`);
        mkdirSync(folder, { recursive: true });
        const { context, page } = await openComic(
          browser,
          comic.id,
          lang,
          size,
          { still: true, before: hurryOn },
        );
        const taken = new Set<string>(),
          bare: string[] = [];
        for (const [i, reply] of readings(comic).entries()) {
          if (i) await openOver(page, comic.id);
          while (await page.locator(".story-comic:not(.is-closing)").count()) {
            const id = (await page
              .locator(".story-comic")
              .getAttribute("data-page"))!;
            await showWholePage(page);
            if (!taken.has(id) && (!ONLY.length || ONLY.includes(id))) {
              const at = comic.pages.findIndex((p) => p.id === id);
              await playOut(page, motionEnds(comic.pages[at].panels.at(-1)!));
              const file = join(
                folder,
                `${comic.id}-${String(at + 1).padStart(2, "0")}-${id}`,
              );
              const problems = await pageProblems(page, size);
              await page.screenshot({ path: `${file}.png` });
              const panels = await figuresOnPage(page);
              const cast = comic.pages[at].panels.some((p) => p.actors?.length);
              if (cast && !panels.some((p) => p.figures.length)) bare.push(id);
              writeFileSync(
                `${file}.json`,
                JSON.stringify({ comic: comic.id, page: id, problems, panels }),
              );
            }
            taken.add(id);
            await turnPage(page, reply);
          }
        }
        await context.close();
        // (A comic whose cast didn't paint still opens, on bare scenery.)
        expect(bare, `${comic.id}'s pages with nobody on them`).toEqual([]);
      });
