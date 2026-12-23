import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { SITE, openSite, siteErrors } from "./site-open";

// The website's translated words stay in their boxes on a phone in
// landscape: a move's name inside its panel (スパークダート ran past the
// edge), and the hero's news strip clear of the gallery's buttons (a
// Japanese title on three lines pushed it into them, 23 Dec 2026).
const LANGS = ["vi", "es", "zh-Hans", "ja", "ko"] as const;

interface Move {
  name: string;
}
interface Champion {
  basic: Move;
  skills: Move[];
  ultimate: Move;
}
const moveNames = (lang: string) =>
  (
    JSON.parse(
      readFileSync(path.join(SITE, lang, "data/champions.json"), "utf8"),
    ) as Champion[]
  ).flatMap((c) => [c.basic, ...c.skills, c.ultimate].map((m) => m.name));

test.afterEach(() => expect(siteErrors()).toEqual([]));

for (const [width, height] of [
  [667, 375],
  [844, 390],
])
  for (const lang of LANGS)
    test(`website words stay in their boxes in ${lang}, ${width}x${height}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await openSite(page, `${lang}/`);
      await page.evaluate(() => document.fonts.ready);

      const meets = await page.evaluate(() => {
        const nav = document
          .querySelector(".hero-nav")!
          .getBoundingClientRect();
        const news = [
          ...document.querySelectorAll<HTMLElement>(".hero .new-list a"),
        ];
        if (!news.length || !nav.width)
          throw new Error("no news strip or gallery buttons in the hero");
        return news
          .filter((a) => {
            const r = a.getBoundingClientRect();
            return r.bottom > nav.top && r.right > nav.left;
          })
          .map((a) => a.textContent!.trim());
      });
      expect
        .soft(meets, `${lang}: news running into the gallery's buttons`)
        .toEqual([]);

      // Every champion's every move, set in the panel's own heading.
      const past = await page
        .locator(".move-name")
        .first()
        .evaluate((el, names) => {
          const was = el.textContent;
          // The panel's edge: the heading's own box grows with its words.
          const panel = el.closest(".move")!;
          const edge =
            panel.getBoundingClientRect().right -
            parseFloat(getComputedStyle(panel).paddingRight) +
            0.5;
          const wide = names.filter((name) => {
            el.textContent = name;
            const words = document.createRange();
            words.selectNodeContents(el);
            return words.getBoundingClientRect().right > edge;
          });
          el.textContent = was;
          return wide;
        }, moveNames(lang));
      expect(past, `${lang}: names wider than the move's panel`).toEqual([]);
    });
