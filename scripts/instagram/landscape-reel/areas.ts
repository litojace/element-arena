/**
 * Draws a still of the wide picture as the phone shows it, upright, and as
 * the viewer sees it with the phone turned, with what Instagram lays over it
 * marked (plan.ts COVERED). For judging the layout only.
 *
 *   npx tsx scripts/instagram/landscape-reel/areas.ts <wide.png> <out.png>
 */
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { FONT_FACES } from "../../app-store/fonts";
import { ADS_FOOT, COVERED, LAID, TRIM, UPRIGHT, WIDE, turned } from "./plan";

const [still, out] = process.argv.slice(2);
const src = `data:image/png;base64,${readFileSync(still).toString("base64")}`;
const LABELS = {
  header: "Header",
  caption: "Name, caption, sound",
  buttons: "Like, comment, share",
} as const;
const marks = Object.entries(COVERED)
  .map(([what, box]) => {
    const { x, y, width, height } = turned(box);
    const tall = height > width * 2;
    return `<div class="mark" style="left:${x}px;top:${y}px;width:${width}px;height:${height}px"><span${tall ? ' style="writing-mode:vertical-rl"' : ""}>${LABELS[what as keyof typeof LABELS]}</span></div>`;
  })
  .join("");
const line = (style: string, text: string) =>
  `<div class="line" style="${style}"><span>${text}</span></div>`;
const picture = `<div class="picture"><img src="${src}">${marks}
  ${line(`left:${WIDE.width - ADS_FOOT}px;top:0;bottom:0;width:0`, "35 %: the advice for ads")}
  ${line(`top:${TRIM}px;left:0;right:0;height:0`, "")}${line(`bottom:${TRIM}px;left:0;right:0;height:0`, "")}</div>`;
const gap = 60;
const page = { width: UPRIGHT.width + WIDE.width + 3 * gap, height: 2100 };
const html = `<!doctype html><meta charset="utf-8"><style>${FONT_FACES}
body { margin:0; background:#ddd; font:800 40px Archivo; color:#111; }
.at { position:absolute; }
.picture { position:relative; width:${WIDE.width}px; height:${WIDE.height}px; transform-origin:0 0; }
.picture img { display:block; }
.mark { position:absolute; background:rgba(0,90,255,.42); outline:5px dashed #fff; outline-offset:-5px; display:flex; align-items:center; justify-content:center; color:#fff; text-shadow:0 0 8px #000, 0 0 3px #000; }
.line { position:absolute; border:3px dashed #fff; }
.line span { position:absolute; right:12px; bottom:14px; white-space:nowrap; color:#fff; text-shadow:0 0 8px #000, 0 0 3px #000; font-size:32px; }
</style>
<div class="at" style="left:${gap}px;top:30px">On the phone, upright</div>
<div class="at" style="left:${gap}px;top:110px;width:${UPRIGHT.width}px;height:${UPRIGHT.height}px"><div style="position:absolute;left:${UPRIGHT.width}px;top:0;transform-origin:0 0;transform:rotate(${LAID}deg)">${picture}</div></div>
<div class="at" style="left:${UPRIGHT.width + 2 * gap}px;top:30px">With the phone turned (its top to the left)</div>
<div class="at" style="left:${UPRIGHT.width + 2 * gap}px;top:110px">${picture}</div>`;
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const p = await browser.newPage({ viewport: page });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out });
} finally {
  await browser.close();
}
