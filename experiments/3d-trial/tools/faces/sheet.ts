// A sheet of drawings, a cell each, as a see-through PNG.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

export type Box = readonly [x: number, y: number, halfWide: number, halfTall: number];
/** A cell whose drawing fills a circle of radius 100 round its middle. */
export const ROUND: Box = [0, 0, 104, 104];

export const cell = (inner: string, [x, y, w, h]: Box, size = 256) =>
  `<svg viewBox="${x - w} ${y - h} ${w * 2} ${h * 2}" width="${size}" height="${size}" preserveAspectRatio="none" style="display:block;overflow:hidden">${inner}</svg>`;

/** Writes cells, four to a row, to page/assets/<file>. */
export async function sheet(file: string, cells: string[], size = 256) {
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
  });
  const page = await browser.newPage({
    viewport: { width: size * 4, height: size * Math.ceil(cells.length / 4) },
  });
  await page.setContent(
    `<body style="margin:0;background:transparent"><div style="display:grid;grid-template-columns:repeat(4,${size}px)">${cells.join("")}</div>`,
  );
  const png = await page.screenshot({ omitBackground: true });
  writeFileSync(new URL(`../../page/assets/${file}`, import.meta.url), png);
  await browser.close();
}
