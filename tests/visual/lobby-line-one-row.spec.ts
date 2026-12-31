import { expect, test } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { CHAMPION_QUIPS } from "../../apps/client/src/lobby-quips";
import { openLobby, settle, skipTour, snap } from "./helpers";

// A line of two rows over a tall head had no room between the top bar and
// Voltkit's crest on a phone: its tail lay on the crest (27 Dec 2026). It
// takes one longer row there (lobby/speech-bubble.ts), clear of the Lobby's
// controls; with room over the head it keeps its two rows. Spanish says the
// longest lines.
const LANG = "es";
const OWN = CHAMPION_QUIPS.voltkit.map(({ key }) => MESSAGES[LANG][key]);
const LONGEST = OWN.reduce((a, b) => (b.length > a.length ? b : a));
const CONTROLS = [
  ".lobby-rail",
  ".hub-scenes",
  ".lobby-play",
  "#account-profile",
  "#account-coins",
  "#home-settings",
  "#lobby-journey",
  "#lobby-invite",
];

for (const { width, height, phone, rows } of [
  { width: 667, height: 375, phone: true, rows: 1 },
  { width: 844, height: 390, phone: true, rows: 1 },
  { width: 1440, height: 900, phone: false, rows: 2 },
])
  test(`Voltkit's longest line takes ${rows} row${rows > 1 ? "s" : ""} at ${width}x${height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(
      (id) => localStorage.setItem("ea-locale", id),
      LANG,
    );
    await openLobby(page);
    const art = page.locator("#lobby-fighter-art"),
      bubble = page.locator("#lobby-emote-bubble");
    await expect(art).toHaveAttribute("data-preview-champion", "voltkit");
    await expect(art).toHaveClass(/is-ready/, { timeout: 40_000 });
    // pickQuip draws whether its own lines speak, then which one.
    await page.evaluate(
      (at) => {
        const real = Math.random,
          draws = [0.1, at];
        Math.random = () => draws.shift() ?? real();
        document.getElementById("lobby-fighter-tap")!.click();
        Math.random = real;
      },
      (OWN.indexOf(LONGEST) + 0.5) / OWN.length,
    );
    await expect(bubble).toHaveText(LONGEST);
    await settle(page);
    const said = await bubble.evaluate((el, controls) => {
      const b = el.getBoundingClientRect(),
        css = getComputedStyle(el);
      return {
        rows: Math.round(
          (b.height -
            parseFloat(css.paddingTop) -
            parseFloat(css.paddingBottom)) /
            parseFloat(css.lineHeight),
        ),
        whole: el.scrollWidth <= el.clientWidth + 1,
        covers: controls.filter((selector) => {
          const r = document.querySelector(selector)?.getBoundingClientRect();
          return (
            r?.width &&
            b.left < r.right &&
            b.right > r.left &&
            b.top < r.bottom &&
            b.bottom > r.top
          );
        }),
      };
    }, CONTROLS);
    expect(said).toEqual({ rows, whole: true, covers: [] });
    await snap(page, info, `lobby-line-one-row-${width}`);
    await context.close();
  });
