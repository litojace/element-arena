import { expect, test } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
import { marksCut } from "./marks-cut";

// The check for Vietnamese marks a box cuts (marks-cut.ts), checked itself:
// nothing found on the Lobby as the game is, and on a card of its own (a
// heading over two one-line notes that cut their overflow) the note with
// no room over its line is found, the one with room is not. The card is
// the test's, so nothing else on the screen decides what it finds (the
// Lobby's own missions card did: found on one CI runner, not on another).
test("the marks check passes the Lobby and finds a note cut under its heading", async ({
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

    await page.evaluate(() => {
      const card = document.createElement("div");
      card.style.cssText =
        "position:fixed;left:40px;top:40px;z-index:99999;width:260px;padding:16px;background:#f6ead2;color:#111";
      const note =
        "display:block;overflow:hidden;white-space:nowrap;font:700 10px/1 var(--font-body);";
      card.innerHTML = `<b style="display:block;font:400 15px/1.05 var(--font-display);letter-spacing:0.03em;text-transform:uppercase">Sáu cái mỗi ngày</b>
        <small class="marks-tight" style="${note}">Ở ĐÂY CÓ MỖI NGÀY ẮT ĐỂ Ý</small>
        <b style="display:block;margin-top:12px;font:400 15px/1.05 var(--font-display);letter-spacing:0.03em;text-transform:uppercase">Sáu cái mỗi ngày</b>
        <small class="marks-roomy" style="${note}padding-top:0.5em">Ở ĐÂY CÓ MỖI NGÀY ẮT ĐỂ Ý</small>`;
      document.body.append(card);
    });
    await settle(page);
    const { found } = await marksCut(page);
    const mine = found.filter((f) => f.startsWith("small.marks-"));
    expect(mine, found.join("; ")).toHaveLength(1);
    expect(mine[0]).toContain("small.marks-tight");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
