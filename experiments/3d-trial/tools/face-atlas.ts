// Voltkit's eyes and mouths as one sheet of 256 px cells, 4 across and 2 down:
// the open eye and the smile are the game's own drawing (its SVG, in the head's
// units), the other moods are drawn round the same shapes.
//   npx tsx experiments/3d-trial/tools/face-atlas.ts
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const INK = "#64431b";
const eye = (iris = "#27a5c9", low = "#88cee1", glow = "") => `
  <ellipse cx="79" cy="93" rx="11.7" ry="13.42" fill="#1b1636" stroke="${INK}" stroke-width="1.7"/>
  <ellipse cx="79" cy="97.026" rx="8.658" ry="6.978" fill="${iris}" stroke="${INK}" stroke-width="1.5"/>
  <ellipse cx="79" cy="99.82" rx="6.58" ry="3.63" fill="${low}" opacity=".85"/>
  <ellipse cx="79" cy="95.95" rx="4.914" ry="5.368" fill="#1b1636" stroke="${INK}" stroke-width="1.5"/>${glow}
  <path d="M75.96 83.12Q77.013 87.917 81.81 88.97Q77.013 90.023 75.96 94.82Q74.907 90.023 70.11 88.97Q74.907 87.917 75.96 83.12Z" fill="#fff"/>
  <path d="M83.91 83.68Q84.3312 85.5988 86.25 86.02Q84.3312 86.4412 83.91 88.36Q83.4888 86.4412 81.57 86.02Q83.4888 85.5988 83.91 83.68Z" fill="#fff"/>
  <circle cx="83.21" cy="97.83" r="1.9" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
const stroke = (d: string, w = 2.9) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const EYES = [
  eye(),
  stroke("M70 97Q74 86.5 79 86.5Q84 86.5 88 97", 3.1), // happy
  stroke("M72 86L85 93.4L72 101", 3.1), // hurt: mirrored on the other eye by the page
  eye("#46e6ff", "#d9fdff", `<ellipse cx="79" cy="96.5" rx="2.6" ry="2.9" fill="#bff8ff"/>`), // charged
];
const cavity = (d: string, tongue: string) =>
  `<g><path d="${d}" fill="#4a1b1f" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>${tongue}</g>`;
const MOUTHS = [
  cavity(
    "M93.6 107.6Q100 109.2 106.4 107.6Q105.76 117 100 117.2Q94.24 117 93.6 107.6Z",
    `<ellipse cx="100" cy="114.5" rx="3.84" ry="2.4" fill="#ff7d9c"/>`,
  ),
  cavity(
    "M92.6 106.4Q100 104.6 107.4 106.4Q107 118 100 118Q93 118 92.6 106.4Z",
    `<ellipse cx="100" cy="115" rx="4.4" ry="2.7" fill="#ff7d9c"/>`,
  ), // a shout
  `<path d="M94 110.4Q100 107.8 106 110.4Q106.4 114.6 104.6 114.8Q100 113.2 95.4 114.8Q93.6 114.6 94 110.4Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`, // set teeth, one flat row
  cavity("M97 111.4Q97 108.8 100 108.8Q103 108.8 103 111.4Q103 114.6 100 114.6Q97 114.6 97 111.4Z", ""), // oh
];
const cell = (inner: string, cx: number, cy: number, hx: number, hy: number) =>
  `<svg viewBox="${cx - hx} ${cy - hy} ${hx * 2} ${hy * 2}" width="256" height="256" preserveAspectRatio="none" style="display:block;overflow:hidden">${inner}</svg>`;
const U = 0.0117; // one unit of the head's drawing, in the model's
const html = [
  ...EYES.map((e) => cell(e, 79, 93, 0.1474 / U, 0.1668 / U)),
  ...MOUTHS.map((m) => cell(m, 100, 111.4, 0.105 / U, 0.084 / U)),
].join("");
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
});
const page = await browser.newPage({ viewport: { width: 1024, height: 512 } });
await page.setContent(
  `<body style="margin:0;background:transparent"><div style="display:grid;grid-template-columns:repeat(4,256px)">${html}</div>`,
);
const png = await page.screenshot({ omitBackground: true });
writeFileSync(new URL("../page/assets/voltkit-face.png", import.meta.url), png);
await browser.close();
