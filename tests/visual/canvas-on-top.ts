import type { Page } from "@playwright/test";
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
 */
export interface ShownAsDrawn {
  /** The canvas's solid pixels. */
  solid: number;
  /** Those the page shows more than `COVERED` away from what it drew. */
  covered: number;
  /** DIAGNOSTIC (#1370): the box of the covered pixels and the two pictures. */
  box: string;
  drew: Buffer;
  shown: Buffer;
  state: string;
}
/**
 * A channel this far off (of 255) is something else drawn over the pixel.
 * Measured with a Mythical pet beside a Goldmend III fighter: 0 of 1,704
 * uncovered, 571 of 1,698 with the pet put under the halo (15 Dec 2026).
 */
const COVERED = 64;

/** Hold the page's clock: its frames run only when `page.clock.runFor` says. */
export async function holdClock(page: Page) {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
}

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
    const copy = document.createElement("canvas");
    copy.width = clip.width;
    copy.height = clip.height;
    copy
      .getContext("2d")!
      .drawImage(canvas, r.left - x, r.top - y, r.width, r.height);
    const cs = getComputedStyle(canvas);
    return {
      clip,
      drew: copy.toDataURL("image/png"),
      state: `class=${canvas.className} opacity=${cs.opacity} rect=${r.left},${r.top} ${r.width}x${r.height} canvas=${canvas.width} dpr=${devicePixelRatio} perfNow=${performance.now()}`,
    };
  }, selector);
  if (!box) throw new Error(`shownAsDrawn: no canvas matches ${selector}`);
  const shownPng = await page.screenshot({ clip: box.clip });
  const drewPng = Buffer.from(box.drew.split(",")[1], "base64");
  const shown = decodePng(shownPng);
  const drew = decodePng(drewPng);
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
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1,
    y1 = -1;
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
          nearest = Math.min(
            nearest,
            Math.max(
              Math.abs(b[i] - a[j]),
              Math.abs(b[i + 1] - a[j + 1]),
              Math.abs(b[i + 2] - a[j + 2]),
            ),
          );
        }
      if (nearest > COVERED) {
        covered++;
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    }
  return {
    solid,
    covered,
    box: covered ? `${x0},${y0}..${x1},${y1} of ${w}x${drew.height}` : "none",
    drew: drewPng,
    shown: shownPng,
    state: box.state,
  };
}
