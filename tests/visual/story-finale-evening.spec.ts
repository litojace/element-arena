import { expect, test } from "@playwright/test";
import { FINALE_EVENING } from "../../apps/client/src/story/comic/chapters/finale-evening";
import { motionEnds } from "../../apps/client/src/story/comic/comic-timing";
import { label, openComic, showWholePage, type Size } from "./comic-reading";

// The whole village round the fountain is wider than any screen, so the
// picture's sides always end among them. Where the camera rests, nobody may
// be cut in half by them (LEAD, 25 Dec: "a champion's half face isn't" fine);
// a big Keeper leaning in from the side is.
const BIG = ["prismell", "cragmuff", "snoozaku", "tidelotl"];
/** How much of a figure's width has to be in for its face to be whole
 *  (a tail or an ear may be out), and how little of it nobody sees. */
const WHOLE = 0.75;
const UNSEEN = 0.05;

const SIZES: Size[] = [
  { width: 667, height: 375, phone: true },
  { width: 852, height: 393, phone: true },
  { width: 1440, height: 900, phone: false },
];

for (const id of ["eight-jets", "how-big"])
  for (const size of SIZES)
    test(`the finale's evening, ${id} at ${label(size)}: nobody is cut in half`, async ({
      browser,
    }) => {
      const pages = FINALE_EVENING.pages.filter((p) => p.id === id);
      expect(pages, `the page "${id}"`).toHaveLength(1);
      const { context, page } = await openComic(
        browser,
        { ...FINALE_EVENING, pages },
        "vi",
        size,
      );
      await showWholePage(page);
      // The camera at rest, not on its way.
      await page.waitForTimeout(motionEnds(pages[0]!.panels.at(-1)!) + 300);
      const cut = await page.evaluate(
        ({ big, whole, unseen }) => {
          const panel = document
            .querySelector(".sc-page.is-current .sc-panel")!
            .getBoundingClientRect();
          return [
            ...document.querySelectorAll<HTMLElement>(
              ".sc-page.is-current .sc-actor",
            ),
          ].flatMap((actor) => {
            const who = actor.dataset.who!;
            const box = actor.getBoundingClientRect();
            const shown =
              (Math.min(box.right, panel.right) -
                Math.max(box.left, panel.left)) /
              box.width;
            return big.includes(who) || shown >= whole || shown <= unseen
              ? []
              : [`${who}: ${Math.round(shown * 100)}% in`];
          });
        },
        { big: BIG, whole: WHOLE, unseen: UNSEEN },
      );
      expect(cut, "cut by the picture's sides").toEqual([]);
      await context.close();
    });
