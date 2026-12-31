// A boss taller than a phone's results have room for is brought down to it, in
// all of its end pictures alike, so it keeps one size however its raid ended.
import type { Page } from "playwright";

/**
 * How tall a picture may be before its boss is cut off at the top of a phone:
 * at 844 × 390 its foot is 269 px down, at 0.384 px for each of its own
 * (themes/poster/results.css, .rx-boss).
 */
export const TALLEST = 700;
export interface EndPicture {
  end: string;
  /** WebP, base64. */
  data: string;
  width: number;
  height: number;
}

/** One boss's end pictures, no taller than a phone has room for. */
export async function fitToPhone(
  page: Page,
  pictures: EndPicture[],
  quality: number,
): Promise<EndPicture[]> {
  const scale = TALLEST / Math.max(...pictures.map((p) => p.height));
  if (scale >= 1) return pictures;
  return page.evaluate(
    async ({ pictures, scale, quality, from }) => {
      const { shrink } = (await import(
        /* @vite-ignore */ from
      )) as typeof import("./page/shrink");
      return shrink(pictures, scale, quality);
    },
    {
      pictures,
      scale,
      quality,
      from: `/@fs${new URL("./page/shrink.ts", import.meta.url).pathname}`,
    },
  );
}
