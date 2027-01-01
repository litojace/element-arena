/**
 * One contact sheet per device: the ten shots in upload order, numbered, on
 * one picture to judge the set at a glance. Run after the shots:
 *
 *   npx tsx scripts/app-store/contact-sheet.ts
 *
 * Sheets go to app-store-screenshots/contact-<device>.jpg.
 */
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { OUT } from "./out";
import { DEVICES } from "./scenes";
import { SHOTS } from "./strip";

const COLUMNS = 2;
const SHOT_WIDTH = 1200;
const GAP = 16;

async function main() {
  const wanted = process.env.DEVICES?.split(",") ?? [
    "iphone-medium",
    "ipad-13",
  ];
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  );
  try {
    for (const device of DEVICES.filter((d) => wanted.includes(d.name))) {
      const shots = SHOTS.map((s, i) => {
        const src = readFileSync(
          `${OUT}/${device.name}/${i + 1}-${s.scene}.jpg`,
        ).toString("base64");
        return `<figure><img src="data:image/jpeg;base64,${src}"><figcaption>${i + 1} · ${s.scene}</figcaption></figure>`;
      });
      const tab = await browser.newPage({
        viewport: {
          width: COLUMNS * SHOT_WIDTH + (COLUMNS + 1) * GAP,
          height: 900,
        },
      });
      await tab.setContent(
        `<style>body{margin:0;padding:${GAP}px;background:#222;display:grid;grid-template-columns:repeat(${COLUMNS},${SHOT_WIDTH}px);gap:${GAP}px}figure{margin:0}img{display:block;width:100%}figcaption{font:22px sans-serif;color:#fff;padding-top:6px}</style>${shots.join("")}`,
      );
      const file = `${OUT}/contact-${device.name}.jpg`;
      await tab.screenshot({
        path: file,
        type: "jpeg",
        quality: 88,
        fullPage: true,
      });
      console.log(file);
      await tab.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
