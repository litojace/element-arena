// The design sheets: each option from the front, the side and the back, at
// each growth stage, big (about 3x a contact sheet) and at battle size.
//
//   npx tsx scripts/story/fawnfare/sheet.ts <outDir>
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { fawnSvg } from "./fawnfare";
import { OPTIONS, type OptionId } from "./options";
import type { Stage, View } from "./anatomy";

const [, , outDir = "out"] = process.argv;
mkdirSync(outDir, { recursive: true });
const VIEWS: View[] = ["down", "left", "up"];
const STAGES: Stage[] = ["newborn", "tuned", "grown"];
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const id of Object.keys(OPTIONS) as OptionId[]) {
  const o = OPTIONS[id];
  const rows = STAGES.map(
    (stage) =>
      `<div class="row"><div class="lab">${stage}</div>${VIEWS.map(
        (v) => `<div class="v ${stage}">${fawnSvg(id, stage, v)}</div>`,
      ).join("")}</div>`,
  ).join("");
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#c9d4df;font:14px/1.2 sans-serif;color:#123}
    h1{margin:0;padding:6px 10px;background:#234;color:#fff;font-size:16px}
    .row{display:flex;align-items:flex-end;gap:6px;padding:6px;border-bottom:1px solid #9ab}
    .lab{width:70px;font-weight:700}
    .v svg{width:360px;height:364px;display:block}
    .v.grown svg{width:360px;height:408px}
  </style><h1>${o.letter} · ${o.name}</h1>${rows}`;
  await page.setContent(html);
  await page.screenshot({
    path: `${outDir}/${o.letter}-${id}.png`,
    fullPage: true,
  });
  console.log("wrote", id);
}
await browser.close();
