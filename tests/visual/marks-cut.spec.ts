import { expect, test } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
import { marksCut } from "./marks-cut";

// The check for Vietnamese marks a box cuts (marks-cut.ts), checked itself
// on the Lobby's missions card, whose note sits right under its heading:
// nothing found as the game is, and the note's marks found once its room
// above them is taken away (themes/poster/vietnamese.css gives it).
test("the marks check passes the Lobby's cards and finds a note cut under its heading", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
    const errors = await openLobby(page);
    await settle(page);
    expect((await marksCut(page)).found).toEqual([]);

    // No room over the note's line, and capitals with two marks in it.
    await page.addStyleTag({
      content: `:root[data-ui="poster"]:lang(vi) .lobby-layer .lobby-card small {
        padding-top: 0 !important; margin-top: 0 !important; line-height: 1 !important; }`,
    });
    await page.evaluate(() => {
      const note = document.querySelector(
        ".lobby-cards .lobby-card > b + small",
      )!;
      note.textContent = "Ở ĐÂY CÓ MỖI NGÀY ẮT ĐỂ Ý";
    });
    await settle(page);
    const { found } = await marksCut(page);
    expect(found.filter((f) => f.startsWith("small"))).toHaveLength(1);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
