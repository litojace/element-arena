/**
 * The cast sheet: every champion and pet of the App Store set cropped alone
 * from the finished shots and enlarged with nearest-neighbour, one sheet per
 * device, to look at each figure's pose, props, ears, tails and edges
 * (docs/app-store-screenshots.md, "Checking the cast"). Run after the shots:
 *
 *   npx tsx scripts/app-store/cast-sheet.ts
 *
 * It lays every shot out again (compose.ts, no browser game) to learn where
 * each figure stands, then crops it from app-store-screenshots/<device>/.
 * Sheets go to app-store-screenshots/cast-<device>.png.
 */
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { SHOTS, page } from "./compose";
import { CAST_LOG } from "./figures";
import { DEVICES } from "./scenes";

const OUT = "app-store-screenshots";
/** Each crop's height on the sheet, px; enlarged up to this scale, never down past 1. */
const TILE = 420;
const MAX_SCALE = 4;

async function main() {
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  );
  const wanted = process.env.DEVICES?.split(",") ?? [
    "iphone-medium",
    "ipad-13",
  ];
  for (const device of DEVICES.filter((d) => wanted.includes(d.name))) {
    const [width, height] = [
      device.viewport.width * device.scale,
      device.viewport.height * device.scale,
    ];
    const ctx = {
      width,
      height,
      u: height / 100,
      ipad: width / height < 1.6,
      count: SHOTS.length,
    };
    SHOTS.forEach((_, index) => page({ ...ctx, index, shot: "" }));
    const cast = CAST_LOG.get(`${width}x${height}`) ?? [];
    const shots = SHOTS.map(
      (s, i) =>
        `data:image/jpeg;base64,${readFileSync(`${OUT}/${device.name}/${i + 1}-${s.scene}.jpg`).toString("base64")}`,
    );
    const tab = await browser.newPage({
      viewport: { width: 1600, height: 900 },
    });
    await tab.setContent("<body style='margin:0;background:#222'></body>");
    const png = await tab.evaluate(
      async ({ cast, shots, TILE, MAX_SCALE }) => {
        const images = await Promise.all(
          shots.map(
            (src) =>
              new Promise<HTMLImageElement>((ok) => {
                const im = new Image();
                im.onload = () => ok(im);
                im.src = src;
              }),
          ),
        );
        const cols = 6;
        const cell = TILE + 16;
        const sheet = document.createElement("canvas");
        sheet.width = cols * cell;
        sheet.height = Math.ceil(cast.length / cols) * (cell + 22);
        const g = sheet.getContext("2d")!;
        g.fillStyle = "#222";
        g.fillRect(0, 0, sheet.width, sheet.height);
        g.imageSmoothingEnabled = false;
        cast.forEach((f, i) => {
          const im = images[f.shot - 1];
          const x0 = Math.max(0, f.x0);
          const y0 = Math.max(0, f.y0);
          const w = Math.min(im.width, f.x1) - x0;
          const h = Math.min(im.height, f.y1) - y0;
          // Enlarged (nearest-neighbour) up to MAX_SCALE; a figure bigger
          // than a tile is shrunk to fit it instead (smoothed).
          const k = Math.min(MAX_SCALE, TILE / Math.max(w, h));
          const cx = (i % cols) * cell + 8;
          const cy = Math.floor(i / cols) * (cell + 22) + 8;
          g.imageSmoothingEnabled = k < 1;
          g.drawImage(im, x0, y0, w, h, cx, cy, w * k, h * k);
          g.fillStyle = "#fff";
          g.font = "14px monospace";
          g.fillText(
            `${f.shot}: ${f.id} · ${f.act} · ${k.toFixed(1)}x`,
            cx,
            cy + cell + 8,
          );
        });
        return sheet.toDataURL("image/png");
      },
      { cast, shots, TILE, MAX_SCALE },
    );
    const file = `${OUT}/cast-${device.name}.png`;
    const { writeFileSync } = await import("node:fs");
    writeFileSync(file, Buffer.from(png.split(",")[1], "base64"));
    console.log(`${file}: ${cast.length} figures`);
    await tab.close();
  }
  await browser.close();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
