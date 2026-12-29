// All four Voltkits to choose from, side by side on Lily Marsh, numbered: at the
// distance he is played from, and closer.
//   node tools/lineup.mjs <out.png>
import { launch, serve } from "./stills.mjs";

const [, , out] = process.argv;
const WIDTH = 2532, HEIGHT = 1170; // a phone's own pixels
const SHOTS = [
  ["AT PLAY DISTANCE", 1, 0],
  ["CLOSER, CAMERA LOWER", 2.1, 25],
];
const web = await serve(),
  browser = await launch();
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
page.on("pageerror", (e) => console.log("lineup, page error:", e.message));
await page.goto(`${web.url}/lineup.html`);
await page.waitForFunction("window.ready", null, { timeout: 90000 });
const pics = [];
for (const [label, ...from] of SHOTS)
  pics.push({
    label,
    ...(await page.evaluate(
      ([w, h, from]) => ({ feet: window.lineup(w, h, ...from), src: document.querySelector("canvas").toDataURL("image/png") }),
      [WIDTH, HEIGHT, from],
    )),
  });
const css = `@font-face{font-family:Anton;src:url(${web.url}/fonts/anton-latin-400-normal.woff2)}
body{margin:0;background:#22303c;color:#fff6df;font:64px Anton}.s{position:relative;height:${HEIGHT}px;margin-bottom:12px}.s img{display:block}
b{position:absolute;font-weight:400;text-shadow:0 0 14px #22303c,0 4px 0 #22303c,0 0 4px #22303c}.n{font-size:110px;line-height:1;transform:translateX(-50%)}.l{left:36px;top:20px}`;
await page.setContent(
  `<style>${css}</style>${pics
    .map(
      ({ label, src, feet }) =>
        `<div class="s"><img src="${src}"><b class="l">${label}</b>${feet.map((f, i) => `<b class="n" style="left:${f.x}px;top:${f.y}px">${i + 1}</b>`).join("")}</div>`,
    )
    .join("")}`,
);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
web.close();
