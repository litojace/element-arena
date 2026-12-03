import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle } from "./helpers";
import { decodePng } from "./png";

// Skin thumbnails and the Original look painted once (skin-thumbnails.ts):
// the Original look is one more of the same pictures, in the same frame.
// a picture starts as its SVG and, once shown, is drawn into a bitmap in a
// quiet moment, which the next build of the screen shows at once. The bitmap
// must look the same: same place and size, no smaller than shown, no softer.

/** Mean |Laplacian| of the luminance: drops when a picture goes soft. */
function sharpness(png: Buffer) {
  const { width: w, height: h, data } = decodePng(png);
  const lum = (i: number) =>
    0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
  let sum = 0;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      sum += Math.abs(
        4 * lum(i) - lum(i - 1) - lum(i + 1) - lum(i - w) - lum(i + w),
      );
    }
  return sum / (w * h);
}
/**
 * Share of channel values more than `by` apart from every value within
 * `reach` device pixels of the same place in the other picture, the larger
 * of the two ways round. Blind to the small shift of thin, dark outlines
 * between an SVG drawn in place and a bitmap of it scaled down (up to about
 * half a CSS pixel: one device pixel at 2×, two at 3×). Compared value by
 * value instead, 0.66% of Poster's grid differed by more than 24 at 2×
 * (0.10% in the look the game had before; 29 Nov 2026). Not blind to a
 * missing or recoloured part: a 15 px square blanked on one figure gave
 * 0.18% here, against 0.06% for the real pictures.
 */
function differing(a: Buffer, b: Buffer, reach: number, by = 24) {
  const A = decodePng(a),
    B = decodePng(b);
  const one = (P: typeof A, Q: typeof A) => {
    const { width: w, height: h } = P;
    let n = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        for (let k = 0; k < 3; k++) {
          const v = P.data[(y * w + x) * 4 + k];
          let best = 255;
          for (let dy = -reach; dy <= reach && best > by; dy++)
            for (let dx = -reach; dx <= reach; dx++) {
              const yy = y + dy,
                xx = x + dx;
              if (yy < 0 || xx < 0 || yy >= h || xx >= w) continue;
              best = Math.min(
                best,
                Math.abs(v - Q.data[(yy * w + xx) * 4 + k]),
              );
            }
          if (best > by) n++;
        }
    return n / (w * h * 3);
  };
  return Math.max(one(A, B), one(B, A));
}
const thumbs = (page: Page) =>
  page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLImageElement>(".roster-looks img"),
      (img) => {
        const r = img.getBoundingClientRect();
        // object-fit: contain draws it in the frame's shape (212:216).
        const shown = Math.min(r.width / 212, r.height / 216) * 216;
        return {
          src: img.getAttribute("src")!.slice(0, 5),
          box: [r.x, r.y, r.width, r.height].map((v) => v.toFixed(2)).join(),
          fit: getComputedStyle(img).objectFit,
          ready: img.complete && img.naturalHeight > 0,
          tall: img.naturalHeight,
          needed: Math.ceil(shown * devicePixelRatio),
        };
      },
    ),
  );

// On a computer (a mouse): phones keep the SVG (the last test below).
for (const dpr of [2, 3])
  test(`Roster skins become bitmaps that look the same at ${dpr}×`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: dpr,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="fighters"]');
      await page.click('[data-roster-card="tidefin"]');
      await page.click('[data-roster-card="cindrake"]');
      await page.click("[data-roster-details]");
      // Hold the quiet moments bitmaps are painted in (svg-raster.ts idle)
      // until the SVGs have been looked at.
      await page.evaluate(() => {
        const w = window as any;
        const held: (() => void)[] = [];
        const own = w.requestIdleCallback;
        w.requestIdleCallback = (cb: () => void) => (held.push(cb), 0);
        w.__releaseIdle = () => {
          w.requestIdleCallback = own;
          held.splice(0).forEach((cb) => cb());
        };
      });
      await page.click('[data-ui-rtab="skins"]');
      const grid = page.locator(".roster-looks");
      await expect(grid).toBeVisible();
      await settle(page);
      await expect
        .poll(async () => (await thumbs(page)).every((t) => t.ready))
        .toBe(true);
      const svg = await thumbs(page);
      expect(svg.length).toBeGreaterThan(5);
      // The Original look leads, at the skins' size (it stood about 1.4×
      // larger in the fighter's portrait frame; owner, 3 Dec 2026).
      expect(
        await page
          .locator(".roster-look:first-child img")
          .getAttribute("data-thumb"),
      ).toBe("look:cindrake");
      expect(new Set(svg.map((t) => t.box.split(",").slice(2).join()))).toEqual(
        new Set([svg[0].box.split(",").slice(2).join()]),
      );
      expect(svg.every((t) => t.src === "data:")).toBe(true);
      const clip = (await grid.boundingBox())!;
      clip.height = Math.min(clip.height, 390 - clip.y);
      const svgShot = await page.screenshot({ clip });
      // Each whole picture on screen, to name the one that went soft.
      const tiles = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLImageElement>(".roster-looks img"),
          (img) => {
            const r = img.getBoundingClientRect();
            return {
              key: img.dataset.thumb!,
              clip: { x: r.x, y: r.y, width: r.width, height: r.height },
            };
          },
        ).filter((t) => t.clip.y + t.clip.height <= 390),
      );
      const tileSvg = [];
      for (const t of tiles)
        tileSvg.push(sharpness(await page.screenshot({ clip: t.clip })));
      // The second row scrolled into the first row's place: a picture soft
      // only there is the renderer's resampling at that place.
      const rowStep = tiles[4]!.clip.y - tiles[0]!.clip.y;
      const moved = tiles.slice(4).map((t) => ({
        key: t.key,
        clip: { ...t.clip, y: t.clip.y - rowStep },
      }));
      const scrollBy = (y: number) =>
        page.evaluate(async (y) => {
          document.querySelector(".roster-body")!.scrollTop = y;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        }, y);
      const shotsMoved = async () => {
        await scrollBy(rowStep);
        const out = [];
        for (const t of moved)
          out.push(sharpness(await page.screenshot({ clip: t.clip })));
        await scrollBy(0);
        return out;
      };
      const movedSvg = await shotsMoved();
      // Each picture's SVG, kept to draw again beside its bitmap below.
      await page.evaluate(() => {
        (window as any).__svgs = Object.fromEntries(
          Array.from(
            document.querySelectorAll<HTMLImageElement>(".roster-looks img"),
            (img) => [img.dataset.thumb!, img.src],
          ),
        );
      });
      await page.evaluate(() => (window as any).__releaseIdle());

      // Painted in quiet moments, then shown in place.
      await expect
        .poll(
          async () =>
            (await thumbs(page)).filter((t) => t.src === "blob:").length,
          { timeout: 120_000 },
        )
        .toBe(svg.length);
      await expect
        .poll(async () => (await thumbs(page)).every((t) => t.ready))
        .toBe(true);
      await settle(page);
      const bitmaps = await thumbs(page);
      // Laid out exactly as the SVGs were, and never smaller than shown.
      expect(bitmaps.map((t) => t.box)).toEqual(svg.map((t) => t.box));
      for (const t of bitmaps) {
        expect(t.fit).toBe("contain");
        expect(t.tall).toBeGreaterThanOrEqual(t.needed);
      }
      const bitmapShot = await page.screenshot({ clip });
      // …with the bitmap's size against the size shown, in device pixels.
      const sizes = await page.evaluate(() =>
        Object.fromEntries(
          Array.from(
            document.querySelectorAll<HTMLImageElement>(".roster-looks img"),
            (img) => [
              img.dataset.thumb!,
              `${img.naturalWidth}px for ${Math.round(img.getBoundingClientRect().width * devicePixelRatio)}`,
            ],
          ),
        ),
      );
      // …and the bitmap's own pixels against its SVG drawn at that size on a
      // canvas: soft there, it was painted soft; sharp, it is shown soft.
      const drawn = await page.evaluate(async () => {
        const lap = (img: CanvasImageSource, w: number, h: number) => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d", { willReadFrequently: true })!;
          ctx.fillStyle = "#808080";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const d = ctx.getImageData(0, 0, w, h).data;
          const lum = (i: number) =>
            0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
          let sum = 0;
          for (let y = 1; y < h - 1; y++)
            for (let x = 1; x < w - 1; x++) {
              const i = y * w + x;
              sum += Math.abs(
                4 * lum(i) - lum(i - 1) - lum(i + 1) - lum(i - w) - lum(i + w),
              );
            }
          return sum / (w * h);
        };
        const svgs = (window as any).__svgs as Record<string, string>;
        const out: Record<string, string> = {};
        for (const img of document.querySelectorAll<HTMLImageElement>(
          ".roster-looks img",
        )) {
          const key = img.dataset.thumb!;
          const art = new Image();
          art.src = svgs[key];
          await art.decode();
          const { naturalWidth: w, naturalHeight: h } = img;
          out[key] = (lap(img, w, h) / lap(art, w, h)).toFixed(3);
        }
        return out;
      });
      const perTile: string[] = [];
      for (const [i, t] of tiles.entries())
        perTile.push(
          `${t.key} ${(sharpness(await page.screenshot({ clip: t.clip })) / tileSvg[i]!).toFixed(3)} (${sizes[t.key]}, painted ${drawn[t.key]}, at ${(t.clip.x * dpr).toFixed(2)},${(t.clip.y * dpr).toFixed(2)})`,
        );
      const movedBitmap = await shotsMoved();
      for (const [i, t] of moved.entries())
        perTile.push(
          `${t.key} moved up a row ${(movedBitmap[i]! / movedSvg[i]!).toFixed(3)}`,
        );
      console.log(perTile.join("\n"));
      // As sharp as the SVGs, and the same picture. In Poster (29 Nov 2026)
      // 1.5× bitmaps measured 1.004 and 0.998 of the SVGs here at 2× and 3×,
      // and 0.977 on CI's software renderer; bitmaps at their shown size
      // (1×) measured 0.967 and 0.970 here, which this still fails.
      expect(
        sharpness(bitmapShot) / sharpness(svgShot),
        `sharpness of each picture, bitmap over SVG: ${perTile.join(", ")}`,
      ).toBeGreaterThan(0.972);
      expect(differing(svgShot, bitmapShot, dpr - 1)).toBeLessThan(0.0012);

      // Built again (another tab and back), the screen takes the bitmaps at
      // once: already decoded, in the same task as the tap.
      await page.click('[data-ui-rtab="overview"]');
      const again = await page.evaluate(() => {
        document.querySelector<HTMLElement>('[data-ui-rtab="skins"]')!.click();
        return Array.from(
          document.querySelectorAll<HTMLImageElement>(".roster-looks img"),
          (img) =>
            `${img.getAttribute("src")!.slice(0, 5)}${img.complete ? "" : " loading"}`,
        );
      });
      expect(again).toEqual(svg.map(() => "blob:"));

      // The next fighter: its own Original look straight away, never the
      // last one's bitmap, checked in the frame the tap paints.
      const next = await page.evaluate(
        () =>
          new Promise<string>((resolve) => {
            document.querySelector<HTMLElement>(".roster-next")!.click();
            requestAnimationFrame(() => {
              const img = document.querySelector<HTMLImageElement>(
                ".roster-look:first-child img",
              )!;
              resolve(
                `${img.getAttribute("data-thumb")} ${img.getAttribute("src")!.slice(0, 5)}`,
              );
            });
          }),
      );
      expect(next).toMatch(/^look:(?!cindrake)[\w-]+ data:$/);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// A phone (a touch screen) keeps every picture as its SVG, which the browser
// paints on its own threads: drawing a bitmap rasterized it on the page's
// own thread, one frame of 650–830 ms per thumbnail on a 3× phone at 4× CPU,
// to save 15–30 ms when a screen was built again (Nov 2026).
test("a phone keeps its skin pictures as SVG: none drawn into bitmaps", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({
    viewport: { width: 956, height: 440 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    // The painter's work in a long frame: its own file's (the bitmap drawn
    // once the SVG decoded, its size observer). Not svg-raster.ts's: its
    // idle() wakes the screens' preload and the fighters' prepaint too, and
    // on CI those land in long frames (#591's first run).
    await page.addInitScript(() => {
      const w = window as any;
      w.__painter = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as any[])
          for (const s of e.scripts ?? [])
            if (/skin-thumbnails/.test(String(s.sourceURL ?? "")))
              w.__painter.push(
                `${s.invoker} ${s.sourceFunctionName} ${Math.round(s.duration)} ms`,
              );
      }).observe({ type: "long-animation-frame" });
    });
    const errors = await openLobby(page);
    const pictures = () =>
      page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLImageElement>("img.skin-thumb"),
          (el) =>
            `${el.getAttribute("src")!.slice(0, 5)}${el.complete && el.naturalWidth ? "" : " not shown"}`,
        ),
      );
    // The Shop's catalogue, then the Roster's looks: given the time a
    // computer takes to paint them (8 s each, at full speed).
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await page.click('[data-ui-section="skins"]');
    await expect(page.locator("img.skin-thumb").first()).toBeVisible();
    await page.waitForTimeout(8000);
    const shop = await pictures();
    expect(shop.length).toBeGreaterThan(5);
    expect(new Set(shop)).toEqual(new Set(["data:"]));
    await page
      .locator(".ui-panel-host:not([data-ui-parked]) [data-ui-close]")
      .first()
      .click();
    await page.click('.lobby-rail [data-lobby-action="fighters"]');
    await page.click('[data-roster-card="cindrake"]');
    await page.click("[data-roster-details]");
    await page.click('[data-ui-rtab="skins"]');
    await expect(page.locator(".roster-looks")).toBeVisible();
    await page.waitForTimeout(8000);
    const roster = await pictures();
    expect(roster.length).toBeGreaterThan(5);
    expect(new Set(roster)).toEqual(new Set(["data:"]));
    expect(await page.evaluate(() => (window as any).__painter)).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
