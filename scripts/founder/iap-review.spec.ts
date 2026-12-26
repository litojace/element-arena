/**
 * The Founder pack's App Store review screenshot (docs/founder-pack.md,
 * "Create the product": App Store Connect asks for one In-App Purchase
 * review screenshot): the real Shop, Today tab, with the Founder card, in
 * English, at the two iPhone sizes App Store Connect takes. The pack is on
 * in the visual harness only (window.__founder), with the store's price
 * faked as $9.99; nothing here reaches the game server or a store.
 *
 *   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
 *     npx playwright test --config scripts/founder/playwright.config.ts \
 *     scripts/founder/iap-review.spec.ts --trace off
 *
 * Writes docs/founder/iap-review/founder-iap-<width>x<height>.png: RGB, no
 * alpha, as App Store Connect asks.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { decodePng } from "../../tests/visual/png";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { player } from "../app-store/scenes";

const OUT = "docs/founder/iap-review";

/** RGBA pixels as an 8-bit RGB PNG (no alpha channel): App Store Connect
 *  refuses screenshots with one. */
function rgbPng(width: number, height: number, rgba: Uint8Array) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0, o = 0; y < height; y++) {
    raw[o++] = 0;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      raw[o++] = rgba[i];
      raw[o++] = rgba[i + 1];
      raw[o++] = rgba[i + 2];
    }
  }
  const chunk = (type: string, data: Buffer) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, "ascii");
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
    return Buffer.concat([head, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** The iPhone sizes App Store Connect takes, landscape, at 3x. */
const SIZES = [
  // iPhone 16 / 17 Pro Max (6.9"): 956 x 440 points.
  {
    width: 956,
    height: 440,
    inset: { left: 62, right: 62, bottom: 20, top: 0 },
  },
  // iPhone 11 Pro Max / XS Max (6.5"): 896 x 414 points, the notch.
  {
    width: 896,
    height: 414,
    inset: { left: 44, right: 44, bottom: 21, top: 0 },
  },
] as const;

for (const size of SIZES)
  test(`the Founder card for App Store review at ${size.width * 3}x${size.height * 3}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      locale: "en-US",
    });
    try {
      const page = await context.newPage();
      await player(page);
      await page.addInitScript(() => {
        localStorage.setItem("ea-locale", "en");
        const w = window as any;
        w.__storeFake = {
          prices: async (ids: string[]) =>
            Object.fromEntries(ids.map((id) => [id, "$9.99"])),
          buy: async () => ({ kind: "cancelled" }),
          restore: async () => [],
          unfinished: async () => [],
          finish: async () => {},
          onUpdate: () => {},
        };
        w.__founder = {
          enabled: true,
          owned: false,
          canBuy: true,
          accountToken: "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
        };
      });
      await shopServer(page, { balance: 2340 });
      await openLobby(page);
      await page.evaluate((inset) => {
        for (const [key, value] of Object.entries(inset))
          document.documentElement.style.setProperty(
            `--safe-${key}`,
            `${value}px`,
          );
      }, size.inset);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const card = page.locator(".founder-card");
      await expect(card).toBeVisible();
      await expect(card.locator("[data-founder-buy]")).toContainText("$9.99");
      // The shine has passed: the card at rest.
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter(
              (a) => (a as CSSAnimation).animationName === "founder-shine",
            )
            .map((a) => a.finished),
        ),
      );
      await settle(page);
      await assertNoFontFallback(page, `founder-iap-${size.width}`);
      const png = decodePng(await page.screenshot({ type: "png" }));
      expect([png.width, png.height]).toEqual([
        size.width * 3,
        size.height * 3,
      ]);
      mkdirSync(OUT, { recursive: true });
      writeFileSync(
        `${OUT}/founder-iap-${png.width}x${png.height}.png`,
        rgbPng(png.width, png.height, png.data),
      );
    } finally {
      await context.close();
    }
  });
