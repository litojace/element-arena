import type { Page } from "@playwright/test";

/**
 * The first line of a panel's masthead against the panel's own top edge.
 * A panel cuts its overflow, and marksCut (marks-cut.ts) judges only boxes a
 * line or two tall, so a mark the whole panel shaved went unseen: the tilde
 * of MỖI NGÀY over NHIỆM VỤ lost its top on every phone (22 Dec 2026).
 *
 * Geometry, not pixels: where the words' ink starts (the font's own measure
 * of them, from their baseline), less where the panel starts to cut. Returns
 * the room above each masthead's words in CSS px, negative where they are cut.
 */
export function panelMarkRoom(
  page: Page,
): Promise<{ words: string; room: number }[]> {
  return page.evaluate(() => {
    const context = document.createElement("canvas").getContext("2d")!;
    /** The top of the ink of `el`'s words, on the screen. */
    const inkTop = (el: HTMLElement) => {
      const style = getComputedStyle(el);
      const baseline = document.createElement("span");
      baseline.style.cssText =
        "display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline";
      el.prepend(baseline);
      const y = baseline.getBoundingClientRect().bottom;
      baseline.remove();
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const words = (el.textContent ?? "").trim();
      const drawn =
        style.textTransform === "uppercase" ? words.toUpperCase() : words;
      return y - context.measureText(drawn).actualBoundingBoxAscent;
    };
    /** The top of the nearest box round `el` that cuts what rises past it. */
    const cutTop = (el: HTMLElement) => {
      for (let a: HTMLElement | null = el; a; a = a.parentElement) {
        const style = getComputedStyle(a);
        if (style.overflowY === "visible" && style.clipPath === "none")
          continue;
        return a.getBoundingClientRect().top + a.clientTop;
      }
      return 0;
    };
    return Array.from(
      document.querySelectorAll<HTMLElement>(
        ".ui-panel-head :is(.ui-kicker, .ui-title)",
      ),
    )
      .filter((e) => e.checkVisibility() && e.textContent?.trim())
      .map((e) => ({
        words: `${e.closest(".ui-panel")?.className ?? "panel"}: ${e.className} "${e.textContent!.trim()}"`,
        room: Math.round((inkTop(e) - cutTop(e)) * 100) / 100,
      }));
  });
}
