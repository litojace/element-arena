import type { Page } from "@playwright/test";

/**
 * The page refuses to decode any painted picture ahead of showing it,
 * though each has loaded, as Chromium before version 150 does once a page
 * holds its limit (apps/client/src/art/picture-ready.ts). SVG drawings
 * decode as ever, as they do there. Call before the page opens; the number
 * refused so far is on `window.__decodesRefused`.
 */
export const refuseDecodes = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __decodesRefused: number };
    w.__decodesRefused = 0;
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = async function () {
      // (Loaded first: a refusal comes to a picture that is in.)
      await decode.call(this);
      if (!/\.webp|\.png|^data:image\/(webp|png)/.test(this.src)) return;
      w.__decodesRefused++;
      throw new DOMException(
        "The source image cannot be decoded.",
        "EncodingError",
      );
    };
  });

export const decodesRefused = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __decodesRefused: number }).__decodesRefused,
  );
