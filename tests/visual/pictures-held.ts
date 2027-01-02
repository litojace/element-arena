/**
 * What a page's pictures take: every canvas and bitmap it made and still has,
 * shown or not. A phone lets a page go that holds too much: the heaviest
 * comic held 650 MB (2 Jan 2027).
 */
import type { Page } from "@playwright/test";

type Picture = HTMLCanvasElement | OffscreenCanvas | ImageBitmap;
type Counted = typeof globalThis & { __pictures: WeakRef<Picture>[] };

/** Count them from the page's start: before it opens. */
export const countPictures = (page: Page) =>
  page.addInitScript(() => {
    const w = globalThis as Counted;
    w.__pictures = [];
    const made = <T extends Picture>(picture: T) => {
      w.__pictures.push(new WeakRef(picture));
      return picture;
    };
    const create = document.createElement.bind(document);
    document.createElement = ((tag: string, more?: ElementCreationOptions) => {
      const element = create(tag, more);
      return element instanceof HTMLCanvasElement ? made(element) : element;
    }) as typeof document.createElement;
    const Offscreen = w.OffscreenCanvas;
    w.OffscreenCanvas = class extends Offscreen {
      constructor(width: number, height: number) {
        super(width, height);
        made(this);
      }
    };
    const bitmap = w.createImageBitmap.bind(w) as (
      ...args: unknown[]
    ) => Promise<ImageBitmap>;
    w.createImageBitmap = (async (...args: unknown[]) =>
      made(await bitmap(...args))) as typeof createImageBitmap;
  });

/** What they take now, MB, those nobody has any more collected first. */
export async function picturesHeld(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("HeapProfiler.collectGarbage");
  await cdp.detach();
  return page.evaluate(() => {
    let bytes = 0;
    for (const ref of (globalThis as Counted).__pictures) {
      const { width = 0, height = 0 } = ref.deref() ?? {};
      bytes += width * height * 4;
    }
    return Math.round(bytes / 1024 / 1024);
  });
}

/** The most they take until `done`, MB, looked at as often as it can be. */
export async function mostPicturesHeld(page: Page, done: Promise<unknown>) {
  let over = false;
  const ended = done.finally(() => (over = true));
  // (Its failure is told below, once the last look is taken.)
  ended.catch(() => {});
  let most = 0;
  while (!over) {
    most = Math.max(most, await picturesHeld(page));
    await page.waitForTimeout(150);
  }
  await ended;
  return most;
}
