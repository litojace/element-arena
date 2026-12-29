// One hero turned right round, every 15 degrees, level and from the play
// camera's height, to look for an angle where something bulges, floats or is cut.
//   node tools/turn.mjs <out.png> <hero> [clip:seconds] [cell size]
import { launch, serve } from "./stills.mjs";

const [, , out, hero, moment = "rest:0", cell = "400"] = process.argv;
if (!out || !hero)
  throw new Error(
    "turn: say where to write and which hero, e.g. turn.mjs out/turn.png anime",
  );
const [clip, at] = moment.split(":");
const COLUMNS = 8;
const PITCHES = [
  ["LEVEL", 0, 0.8],
  ["PLAY CAMERA'S HEIGHT", 42, 0.72],
];
const YAWS = Array.from({ length: 24 }, (_, i) => i * 15 - 180);

const web = await serve(),
  browser = await launch();
const page = await browser.newPage({
  viewport: { width: COLUMNS * +cell, height: 900 },
});
page.on("pageerror", (e) =>
  console.log(`turn, ${hero}: page error:`, e.message),
);
await page.goto(`${web.url}/studio.html?hero=${hero}`);
await page.waitForFunction("window.ready", null, { timeout: 60000 });
const turn = (pitch, y) =>
  page.evaluate(
    ([yaws, pitch, y, clip, at, size]) =>
      yaws.map((yaw) => {
        window.studio(`${yaw},${pitch}`, clip, at, size, { zoom: 0.98, y });
        return document.querySelector("canvas").toDataURL("image/png");
      }),
    [YAWS, pitch, y, clip, +at, +cell],
  );
const parts = [];
for (const [name, pitch, y] of PITCHES) {
  const pics = await turn(pitch, y);
  const cells = pics
    .map((src, i) => `<div><img src="${src}"><b>${YAWS[i]}°</b></div>`)
    .join("");
  parts.push(`<h2>${name}</h2><div class="g">${cells}</div>`);
}
await page.setContent(`<style>@font-face{font-family:Anton;src:url(${web.url}/fonts/anton-latin-400-normal.woff2)}
body{margin:0;background:#22303c;color:#fff6df;font-family:Anton}h2{font-size:38px;font-weight:400;margin:0;padding:10px 16px}
.g{display:grid;grid-template-columns:repeat(${COLUMNS},1fr);gap:4px}.g div{position:relative}img{width:100%;display:block}b{position:absolute;left:10px;top:6px;font-weight:400;font-size:24px;color:#22303c}</style>${parts.join("")}`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
web.close();
