import type { Page } from "@playwright/test";

/**
 * How far each friend's hearts in the World Notebook stand over the tallest
 * mark of the line under them, in px: a
 * long line runs in under the hearts (LEAD, 24 Dec: "at least 4 px").
 *
 * The line's ink top is its baseline (a zero-size probe at its start) less
 * its glyphs' own height, measured ten times larger because a canvas gives
 * whole pixels.
 */
export const friendHeartRoom = (page: Page) =>
  page.locator(".wm-friends li").evaluateAll((rows) => {
    const canvas = document.createElement("canvas").getContext("2d")!;
    return rows.map((row) => {
      const hearts = [...row.querySelectorAll(".friend-heart")];
      const line = row.querySelector<HTMLElement>(".friend-next")!;
      const words = line.textContent!;
      const s = getComputedStyle(line);
      canvas.font = `${s.fontWeight} ${parseFloat(s.fontSize) * 10}px ${s.fontFamily}`;
      const rise = canvas.measureText(words).actualBoundingBoxAscent / 10;
      const probe = document.createElement("span");
      probe.style.cssText =
        "display:inline-block;width:0;height:0;vertical-align:baseline";
      line.prepend(probe);
      const baseline = probe.getBoundingClientRect().bottom;
      probe.remove();
      const foot = Math.max(
        ...hearts.map((h) => h.getBoundingClientRect().bottom),
      );
      return { line: words, room: +(baseline - rise - foot).toFixed(1) };
    });
  });

/** The lines closer to their hearts than `least` px. */
export const tightHearts = async (page: Page, least = 4) =>
  (await friendHeartRoom(page)).filter((f) => f.room < least);
