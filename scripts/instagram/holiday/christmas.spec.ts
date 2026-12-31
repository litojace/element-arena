// The Christmas picture (christmas-scene.ts paints it in the harness's page),
// its words laid over it in the theme's fonts, checked for font fallback,
// then saved as apps/site/social/32-christmas-story.jpg (9:16; the Reel's
// cover too). OUT=<folder> writes elsewhere.
import { test } from "@playwright/test";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const OUT = process.env.OUT ?? path.join(ROOT, "apps/site/social");
const b64 = (p: string) => readFileSync(path.join(ROOT, p)).toString("base64");

test("paint the Christmas picture", async ({ page }) => {
  await page.setViewportSize({ width: 1080, height: 1920 });
  await page.goto("/");
  const layers = await page.evaluate(
    async (src) => {
      const m = await import(/* @vite-ignore */ `/@fs${src}`);
      return m.paintChristmas();
    },
    path.join(HERE, "christmas-scene.ts"),
  );
  const flat = layers.find((l: { name: string }) => l.name === "flat").png;
  if (process.env.LAYERS) {
    // The painted-once parts, for a film built on this scene.
    const parts = await page.evaluate(
      async (src) => {
        const m = await import(/* @vite-ignore */ `/@fs${src}`);
        return m.exportLayers();
      },
      path.join(HERE, "christmas-scene.ts"),
    );
    const dir = path.join(OUT, "christmas-layers");
    mkdirSync(dir, { recursive: true });
    const index: Record<string, unknown> = {};
    for (const { name, png, ...where } of parts) {
      writeFileSync(
        path.join(dir, `${name}.png`),
        Buffer.from(png.split(",")[1], "base64"),
      );
      index[name] = where;
    }
    writeFileSync(
      path.join(dir, "layers.json"),
      JSON.stringify(index, null, 2) + "\n",
    );
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(
    path.join(OUT, ".christmas-flat.png"),
    Buffer.from(flat.split(",")[1], "base64"),
  );
  const icon = b64("apps/client/public/icons/arena-512.png");
  await page.setContent(`<!doctype html><html><head><style>
  @font-face { font-family: Anton; src: url(data:font/woff2;base64,${b64("apps/client/public/assets/fonts/anton-latin-400-normal.woff2")}); }
  @font-face { font-family: Anton; src: url(data:font/woff2;base64,${b64("apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2")}); unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }
  html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }
  .bg { position: absolute; inset: 0; }
  .title { position: absolute; left: 0; right: 0; top: 268px; text-align: center; font: 400 118px/1.1 Anton;
    text-transform: uppercase; letter-spacing: .015em; color: #fff3dc;
    text-shadow: 0 5px 0 #6b3a2a, 0 0 34px rgba(255, 196, 110, .55), 0 0 80px rgba(255, 170, 80, .35); }
  #snowcap { position: absolute; left: 0; top: 0; pointer-events: none; }
  .logo { position: absolute; left: 50%; top: 420px; transform: translateX(-50%) skewX(-10deg);
    background: #17131d; padding: 6px 16px 6px 9px; box-shadow: 5px 5px 0 rgba(0,0,0,.35); }
  .logo span { display: flex; align-items: center; gap: 10px; transform: skewX(10deg); font: 400 30px/1 Anton; text-transform: uppercase; letter-spacing: .02em; color: #fff; }
  .logo img { width: 38px; height: 38px; border: 2px solid #fff; }
  .logo b { font-weight: 400; color: #ffd65b; margin-left: -10px; }
  </style></head><body>
  <img class="bg" src="${flat}">
  <div class="title" id="title">Merry Christmas</div>
  <canvas id="snowcap" width="1080" height="1920"></canvas>
  <div class="logo"><span><img src="data:image/png;base64,${icon}">Tussle<b>Tails</b></span></div>
  </body></html>`);
  await page.evaluate(() => document.fonts.ready);
  // Snow resting on the tops of the letters: the title drawn again in a
  // canvas where the page drew it, and a lump of snow on each top edge.
  await page.evaluate(() => {
    const el = document.getElementById("title")!;
    const cs = getComputedStyle(el);
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    const c = document.getElementById("snowcap") as HTMLCanvasElement;
    const m = document.createElement("canvas");
    m.width = 1080;
    m.height = 1920;
    const t = m.getContext("2d")!;
    t.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    (t as unknown as { letterSpacing: string }).letterSpacing =
      cs.letterSpacing;
    t.textBaseline = "alphabetic";
    const text = el.textContent!.toUpperCase();
    const mt = t.measureText(text);
    const base =
      r.top +
      (r.height + mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2;
    t.fillStyle = "#000";
    t.fillText(text, r.left, base);
    const a = t.getImageData(0, 0, 1080, 1920).data;
    const g = c.getContext("2d")!;
    const solid = (x: number, y: number) => a[(y * 1080 + x) * 4 + 3] > 128;
    for (let x = Math.floor(r.left); x < r.right; x += 2)
      for (let y = Math.floor(r.top) - 4; y < r.bottom; y++)
        if (solid(x, y) && !solid(x, y - 6)) {
          const th = 7 + 3 * Math.sin(x * 0.17);
          const gr = g.createLinearGradient(0, y - th * 0.6, 0, y + th * 0.5);
          gr.addColorStop(0, "#ffffff");
          gr.addColorStop(1, "#d6e2f6");
          g.fillStyle = gr;
          g.beginPath();
          g.ellipse(x, y - th * 0.15, 2.8, th * 0.55, 0, 0, Math.PI * 2);
          g.fill();
          y += 10;
        }
  });
  await assertNoFontFallback(page as never, "32-christmas-story");
  await page.screenshot({
    path: path.join(OUT, "32-christmas-story.jpg"),
    type: "jpeg",
    quality: 92,
  });
  if (!process.env.REEL) return;
  // The Reel: the same words (checked above) as a picture over the frames.
  await page.evaluate(() => {
    (document.querySelector(".bg") as HTMLElement).style.display = "none";
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  });
  const words = (
    await page.screenshot({ omitBackground: true, type: "png" })
  ).toString("base64");
  await page.goto("/");
  const dir = path.join(OUT, ".christmas-frames");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const fps = 30;
  const total = 10 * fps;
  for (let from = 0; from < total; from += 20) {
    const frames: string[] = await page.evaluate(
      async ({ src, from, fps, words }) => {
        const m = await import(/* @vite-ignore */ `/@fs${src}`);
        return m.reelFrames(from, 20, fps, "data:image/png;base64," + words);
      },
      { src: path.join(HERE, "christmas-scene.ts"), from, fps, words },
    );
    frames.forEach((f, k) =>
      writeFileSync(
        path.join(dir, `${String(from + k).padStart(4, "0")}.jpg`),
        Buffer.from(f.split(",")[1], "base64"),
      ),
    );
  }
});
