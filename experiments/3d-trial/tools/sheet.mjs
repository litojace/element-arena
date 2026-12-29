// The design sheet: the 2D drawing, version A and version B beside each other.
//   node tools/sheet.mjs <out.png> [action.png]
// Needs reference/2d-*.png (tools/reference-2d.ts) and both versions built.
import { readFileSync } from "node:fs";
import { launch, serve } from "./stills.mjs";

const [, , out, action] = process.argv;
const VIEWS = ["front", "quarter", "left", "back"];
const NAMES = ["FRONT", "THREE-QUARTER", "SIDE", "BACK"];
const web = await serve(),
  browser = await launch();
const uri = (f) =>
  `data:image/png;base64,${readFileSync(f).toString("base64")}`;
const flat = (v) => uri(new URL(`../reference/2d-${v}.png`, import.meta.url));

/** The studio's stills of one version, four views at rest in its idle. */
async function row(hero) {
  const page = await browser.newPage();
  await page.goto(`${web.url}/studio.html?hero=${hero}`);
  await page.waitForFunction("window.ready", null, { timeout: 60000 });
  const pics = await page.evaluate(
    ([views, zoom, y]) =>
      views.map((v) => {
        window.studio(v, "idle", 0.5, 900, { zoom, y });
        return document.querySelector("canvas").toDataURL("image/png");
      }),
    [VIEWS, 0.98, 0.79],
  );
  await page.close();
  return pics;
}
const [a, b] = await Promise.all([row("a"), row("b")]);
// The game draws him from the front, the side and the back, never three-quarter.
const d2 = [flat("down"), null, flat("right"), flat("up")];
const cell = (src) =>
  src
    ? `<div class="c"><img src="${src}"></div>`
    : `<div class="c none">the 2D game has<br>no three-quarter view</div>`;
const lines = [
  ["2D", "today's game", d2],
  ["A", "2D copied into 3D", a],
  ["B", "his own 3D design", b],
];
const css = `@font-face{font-family:Anton;src:url(${web.url}/fonts/anton-latin-400-normal.woff2)}@font-face{font-family:Archivo;src:url(${web.url}/fonts/archivo-latin-wght-normal.woff2);font-weight:100 900}
body{margin:0;background:#22303c;color:#fff6df;font:600 26px Archivo,sans-serif;width:1900px}
.g{display:grid;grid-template-columns:200px repeat(4,1fr);gap:8px;padding:16px}.c{aspect-ratio:1;overflow:hidden;background:#8fb0c9}
.c img{width:100%;height:100%;object-fit:cover;display:block}.none{display:grid;place-items:center;text-align:center;color:#22303c}
h2{font:64px Anton;margin:0}.h{align-self:end;text-align:center;letter-spacing:.04em}.n{align-self:center}
.act{position:relative;margin:0 16px 16px}.act img{width:100%;display:block}.act b{position:absolute;left:18px;top:12px;font:44px Anton;text-shadow:0 0 6px #22303c,0 2px 0 #22303c}`;
const page = await browser.newPage({ viewport: { width: 1900, height: 800 } });
await page.goto(`${web.url}/studio.html?hero=b`);
await page.setContent(
  `<style>${css}</style><div class="g"><i></i>${NAMES.map((n) => `<div class="h">${n}</div>`).join("")}${lines
    .map(
      ([n, what, pics]) =>
        `<div class="n"><h2>${n}</h2>${what}</div>${pics.map(cell).join("")}`,
    )
    .join(
      "",
    )}</div>${action ? `<div class="act"><b>B IN THE COURT'S LIGHT</b><img src="${uri(action)}"></div>` : ""}`,
);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
web.close();
