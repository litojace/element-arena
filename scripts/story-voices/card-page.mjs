/**
 * The listening clips' cards: a number, who speaks, a label, a still of the
 * film and the line, 1080 x 1350. Words for the owner are in Vietnamese.
 */
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const FONTS = new URL(
  "../../apps/client/src/themes/poster/fonts/",
  import.meta.url,
);
const data = (file, type) =>
  `data:${type};base64,${readFileSync(file).toString("base64")}`;
const face = (family, weight, subsets) =>
  subsets
    .map((subset) => {
      const name = family.toLowerCase();
      const file = new URL(`${name}-${subset}-${weight}-normal.woff2`, FONTS);
      const range =
        subset === "vietnamese"
          ? "unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB;"
          : "";
      return `@font-face{font-family:${family};font-weight:${weight};src:url(${data(file, "font/woff2")});${range}}`;
    })
    .join("");

/** Opens a page and hands back `draw(card, file)` and `close()`. */
export async function cardPainter() {
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM,
  });
  const page = await browser.newPage({
    viewport: { width: 1080, height: 1350 },
  });
  const draw = async ({ still, number, who, label, line }, file) => {
    await page.setContent(`<style>
        ${face("Oswald", 700, ["latin", "vietnamese"])}
        body{margin:0;width:1080px;height:1350px;overflow:hidden;background:#0b0b0d;color:#fff4d6;font-family:Oswald;font-weight:700}
        .still{position:absolute;inset:330px 0 0;background:url(${data(still, "image/png")}) 50% 62%/1080px auto}
        .top{position:absolute;inset:0 0 auto;height:330px;display:flex;align-items:center;gap:44px;padding:0 56px;box-sizing:border-box}
        .no{flex:none;width:210px;height:210px;display:grid;place-items:center;background:#fff4d6;color:#0b0b0d;font-size:168px;line-height:1}
        .who{font-size:84px;line-height:1.25;text-transform:uppercase}
        .label{font-size:46px;line-height:1.4}
        .line{position:absolute;inset:auto 0 44px;text-align:center;text-wrap:balance;font-size:60px;line-height:1.3;padding:0 50px;-webkit-text-stroke:12px #0b0b0d;paint-order:stroke fill}
      </style><div class="still"></div>
      <div class="top"><div class="no">${number}</div><div><div class="who">${who}</div><div class="label">${label}</div></div></div>
      <div class="line">${line}</div>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file });
  };
  return { draw, close: () => browser.close() };
}
