// The game's own Voltkit, front, side and back, as the reference the 3D model
// is checked against. Writes reference/2d-<view>.png and one sheet.
//   npx tsx experiments/3d-trial/tools/reference-2d.ts
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { creatureSvg } from "../../../apps/client/src/creature-design";

const out = new URL("../reference/", import.meta.url).pathname;
const views = ["down", "left", "right", "up"] as const;
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
const svgs = views.map((v) => creatureSvg("voltkit", v));
writeFileSync(`${out}voltkit-down.svg`, svgs[0]!);
writeFileSync(`${out}voltkit-left.svg`, svgs[1]!);
writeFileSync(`${out}voltkit-up.svg`, svgs[3]!);
await page.setContent(
  `<style>body{margin:0;background:#9fb4c8;display:flex}div{width:900px;height:900px}svg{width:100%;height:100%}</style>` +
    svgs.map((s, i) => `<div id="v${i}">${s}</div>`).join(""),
);
await page.setViewportSize({ width: 3600, height: 900 });
for (const [i, v] of views.entries())
  await page.locator(`#v${i}`).screenshot({ path: `${out}2d-${v}.png` });
await page.screenshot({ path: `${out}2d-sheet.png` });
await browser.close();
