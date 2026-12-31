import type { Page } from "@playwright/test";

// What the NEW marks' specs share (docs/new-marks.md).

/** The mark on a control: showing, not one that has faded out. */
export const mark = (page: Page, on: string) =>
  page.locator(`${on} :is(.way-new, .item-new):not(.is-gone)`);

/** The looks sent to the server (shop-server.ts), in order. */
export const seen = (page: Page) =>
  page.evaluate(() =>
    (
      window as unknown as { __shop: { calls: [string, string[]][] } }
    ).__shop.calls
      .filter(([kind]) => kind === "seen")
      .flatMap(([, items]) => items)
      .sort(),
  );

/** Marks that lie over a word, a rarity, a tick or a frame's picture, or
 * stand away from their control. */
export const covered = (page: Page) =>
  page.evaluate(() => {
    const boxes = (e: Element) => {
      const range = document.createRange();
      range.selectNodeContents(e);
      return [...range.getClientRects()];
    };
    const out: string[] = [];
    for (const m of document.querySelectorAll(
      ".item-new:not(.is-gone), .way-new:not(.is-gone, .row-edge-new)",
    )) {
      const a = m.getBoundingClientRect();
      const holder = m.closest("button")!;
      const h = holder.getBoundingClientRect();
      if (
        a.width &&
        (a.right < h.left + 2 ||
          a.left > h.right - 2 ||
          a.bottom < h.top + 2 ||
          a.top > h.bottom - 2)
      )
        out.push(`${m.className} away from ${holder.id || holder.className}`);
      const words = [
        ...holder.querySelectorAll(
          "b, small, .ui-rarity, .ui-tile-foot, .account-name, .title-tag, .den-tile-tag, .lobby-rail > button > span, .pet-card-art, .portrait-frame",
        ),
      ].filter((e) => !m.contains(e));
      const texts = [...holder.childNodes].filter(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
      );
      const rects = [
        ...words.flatMap((e) =>
          e.matches(".ui-rarity, .pet-card-art, .portrait-frame")
            ? [e.getBoundingClientRect()]
            : boxes(e),
        ),
        ...texts.flatMap((n) => {
          const r = document.createRange();
          r.selectNode(n);
          return [...r.getClientRects()];
        }),
      ];
      for (const b of rects)
        if (
          a.width &&
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
        )
          out.push(
            `${m.className} over ${holder.textContent?.trim().slice(0, 40)}`,
          );
    }
    return out;
  });
