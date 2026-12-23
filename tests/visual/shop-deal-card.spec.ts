import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openHub, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { exposeAccount } from "./shop-server";

// The Shop's deal of the day: its name was held to one row and its words to
// two, so at a tablet's width most names ended in "…" ("CLOCK-TO…"). Every
// item that can be the deal reads whole, in every language.
const SIZES = [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
];
/** The most rows a name or its words may take before the card is a wall. */
const NAME_ROWS = 2,
  NOTE_ROWS = 5;

/** Put every item the deal can be on the card in turn, and read it. */
const readEveryDeal = (page: Page) =>
  page.evaluate(async (root) => {
    const [view, shop] = await Promise.all([
        import(`/@fs${root}/apps/client/src/screens/fitting-room-view.ts`),
        import(`/@fs${root}/packages/shared/src/shop.ts`),
      ]),
      card = document.querySelector<HTMLElement>(".fit-deal")!,
      name = card.querySelector<HTMLElement>(".fit-deal-name")!,
      note = card.querySelector<HTMLElement>(".fit-deal-text .ui-note")!;
    const read = (el: HTMLElement) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rows = [...range.getClientRects()],
        box = card.getBoundingClientRect(),
        style = getComputedStyle(el),
        clips = style.overflow !== "visible";
      return {
        rows: new Set(rows.map((r) => Math.round(r.top))).size,
        cut:
          (clips &&
            (el.scrollWidth > el.clientWidth + 1 ||
              el.scrollHeight >
                el.clientHeight + parseFloat(style.fontSize) / 2)) ||
          rows.some(
            (r) =>
              r.right > box.right || r.bottom > box.bottom || r.left < box.left,
          ),
      };
    };
    // How near a name's rows come to each other (px): from the lowest mark
    // of any word to the highest of any other.
    const pen = document.createElement("canvas").getContext("2d")!;
    const rowGap = () => {
      const style = getComputedStyle(name),
        words = name.textContent!.toUpperCase().split(" ");
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const ink = words.map((word) => pen.measureText(word)),
        reach = (side: (m: TextMetrics) => number) =>
          Math.max(...ink.map(side));
      return (
        parseFloat(style.lineHeight) -
        reach((m) => m.actualBoundingBoxDescent) -
        reach((m) => m.actualBoundingBoxAscent)
      );
    };
    const seen = [...shop.LOOK_ITEMS, ...shop.CHAMPION_SKINS].flatMap(
      ({ id }: { id: string }) => {
        const item = view.fitItem(id);
        if (!item || shop.shopPrice(id, [], null) === null) return [];
        name.textContent = item.name;
        note.textContent = view.dealNote(item);
        const title = read(name);
        return [
          {
            id,
            name: title,
            gap: title.rows > 1 ? rowGap() : Infinity,
            note: read(note),
            height: Math.round(card.getBoundingClientRect().height),
          },
        ];
      },
    );
    // Leave the item with the longest name on the card, for the picture.
    const longest = seen.reduce((a, b) => (b.height > a.height ? b : a)),
      item = view.fitItem(longest.id);
    name.textContent = item.name;
    note.textContent = view.dealNote(item);
    return { seen, longest };
  }, process.cwd());

for (const lang of Object.keys(MESSAGES) as Locale[])
  test(`every deal of the day reads whole (${lang})`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    for (const { width, height } of SIZES) {
      const phone = height < 500,
        context = await browser.newContext({
          viewport: { width, height },
          isMobile: phone,
          hasTouch: phone,
        });
      const page = await context.newPage();
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await exposeAccount(page);
      await openHub(page);
      await page.evaluate(() => void (window as any).__account.showShop());
      await expect(page.locator(".fit-deal")).toBeVisible();
      await settle(page);
      const { seen, longest } = await readEveryDeal(page),
        size = `${lang}-${width}x${height}`;
      expect(seen.length).toBeGreaterThan(50);
      expect
        .soft(
          seen
            .filter(
              (s) =>
                s.name.cut ||
                s.note.cut ||
                s.gap < 1 ||
                s.name.rows > NAME_ROWS ||
                s.note.rows > NOTE_ROWS,
            )
            .map((s) => JSON.stringify(s)),
          size,
        )
        .toEqual([]);
      if (process.env.DEAL_MEASURE)
        console.log(
          size,
          `${seen.length} items, name rows ≤ ${Math.max(...seen.map((s) => s.name.rows))}, note rows ≤ ${Math.max(...seen.map((s) => s.note.rows))}, rows ${Math.min(...seen.map((s) => s.gap)).toFixed(1)} px apart, tallest ${longest.id} ${longest.height} px`,
        );
      await expectMarksWhole(page, `the tallest deal card, ${size}`);
      await snap(page, info, `shop-deal-${size}`);
      await context.close();
    }
  });
