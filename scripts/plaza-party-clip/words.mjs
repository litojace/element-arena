// The film's words (scenes.json) as pictures to lay over it, in the game's own
// font: one a scene, clear where the phones are. node words.mjs <CLIP_OUT>
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

const at = (path) => new URL(path, import.meta.url);
const fonts = {
  latin:
    "../../apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2",
  vietnamese:
    "../../apps/client/src/themes/poster/fonts/archivo-vietnamese-wght-normal.woff2",
};
const font = (set) => readFileSync(at(fonts[set])).toString("base64");
const { phones, heard, scenes } = JSON.parse(readFileSync(at("scenes.json")));
const out = process.argv[2];
mkdirSync(`${out}/words`, { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const page = await browser.newPage({ viewport: { width: 1080, height: 2048 } });
for (const [i, scene] of scenes.entries()) {
  const bar = (who) =>
    `<p class="${who === scene.hear ? "on" : ""}">${phones[who]}${who === scene.hear ? ` · ${heard}` : ""}</p>`;
  await page.setContent(
    `<style>${["latin", "vietnamese"].map((s) => `@font-face{font-family:A;src:url(data:font/woff2;base64,${font(s)});font-weight:100 900;unicode-range:${s === "latin" ? "U+0-FF,U+2000-206F" : "U+100-1EF,U+300-36F,U+1EA0-1EF9,U+20AB"}}`).join("")}
    *{box-sizing:border-box;margin:0}body{width:1080px;font-family:A;color:#f4ead8}
    h1{height:92px;display:grid;place-items:center;font-size:36px;font-weight:800;background:#0d0d0f}
    p{height:44px;margin-bottom:608px;padding:0 24px;line-height:44px;font-size:26px;font-weight:700;background:#0d0d0f;color:#a8a196}
    p.on{background:#f4ead8;color:#0d0d0f}</style><h1>${scene.words}</h1>${Object.keys(phones).map(bar).join("")}`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `${out}/words/${i}.png`,
    omitBackground: true,
  });
}
await browser.close();
