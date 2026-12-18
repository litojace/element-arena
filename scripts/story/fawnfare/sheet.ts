// The design sheets: each option from the front, the side and the back, at
// each growth stage, big (about 3x a contact sheet) and at battle size.
//
//   npx tsx scripts/story/fawnfare/sheet.ts <outDir>
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { fawnSvg } from "./fawnfare";
import { OPTIONS, type OptionId } from "./options";
import type { Stage, View } from "./anatomy";
import { EXPRESSIONS } from "./face";

const [, , outDir = "out"] = process.argv;
mkdirSync(outDir, { recursive: true });
const VIEWS: View[] = ["down", "left", "up"];
const STAGES: Stage[] = ["newborn", "tuned", "grown"];
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({
  deviceScaleFactor: 1,
  viewport: { width: 1280, height: 100 },
});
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
  // Its faces, for the motion comics and the rig: every expression from the
  // front and the side, head and shoulders, newborn.
  const faces = (["down", "left"] as View[])
    .map(
      (v) =>
        `<div class="row">${EXPRESSIONS.map(
          (e) =>
            `<figure><div class="f">${fawnSvg(id, "newborn", v, { expression: e, viewBox: v === "down" ? "28 22 144 118" : "8 22 144 118", prefix: `face-${id}-${v}-${e}` })}</div><figcaption>${e}</figcaption></figure>`,
        ).join("")}</div>`,
    )
    .join("");
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#c9d4df;font:14px/1.2 sans-serif;color:#123;width:max-content}
    h1{margin:0;padding:6px 10px;background:#234;color:#fff;font-size:16px}
    .row{display:flex;gap:4px;padding:6px}
    figure{margin:0}.f svg{width:176px;height:144px;display:block;background:#d4dde7}
    figcaption{text-align:center;padding:3px;font-weight:700}
  </style><h1>${o.letter} · ${o.name} · expressions (newborn)</h1>${faces}`);
  await page.screenshot({
    path: `${outDir}/${o.letter}-${id}-faces.png`,
    fullPage: true,
  });
  console.log("wrote", id);
}
await browser.close();
