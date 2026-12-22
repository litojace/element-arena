// The two pictures the owner chooses from, laid out from what stand.ts and
// raid-shot.ts drew: the seven bosses today, and two directions for two.
//   npx tsx scripts/boss-redesign/sheets.ts <shots dir> <out dir>
// The shots dir holds views/<name>[-look].png (front, side, back) and
// raid/<boss>[-look].png (844 × 390 at 2x).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CAST, DIRECTIONS, type Direction } from "./sheet-words";
import { withPage } from "./browser";

const [, , shots, out] = process.argv;
const PAINTINGS = "apps/client/src/art/raid-splash";
const FONTS = {
  Anton: "apps/client/public/assets/fonts/anton-latin-400-normal.woff2",
  Archivo: "apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2",
};

const MIME: Record<string, string> = {
  png: "image/png",
  webp: "image/webp",
  woff2: "font/woff2",
};
const data = (file: string) =>
  `data:${MIME[file.split(".").pop()!]};base64,${readFileSync(resolve(file)).toString("base64")}`;
const painting = (boss: string) =>
  `<img class="painting" src="${data(`${PAINTINGS}/${boss}.webp`)}">`;
/** One of the three views on a stand's strip, or all three in a row. */
const view = (name: string, at: number, size = 300) =>
  `<i class="view" style="background-size:${size}% auto;background-image:url(${data(`${shots}/views/${name}.png`)});background-position:${((((at + 0.5) / 3) * size - 50) / (size - 100)) * 100}% 62%"></i>`;
/** The boss and its climbers, cut from the phone's screen at its own size. */
const raid = (name: string, x = 880, y = 290) =>
  `<i class="raid" style="background-image:url(${data(`${shots}/raid/${name}.png`)});background-position:calc(50% - ${x - 844}px) calc(50% - ${y - 390}px)"></i>`;

const STYLE = `
${Object.entries(FONTS)
  .map(
    ([name, file]) =>
      `@font-face{font-family:${name};src:url(${data(file)});font-weight:100 900}`,
  )
  .join("")}
*{box-sizing:border-box;margin:0}
body{background:#191521;color:#fdf3dc;font:500 21px/1.35 Archivo;padding:36px}
h1{font:400 50px/1.15 Anton;text-transform:uppercase}
h2{font:400 36px/1.15 Anton;text-transform:uppercase}
h3{font:700 23px/1.2 Archivo}
p.lead{margin:8px 0 26px;font-size:22px}
i{display:block;background-repeat:no-repeat}
.view{height:100%;background-color:#a9bacb}
.raid{height:100%}
.painting{display:block;width:100%;height:100%;object-fit:cover}
.grid{display:grid;gap:10px}
.head{font-weight:700;padding:6px 2px;align-self:end}
.words{padding:4px 0 24px}`;

async function save(name: string, width: number, body: string) {
  await withPage({ width, height: 900 }, async (page) => {
    await page.setContent(`<style>${STYLE}</style>${body}`);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  });
}

/** Both twins share a cell: one above the other. */
const views = (names: string[], at: number) =>
  names.length === 1
    ? view(names[0], at)
    : `<div style="display:grid;grid-template-columns:1fr 1fr;height:100%">${names.map((n) => view(n, at, 640)).join("")}</div>`;

await save(
  "1-cast-today",
  2060,
  `<h1>The seven raid bosses today</h1>
  <p class="lead">Front, side and back: the fight's own drawing, enlarged on a plain ground. In its raid: cut from a real raid at 844 × 390, at the phone's own pixels.</p>
  <div class="grid" style="grid-template-columns:450px repeat(3,300px) 580px">
  ${["The painting", "Front", "Side", "Back", "In its raid"].map((t) => `<div class="head">${t}</div>`).join("")}
  ${CAST.map(
    ({ boss, name, views: names, falls, raidAt }) =>
      `<div style="height:300px">${painting(boss)}</div>
      ${[0, 1, 2].map((at) => `<div style="height:300px">${views(names, at)}</div>`).join("")}
      <div style="height:300px">${raid(boss, ...(raidAt ?? []))}</div>
      <div class="words" style="grid-column:1/-1"><h3>${name}</h3>${falls}</div>`,
  ).join("")}</div>`,
);

const direction = (d: Direction) => `
  <h2>${d.name}</h2>
  <div class="grid" style="grid-template-columns:repeat(4,460px);margin:10px 0 44px">
  ${["The painting", "Today", "A · today's shape, brought up to the painting", "B · bolder"].map((t) => `<div class="head">${t}</div>`).join("")}
  <div style="height:380px">${painting(d.boss)}</div>
  ${["", "-a", "-b"].map((look) => `<div style="height:380px">${raid(d.boss + look, 880, 330)}</div>`).join("")}
  <div class="words" style="grid-row:span 3;padding-right:20px">${d.words.map((t) => `<p style="margin-bottom:18px">${t}</p>`).join("")}</div>
  ${[0, 1, 2].map((at) => ["", "-a", "-b"].map((look) => `<div style="height:400px;position:relative">${view(d.boss + look, at)}<b style="position:absolute;left:10px;top:8px;color:#191521">${["Front", "Side", "Back"][at]}</b></div>`).join("")).join("")}
  </div>`;
await save(
  "2-two-directions",
  1942,
  `<h1>Two directions, two bosses</h1>
  <p class="lead">Top row: a real raid at 844 × 390, at the phone's own pixels. Below: the same drawing enlarged on a plain ground. All drawn by the game.</p>
  ${DIRECTIONS.map(direction).join("")}`,
);
