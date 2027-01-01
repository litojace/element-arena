import { expect, test } from "@playwright/test";
import { BRIEFING, GUIDE, closeGuide, openGuide } from "./briefing-page";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";

// On a phone, the battle's quick chat sits in the screen's top-left corner
// while a raid's briefing is up: the page's title, and its guide's, start to
// its right (themes/poster/briefing.css, chat-corner in lobby/hub.ts), with
// or without a notch on that side, and on a desktop too, where it stands
// lower. The results' chat: results-beside.spec.ts.
for (const phone of [
  { name: "plain", insets: null },
  { name: "island", insets: { left: 59, right: 16, bottom: 21, top: 0 } },
])
  test(`the raid briefing keeps clear of the chat button (${phone.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: 852, height: 393 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      if (phone.insets)
        await page.addInitScript((insets) => {
          const set = () => {
            for (const [k, v] of Object.entries(insets))
              document.documentElement.style.setProperty(
                `--safe-${k}`,
                `${v}px`,
              );
          };
          if (document.documentElement) set();
          document.addEventListener("DOMContentLoaded", set);
        }, phone.insets);
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "tidewyrm" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      for (const [phase, button] of [["briefing", "#battle-chat"]]) {
        await page.evaluate((phase) => {
          const w = window as any;
          w.__snap.phase = phase;
          w.__push();
        }, phase);
        await expect(page.locator(button)).toBeVisible();
        const clear = async (words: string) => {
          const chat = (await page.locator(button).boundingBox())!;
          const at = (await page.locator(words).boundingBox())!;
          const title = await page.locator(words).evaluate((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return range.getBoundingClientRect().left;
          });
          expect(at.y, words).toBeLessThan(chat.y + chat.height);
          expect(title - (chat.x + chat.width), words).toBeGreaterThan(0);
        };
        await settle(page);
        await clear(`${BRIEFING} .bf-head .bf-title`);
        const whole = (await page.locator(BRIEFING).boundingBox())!;
        expect([whole.x, whole.width]).toEqual([0, 852]);
        await openGuide(page);
        await clear(`${GUIDE} .bf-title`);
        await closeGuide(page);
        await snap(page, info, `raid-card-chat-${phone.name}-${phase}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Over the whole-screen briefing the chat button reads on the card and sits
// on top of it: on a desktop the sheet used to cover them
// (#battle is no stacking context there, as it is on a phone). The old look
// draws the room banner's bare gold icon, no disc (match-sheet.css; owner,
// 24 Nov 2026); on Poster's element-colour sheet a gold icon vanished, so
// Poster draws it as a bare icon, cream with an ink outline
// (themes/poster/screens.css; owner, 28 Nov). Either way the icon, or its
// outline, stands at 3:1 against what is behind it (WCAG's for graphics).
for (const device of [
  { name: "phone", width: 667, height: 375, touch: true },
  { name: "desktop", width: 1280, height: 720, touch: false },
])
  test(`the chat button over the raid briefing reads on the card, on top (${device.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: device.width, height: device.height },
      isMobile: device.touch,
      hasTouch: device.touch,
    });
    try {
      const page = await context.newPage();
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "tidewyrm" }),
      );
      await page.evaluate(() => ((window as any).__snap.raid.partySize = 2));
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      for (const [phase, button] of [["briefing", "#battle-chat"]]) {
        await page.evaluate((phase) => {
          const w = window as any;
          w.__snap.phase = phase;
          w.__push();
        }, phase);
        await expect(page.locator(BRIEFING)).toBeVisible();
        await expect(page.locator(button)).toBeVisible();
        await expect
          .poll(() =>
            page.evaluate((sel) => {
              const b = document.querySelector(sel) as HTMLElement;
              const r = b.getBoundingClientRect();
              const top = document.elementFromPoint(
                r.x + r.width / 2,
                r.y + r.height / 2,
              );
              // Colours through a canvas (Poster's compute as oklch()).
              const rgba = (c: string) => {
                const cx = document.createElement("canvas").getContext("2d")!;
                cx.fillStyle = c;
                cx.fillRect(0, 0, 1, 1);
                return [...cx.getImageData(0, 0, 1, 1).data];
              };
              const lum = ([r, g, bl]: number[]) =>
                [r, g, bl]
                  .map((v) => {
                    const x = v / 255;
                    return x <= 0.03928
                      ? x / 12.92
                      : ((x + 0.055) / 1.055) ** 2.4;
                  })
                  .reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
              // The icon against what is behind it: the button's own fill
              // where it has one (Poster's ink square), the sheet's
              // otherwise (the old look's bare icon).
              const own = rgba(getComputedStyle(b).backgroundColor);
              const card = document.querySelector("#arena-overlay > .bf");
              const back =
                own[3] === 255
                  ? own
                  : rgba(
                      card ? getComputedStyle(card).backgroundColor : "#000",
                    );
              const svg = b.querySelector("svg") ?? b;
              const icon = rgba(getComputedStyle(svg).color);
              const ratio = (a: number[], z: number[]) => {
                const [hi, lo] = [lum(a), lum(z)].sort((x, y) => y - x);
                return (hi + 0.05) / (lo + 0.05);
              };
              // Poster's bare icon (docs/ui-themes.md, "Bare icons"): cream
              // drawn with an ink outline, so on a light sheet the outline
              // is what stands out. Its colour is the first drop-shadow's.
              const edge = /drop-shadow\(([^)]*\))/.exec(
                getComputedStyle(svg).filter,
              );
              const outline = edge
                ? rgba(edge[1].replace(/\s+-?[\d.]+px.*$/, ""))
                : null;
              return {
                onTop: !!top && b.contains(top),
                border: getComputedStyle(b).borderTopColor,
                iconContrast:
                  Math.max(
                    ratio(icon, back),
                    outline ? ratio(outline, back) : 0,
                  ) >= 3,
              };
            }, button),
          )
          .toMatchObject({
            onTop: true,
            border: "rgba(0, 0, 0, 0)",
            iconContrast: true,
          });
        await snap(page, info, `raid-card-chat-icon-${device.name}-${phase}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
