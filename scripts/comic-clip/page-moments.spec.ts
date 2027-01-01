/**
 * Every page of a story comic in pictures: just before anyone's face or eyes
 * change, and as the page ends, to compare two versions page by page
 * (scripts/story-faces/page-pairs.ts lays them side by side).
 *
 *   COMICS=ch1 MOMENTS=<file> OUT=<folder> npx playwright test page-moments \
 *     --config scripts/comic-clip/playwright.config.ts --trace off
 *
 * COMICS: ids or their beginnings. MOMENTS holds each page's times: made
 * from this checkout's faces if it isn't there yet, so make it where the new
 * faces are and give the same file to the other checkout. LANGS, SIZE, SCALE;
 * MOTION=reduced and GRAPHICS=low show it as those settings do.
 */
import { expect, test } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPage } from "../../apps/client/src/story/comic/comic-types";
import { openAsAPhone, openStepped, step } from "./stepped";

const WANTED = (process.env.COMICS ?? "").split(",").filter(Boolean);
const LANG = process.env.LANGS ?? "vi";
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "667x375").split("x").map(Number);
/** Pixels a CSS pixel: 1 to compare, more for a picture somebody looks at. */
const SCALE = Number(process.env.SCALE ?? 1);
const REDUCED = process.env.MOTION === "reduced";
const GRAPHICS = process.env.GRAPHICS as "low" | "medium" | "high" | undefined;
const OUT = resolve(process.env.OUT ?? "page-moments");
const FILE = resolve(process.env.MOMENTS ?? join(OUT, "moments.json"));
/** Pictures, not film: longer steps do. */
const STEP = 100;
/** Before a change, clear of the blink it comes behind. */
const BEFORE = 150;
/** A page's end, before it turns. */
const END = 200;
/** Two pictures nearer than this say the same. */
const APART = 500;
const MOST_FRAMES = 6000;

function momentsOf({ panels }: ComicPage): number[] {
  const end = panels.reduce((sum, p) => sum + (p.ms ?? 0), 0) - END;
  let start = 0;
  const changes = panels.flatMap((panel) => {
    const from = start;
    start += panel.ms ?? 0;
    return (panel.actors ?? []).flatMap((a) =>
      [...(a.moods ?? []), ...(a.gazes ?? [])].map(({ at }) => from + at),
    );
  });
  const before = [...new Set(changes)]
    .sort((a, b) => a - b)
    .map((at) => at - BEFORE)
    .filter((at) => at >= APART && at < end - APART)
    .filter((at, i, all) => !i || at - all[i - 1]! >= APART);
  return [...before.slice(0, 2), end];
}

const chosen = COMICS.filter(({ id }) => WANTED.some((w) => id.startsWith(w)));
mkdirSync(OUT, { recursive: true });
if (!existsSync(FILE))
  writeFileSync(
    FILE,
    JSON.stringify(
      Object.fromEntries(
        COMICS.flatMap((c) =>
          c.pages.map((page) => [`${c.id}/${page.id}`, momentsOf(page)]),
        ),
      ),
    ),
  );

for (const comic of chosen) {
  const asks = comic.pages.find((page) => page.replies)?.replies ?? [];
  // A page only one answer leads to is seen when that one is picked.
  const answers = comic.pages.some((page) => page.after)
    ? asks.map((_, i) => i)
    : [0];
  test(comic.id, async ({ browser }) => {
    const times = JSON.parse(readFileSync(FILE, "utf8")) as Record<
      string,
      number[]
    >;
    const taken = new Set<string>();
    for (const answer of answers) {
      const { context, page } = await openAsAPhone(browser, {
        size: { width: WIDTH, height: HEIGHT },
        lang: LANG,
        scale: SCALE,
        reduced: REDUCED,
        graphics: GRAPHICS,
      });
      await openStepped(page, comic.id);
      let on = "";
      let since = 0;
      for (let frame = 0; ; frame++) {
        expect(frame, `${comic.id} never ended`).toBeLessThan(MOST_FRAMES);
        await step(page, frame, STEP);
        const now = await page.evaluate((reply) => {
          const layer = document.querySelector<HTMLElement>(
            ".story-comic:not(.is-closing)",
          );
          if (!layer) return undefined;
          const asked = document.querySelectorAll<HTMLElement>(
            ".sc-replies:not([hidden]) .sc-reply",
          )[reply];
          return { page: layer.dataset.page!, asked: !!asked };
        }, answer);
        if (!now) break;
        if (now.page !== on) {
          on = now.page;
          since = frame;
        }
        const at = (frame - since) * STEP;
        for (const time of times[`${comic.id}/${on}`] ?? []) {
          const name = `${comic.id}-${on}-${time}`;
          if (at < time || taken.has(name)) continue;
          taken.add(name);
          await page.screenshot({
            path: join(OUT, `${name}.jpg`),
            type: "jpeg",
            quality: 88,
            animations: "allow",
          });
        }
        const done = (times[`${comic.id}/${on}`] ?? []).every((time) =>
          taken.has(`${comic.id}-${on}-${time}`),
        );
        if (!done) continue;
        if (now.asked)
          await page
            .locator(".sc-replies:not([hidden]) .sc-reply")
            .nth(answer)
            .evaluate((b: HTMLElement) => b.click());
        else
          await page
            .locator('.story-comic [data-comic="next"]')
            .evaluate((b: HTMLButtonElement) => b.click());
      }
      await context.close();
    }
  });
}
