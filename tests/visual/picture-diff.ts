import type { Page } from "@playwright/test";

/** Where two same-sized pictures differ: nothing when `pixels` is 0. */
export interface PictureDiff {
  width: number;
  height: number;
  /** Pixels whose colour differs at all. */
  pixels: number;
  /** The largest difference in one channel (0–255). */
  largest: number;
  /** The differing pixels' box, in picture pixels. */
  box?: { x0: number; y0: number; x1: number; y1: number };
  /** The pictures differ in size (then nothing else is compared). */
  sizes?: string;
}

/**
 * Compare two PNGs pixel by pixel (decoded in the page: the suite has no PNG
 * decoder of its own). A failing "these two pictures are the same" then says
 * how many pixels differ, by how much and where, instead of only "false".
 */
export function pictureDiff(
  page: Page,
  a: Buffer,
  b: Buffer,
): Promise<PictureDiff> {
  return page.evaluate(
    async ([a, b]) => {
      const pixels = async (base64: string) => {
        const image = await createImageBitmap(
          await (await fetch(`data:image/png;base64,${base64}`)).blob(),
        );
        const canvas = new OffscreenCanvas(image.width, image.height),
          ctx = canvas.getContext("2d")!;
        ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, image.width, image.height);
      };
      const [p, q] = [await pixels(a), await pixels(b)];
      const diff: PictureDiff = {
        width: p.width,
        height: p.height,
        pixels: 0,
        largest: 0,
      };
      if (p.width !== q.width || p.height !== q.height)
        return {
          ...diff,
          sizes: `${p.width}×${p.height} against ${q.width}×${q.height}`,
        };
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -1,
        y1 = -1;
      for (let i = 0; i < p.data.length; i += 4) {
        const d = Math.max(
          Math.abs(p.data[i] - q.data[i]),
          Math.abs(p.data[i + 1] - q.data[i + 1]),
          Math.abs(p.data[i + 2] - q.data[i + 2]),
          Math.abs(p.data[i + 3] - q.data[i + 3]),
        );
        if (!d) continue;
        const x = (i / 4) % p.width,
          y = Math.floor(i / 4 / p.width);
        diff.pixels++;
        diff.largest = Math.max(diff.largest, d);
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
      if (diff.pixels) diff.box = { x0, y0, x1, y1 };
      return diff;
    },
    [a.toString("base64"), b.toString("base64")],
  );
}
