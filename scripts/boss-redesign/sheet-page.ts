// What every picture for the owner shares: its fonts, its look, how it is saved.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { withPage } from "./browser";

const FONTS = {
  Anton: "apps/client/public/assets/fonts/anton-latin-400-normal.woff2",
  Archivo: "apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2",
};

const MIME: Record<string, string> = {
  png: "image/png",
  webp: "image/webp",
  woff2: "font/woff2",
};
/** A file, inside the page itself. */
export const data = (file: string) =>
  `data:${MIME[file.split(".").pop()!]};base64,${readFileSync(resolve(file)).toString("base64")}`;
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

/** Lay out `body` under the shared look (`more`: this sheet's own) and save it. */
export async function saveSheet(
  file: string,
  width: number,
  body: string,
  more = "",
) {
  await withPage({ width, height: 900 }, async (page) => {
    await page.setContent(`<style>${STYLE}${more}</style>${body}`);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.screenshot({ path: file, fullPage: true });
  });
}
