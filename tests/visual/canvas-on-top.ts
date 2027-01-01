import type { Page } from "@playwright/test";
import { pauseClock } from "./paused-clock";
import { decodePng } from "./png";

/**
 * Whether a canvas shows on the page as it drew itself, with nothing over
 * it: a screenshot of its box against the canvas's own picture.
 *
 * Call it with the page's clock held (`holdClock`), so the screenshot and
 * the canvas show the same instant. Only the canvas's solid pixels count
 * (alpha 250 and up, their four neighbours too), and each may match any
 * pixel next to it, since the browser may place the canvas a fraction of a
 * pixel from where this draws it.
 *
 * A canvas that sits half a pixel down the page is shown on whole pixels, so
 * the picture is made both ways, where it sits and on whole pixels, and a
 * pixel may match either. Drawn only where it sits, a line one pixel thin
 * (a Quillpup's brow) came out as two pale ones, and read as covered.
 */
export interface ShownAsDrawn {
  /** The canvas's solid pixels. */
  solid: number;
  /** Those the page shows more than `COVERED` away from what it drew. */
  covered: number;
  /** Where the covered ones are, in the canvas's box (for the failure). */
  where: string;
  /** The canvas as it drew itself, and the page's screenshot of its box (PNG). */
  drew: Buffer;
  shown: Buffer;
}
/**
 * A channel this far off (of 255) is something else drawn over the pixel.
 * Measured with a Mythical pet beside a Goldmend III fighter: 0 of 1,704
 * uncovered, 571 of 1,698 with the pet put under the halo (15 Dec 2026).
 */
const COVERED = 64;

/**
 * Hold the page's clock: its frames run only when `page.clock.runFor` says.
 *
 * The held clock holds only what is asked of it. A frame the page asked the
 * browser for before the clock went in is still owed, and the browser runs
 * it at its next real frame whatever the clock says: a canvas then draws
 * once more, a tick on. On a slow renderer that frame comes late, between a
 * copy of the canvas and its screenshot, and the two show different
 * instants (CI, 16 Dec 2026, the issue #1370: a pet mid-blink in one and
 * not the other read as 37 to 104 pixels "covered"). So this waits for
 * those frames to run before it returns. After it, every frame the page
 * asks for is the held clock's.
 */
export async function holdClock(page: Page) {
  // The browser's own frames, kept before the clock replaces them.
  await page.evaluate(() => {
    (window as unknown as RealFrames).__realFrame =
      window.requestAnimationFrame.bind(window);
  });
  await page.clock.install();
  await pauseClock(page);
  await page.evaluate(
    (frames) =>
      new Promise<void>((done) => {
        const real = (window as unknown as RealFrames).__realFrame;
        // Callbacks run in the order they were asked for, so the frames
        // owed from before run ahead of this one.
        const next = () => (frames-- > 0 ? real(next) : done());
        next();
      }),
    OWED_FRAMES,
  );
}
interface RealFrames {
  __realFrame: typeof requestAnimationFrame;
}
/**
 * Real frames to wait out: the one that runs what was owed, and one more
 * for a callback that asked again before the clock had replaced the page's
 * `requestAnimationFrame`.
 */
const OWED_FRAMES = 2;

export async function shownAsDrawn(
  page: Page,
  selector: string,
): Promise<ShownAsDrawn> {
  const box = await page.evaluate((selector) => {
    const canvas = document.querySelector<HTMLCanvasElement>(selector);
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(r.left),
      y = Math.floor(r.top);
    const clip = {
      x,
      y,
      width: Math.ceil(r.right) - x,
      height: Math.ceil(r.bottom) - y,
    };
    const drawnAt = (left: number, top: number) => {
      const copy = document.createElement("canvas");
      copy.width = clip.width;
      copy.height = clip.height;
      copy.getContext("2d")!.drawImage(canvas, left, top, r.width, r.height);
      return copy.toDataURL("image/png");
    };
    const left = r.left - x,
      top = r.top - y;
    return {
      clip,
      drew: drawnAt(left, top),
      onWhole: drawnAt(Math.round(left), Math.round(top)),
    };
  }, selector);
  if (!box) throw new Error(`shownAsDrawn: no canvas matches ${selector}`);
  const shownPng = await page.screenshot({ clip: box.clip });
  const fromUrl = (url: string) => Buffer.from(url.split(",")[1], "base64");
  const drewPng = fromUrl(box.drew);
  const shown = decodePng(shownPng);
  const drew = decodePng(drewPng);
  const pictures = [drew.data, decodePng(fromUrl(box.onWhole)).data];
  if (shown.width !== drew.width || shown.height !== drew.height)
    throw new Error(
      `shownAsDrawn: ${selector} is ${drew.width}x${drew.height} but its screenshot is ${shown.width}x${shown.height} (a device scale other than 1?)`,
    );
  const w = drew.width,
    a = drew.data,
    b = shown.data;
  const solidAt = (i: number) => a[i + 3] >= 250;
  let solid = 0,
    covered = 0;
  const span = { x0: w, y0: drew.height, x1: -1, y1: -1 };
  for (let y = 1; y < drew.height - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      if (
        !solidAt(i) ||
        !solidAt(i - 4) ||
        !solidAt(i + 4) ||
        !solidAt(i - w * 4) ||
        !solidAt(i + w * 4)
      )
        continue;
      solid++;
      let nearest = 255;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const j = i + (dy * w + dx) * 4;
          for (const p of pictures)
            nearest = Math.min(
              nearest,
              Math.max(
                Math.abs(b[i] - p[j]),
                Math.abs(b[i + 1] - p[j + 1]),
                Math.abs(b[i + 2] - p[j + 2]),
              ),
            );
        }
      if (nearest > COVERED) {
        covered++;
        span.x0 = Math.min(span.x0, x);
        span.y0 = Math.min(span.y0, y);
        span.x1 = Math.max(span.x1, x);
        span.y1 = Math.max(span.y1, y);
      }
    }
  const where = covered
    ? `x ${span.x0} to ${span.x1}, y ${span.y0} to ${span.y1} of its ${w}x${drew.height} box`
    : "nowhere";
  return { solid, covered, where, drew: drewPng, shown: shownPng };
}
