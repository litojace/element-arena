// The four Voltkits to choose from, under today's 2D drawing: every view in the
// same camera and light.
//   node tools/sheet-designs.mjs <out.png>
// Needs reference/2d-*.png (tools/reference-2d.ts) and the designs built.
import { flat, launch, serve } from "./stills.mjs";

const [, , out] = process.argv;
const VIEWS = ["front", "quarter", "left", "back"];
const HEADS = ["FRONT", "THREE-QUARTER", "SIDE", "BACK"];
const ROWS = [
  ["1", "Mochi", "smooth, squishy vinyl", "mochi"],
  ["2", "Anime", "big blue eyes, soft tufts", "anime"],
  ["3", "Plush", "velvet fur, knit scarf", "plush"],
  ["4", "Little pilot", "big goggles, cape, grin", "pilot"],
];
const SIZE = 640;
const web = await serve(),
  browser = await launch();

/** One design's four stills, drawn at twice their size on the sheet. */
async function stills(design) {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log(`sheet, ${design}: page error:`, e.message));
  await page.goto(`${web.url}/studio.html?hero=${design}`);
  await page.waitForFunction("window.ready", null, { timeout: 60000 });
  const pics = await page.evaluate(
    ([views, size]) =>
      views.map((v) => {
        window.studio(v, "rest", 0, size, { zoom: 0.98, y: 0.8 });
        return document.querySelector("canvas").toDataURL("image/png");
      }),
    [VIEWS, SIZE * 2],
  );
  await page.close();
  return pics;
}
const pics = await Promise.all(ROWS.map(([, , , design]) => stills(design)));
// The game draws him from the front, the side and the back, never three-quarter.
const today = [flat("down"), null, flat("right"), flat("up")];
const cell = (src) => (src ? `<div class="c"><img src="${src}"></div>` : `<div class="c none">the 2D game has<br>no three-quarter view</div>`);
const row = (big, name, what, pics) => `<div class="n"><h2>${big}</h2><h3>${name}</h3>${what}</div>${pics.map(cell).join("")}`;
const css = `@font-face{font-family:Anton;src:url(${web.url}/fonts/anton-latin-400-normal.woff2)}@font-face{font-family:Archivo;src:url(${web.url}/fonts/archivo-latin-wght-normal.woff2);font-weight:100 900}
body{margin:0;background:#22303c;color:#fff6df;font:600 28px/1.25 Archivo,sans-serif;width:${330 + 4 * (SIZE + 10) + 40}px}
.g{display:grid;grid-template-columns:320px repeat(4,${SIZE}px);gap:10px;padding:20px}.c{height:${SIZE}px;overflow:hidden;background:#8fb0c9}
.c img{width:100%;height:100%;object-fit:cover;display:block}.none{display:grid;place-items:center;text-align:center;color:#22303c}
h2,h3{font-family:Anton;font-weight:400;margin:0}h2{font-size:190px;line-height:1.1}h3{font-size:52px;margin-bottom:8px}.h{text-align:center;font:40px Anton;letter-spacing:.03em}.n{align-self:center;padding-left:8px}`;
const page = await browser.newPage({ viewport: { width: 330 + 4 * (SIZE + 10) + 40, height: 900 } });
await page.goto(`${web.url}/studio.html?hero=mochi`);
await page.setContent(
  `<style>${css}</style><div class="g"><i></i>${HEADS.map((h) => `<div class="h">${h}</div>`).join("")}${row("2D", "Today's game", "", today)}${ROWS.map(([n, name, what], i) => row(n, name, what, pics[i])).join("")}</div>`,
);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
web.close();
