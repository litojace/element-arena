import { expect, type Browser, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { crc32, deflateSync } from "node:zlib";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { settle } from "../../tests/visual/helpers";
import { decodePng } from "../../tests/visual/png";

/*
 * The picture App Store Connect asks for with each In-App Purchase ("App
 * Review Screenshot", for the reviewer only): the real Shop on an iPhone, in
 * a size Apple takes, as an RGB PNG. Used by scripts/founder/ and
 * scripts/coin-packs/.
 */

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
export const REVIEW_SIZES = [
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

export type ReviewSize = (typeof REVIEW_SIZES)[number];
export const pixels = (s: ReviewSize) => `${s.width * 3}x${s.height * 3}`;

/** An English iPhone of this size; the caller closes its context. */
export async function reviewPhone(browser: Browser, size: ReviewSize) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: "en-US",
  });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("ea-locale", "en"));
  return page;
}

/** Keep the game clear of the notch and the home bar, once it is open. */
export const setReviewInsets = (page: Page, { inset }: ReviewSize) =>
  page.evaluate((inset) => {
    for (const [key, value] of Object.entries(inset))
      document.documentElement.style.setProperty(`--safe-${key}`, `${value}px`);
  }, inset);

/** Write what the page shows to `file`, checked: its size and its fonts. */
export async function saveReviewPicture(
  page: Page,
  size: ReviewSize,
  file: string,
) {
  await settle(page);
  await assertNoFontFallback(page, file);
  const png = decodePng(await page.screenshot({ type: "png" }));
  expect(`${png.width}x${png.height}`).toBe(pixels(size));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, rgbPng(png.width, png.height, png.data));
}
