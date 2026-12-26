import { expect, test } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
import { marksCut } from "./marks-cut";

// The check for Vietnamese marks a box cuts (marks-cut.ts), checked itself:
// nothing found on the Lobby as the game is, and on a card of its own (a
// heading over two one-line notes that cut their overflow) the note with
// no room over its line is found, the one with room is not. The card is
// the test's, so nothing else on the screen decides what it finds (the
// Lobby's own missions card did: found on one CI runner, not on another).
// Then the same card behind a solid layer is not judged; behind a
// see-through one it still is.
test("the marks check passes the Lobby and finds a note cut under its heading, unless a layer covers it", async ({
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

    // Behind a see-through layer (a dimming scrim) the note still shows,
    // and is still found.
    await page.evaluate(() => {
      const scrim = document.createElement("div");
      scrim.className = "marks-scrim";
      scrim.style.cssText =
        "position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.3)";
      document.body.append(scrim);
    });
    await settle(page);
    const dimmed = (await marksCut(page)).found.filter((f) =>
      f.startsWith("small.marks-"),
    );
    expect(dimmed).toHaveLength(1);
    expect(dimmed[0]).toContain("small.marks-tight");
    await page.evaluate(() => document.querySelector(".marks-scrim")!.remove());

    // Behind a solid layer the note's words don't show, so it isn't judged,
    // whatever that layer draws over it. This one draws a mark in the
    // note's strip exactly while the check has the boxes lifted and their
    // words still inked, as live art moving between its screenshots can
    // (the comic over the Lobby's open seat, main's full run 51064847902).
    await page.evaluate(() => {
      const cover = document.createElement("div");
      cover.className = "marks-cover";
      cover.style.cssText =
        "position:fixed;left:30px;top:30px;z-index:100000;width:300px;height:140px;background:#f6ead2";
      cover.innerHTML = `<i></i><style>
        .marks-cover i { position:absolute; inset:0; background:#111; opacity:0 }
        body:has([data-marks-lift]) .marks-cover i { opacity:1 }
        :root[data-marks-clear] .marks-cover i { opacity:0 !important }
      </style>`;
      document.body.append(cover);
    });
    await settle(page);
    const under = await marksCut(page);
    expect(
      under.found.filter((f) => f.startsWith("small.marks-")),
      under.found.join("; "),
    ).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// A list with the same cut note twice: in sight, and under its fold. Outside
// the list, where the second would be, something draws exactly while the
// check has the boxes lifted, as a butterfly over the Plaza's grass did under
// the Wardrobe (24 Dec).
test("the marks check judges a note in its list's sight, not one scrolled out of it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.setContent(`<style>
      body { margin: 0; background: #f6ead2; color: #111 }
      .list { height: 100px; overflow-y: auto }
      small { display: block; margin-top: 40px; overflow: hidden; white-space: nowrap; font: 700 20px/0.8 sans-serif }
      .far { margin-top: 120px }
      i { position: fixed; left: 0; top: 101px; width: 300px; height: 200px; background: #111; opacity: 0 }
      body:has([data-marks-lift]) i { opacity: 1 }
      :root[data-marks-clear] i { opacity: 0 !important }
    </style>
    <div class="list"><small class="near">Ế Ắ Ố</small><small class="far">Ế Ắ Ố</small></div><i></i>`);
  const { found } = await marksCut(page);
  expect(found, found.join("; ")).toHaveLength(1);
  expect(found[0]).toContain("small.near");
});

// A tiny line loses one mark, on a phone and on a plain screen: "ĐANG CHỌN
// CHẾ ĐỘ" in the Lobby's status card read "CHÊ" (23 Dec). The acute stands
// on the circumflex still showing under the cut, which is the box's own
// ink, not a neighbour's edge; and at 10 px on a plain screen it is a
// single solid pixel.
for (const scale of [1, 2, 3])
  test(`the marks check finds the one acute a 10 px line lost (${scale}x)`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      deviceScaleFactor: scale,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
      const errors = await openLobby(page);
      await page.evaluate(() => {
        const card = document.createElement("div");
        card.style.cssText =
          "position:fixed;left:40px;top:40px;z-index:99999;width:260px;padding:16px;background:#0d0d0f;color:#c6bfae";
        const line =
          "display:block;overflow:hidden;white-space:nowrap;font:700 10px/1.2 var(--font-body);letter-spacing:0.05em;";
        card.innerHTML = `<small class="marks-acute" style="${line}">ĐANG CHỌN CHẾ ĐỘ</small>
          <small class="marks-whole" style="${line}margin-top:12px;padding-top:0.35em">ĐANG CHỌN CHẾ ĐỘ</small>`;
        document.body.append(card);
      });
      await settle(page);
      // The page refuses to decode one more picture, as Chromium does when
      // it holds many (png.ts): the check doesn't ask it to.
      await page.evaluate(() => {
        HTMLImageElement.prototype.decode = () =>
          Promise.reject(
            new DOMException(
              "The source image cannot be decoded.",
              "EncodingError",
            ),
          );
      });
      const { found } = await marksCut(page);
      expect(
        found.filter((f) => f.startsWith("small.marks-")),
        found.join("; "),
      ).toEqual([expect.stringContaining("small.marks-acute")]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
