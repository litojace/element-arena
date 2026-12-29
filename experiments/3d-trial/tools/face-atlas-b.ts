// Version B's eyes and mouths: 256 px cells, 4 across; the right eye, the left
// eye, the mouths. Every cell is drawn in a circle of radius 100 round its middle.
//   npx tsx experiments/3d-trial/tools/face-atlas-b.ts
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const LASH = "#3b1f14";
const WHITE =
  "M-80 6C-78 -34 -44 -66 2 -66C46 -66 76 -40 80 -6C82 34 50 80 4 82C-44 84 -78 48 -80 6Z";
// The upper lash: thin at the nose, heavy over the pupil, a short flick outside.
const UPPER =
  "M-88 14C-88 -30 -52 -72 4 -80C48 -86 76 -70 90 -44L98 -52L92 -14C90 -22 86 -26 80 -28C66 -48 42 -56 4 -54C-40 -50 -72 -28 -88 14Z";
// The four-pointed sparkle his eyes have in the 2D game.
const SPARK = "M0 -31Q5 -8 26 0Q5 8 0 31Q-5 8 -26 0Q-5 -8 0 -31Z";
const LOWER = "M-60 62Q-6 100 58 60Q8 88 -60 62Z";
const FOLD = "M-54 -76Q-10 -101 46 -95";

/** One open eye; side 1 is his right as we see it on our right. The light stays on one side for both. */
function eye(
  side: 1 | -1,
  o: { iris?: [string, string, string]; pupil?: string; glow?: boolean } = {},
) {
  const [top, mid, low] = o.iris ?? ["#0b3f5e", "#1d9dc4", "#86f4ff"];
  const id = `${side > 0 ? "r" : "l"}${o.glow ? "g" : ""}`;
  const rays = Array.from({ length: 22 }, (_, i) => {
    const a = Math.PI * (0.06 + (0.88 * i) / 21),
      long = i % 2 ? 47 : 41;
    return `<path d="M${Math.cos(a) * 27} ${10 + Math.sin(a) * 33}L${Math.cos(a) * long} ${10 + Math.sin(a) * long * 1.16}" stroke="#d6fcff" stroke-width="${i % 3 ? 1.6 : 2.6}" opacity=".5"/>`;
  }).join("");
  return `<defs>
    <linearGradient id="i${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".08" stop-color="${top}"/><stop offset=".5" stop-color="${mid}"/><stop offset=".95" stop-color="${low}"/></linearGradient>
    <linearGradient id="w${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#b9b6d6"/><stop offset=".45" stop-color="#f4f3fa"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <clipPath id="c${id}"><path d="${WHITE}"/></clipPath></defs>
  <g transform="scale(${side} 1)">
    <path d="${WHITE}" fill="url(#w${id})"/>
    <g clip-path="url(#c${id})"><g transform="translate(-6 0)">
      <ellipse cx="0" cy="8" rx="62" ry="72" fill="#0a2c44"/>
      <ellipse cx="0" cy="9" rx="56" ry="66" fill="url(#i${id})"/>${rays}
      <ellipse cx="0" cy="8" rx="25" ry="32" fill="${o.pupil ?? "#0a1c33"}"/>
      <ellipse cx="0" cy="54" rx="29" ry="11" fill="#e4ffff" opacity=".6"/></g>
      <path d="M-90 -80H100V-40Q40 -52 0 -44Q-50 -36 -90 0Z" fill="#2c1b44" opacity=".34"/></g>
    <path d="${WHITE}" fill="none" stroke="${LASH}" stroke-width="6" opacity=".8"/>
    <path d="${LOWER}" fill="${LASH}" opacity=".85"/>
    <path d="${UPPER}" fill="${LASH}"/>
    <path d="${FOLD}" fill="none" stroke="#a45a22" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>
  <path transform="translate(${-6 * side - 20} -22)" d="${SPARK}" fill="#fff"/>
  <circle cx="${-6 * side + 23}" cy="33" r="8.5" fill="#fff"/><circle cx="${-6 * side + 5}" cy="-37" r="5" fill="#fff" opacity=".9"/>`;
}
const line = (d: string, w = 13) =>
  `<path d="${d}" fill="none" stroke="${LASH}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const flip = (side: number, inner: string) =>
  `<g transform="scale(${side} 1)">${inner}</g>`;
const eyes = (side: 1 | -1) => [
  eye(side),
  flip(side, line("M-70 26Q-40 -36 6 -36Q52 -36 76 14M76 14L88 4", 15)), // happy
  flip(side, line("M62 -44L-34 6L58 46", 14)), // hurt
  eye(side, {
    iris: ["#1489b8", "#52e6ff", "#f2ffff"],
    pupil: "#d9fdff",
    glow: true,
  }), // charged
];
const LIP = "#5b2a20";
// The line under the nose, then the open mouth, a little higher on one side: cheeky.
const philtrum = `<path d="M0 -92V-58" stroke="${LIP}" stroke-width="7" stroke-linecap="round"/>`;
const cavity = (
  d: string,
  tongue: string,
  id: string,
) => `<clipPath id="m${id}"><path d="${d}"/></clipPath>
  <path d="${d}" fill="#6b1f2c"/><g clip-path="url(#m${id})">${tongue}</g><path d="${d}" fill="none" stroke="${LIP}" stroke-width="7" stroke-linejoin="round"/>`;
const tongue = (y: number) =>
  `<ellipse cx="4" cy="${y}" rx="34" ry="22" fill="#ff8c93"/><path d="M4 ${y - 14}V${y + 2}" stroke="#e0636f" stroke-width="5" stroke-linecap="round"/>`;
const MOUTHS = [
  `${philtrum}${line("M-76 -62Q-42 -34 0 -58Q44 -28 82 -72", 7).replace(LASH, LIP)}${cavity("M-44 -46Q2 -56 54 -48Q50 26 8 30Q-36 26 -44 -46Z", tongue(14), "a")}`,
  `${philtrum}${line("M-62 -60Q-34 -44 0 -60Q36 -42 66 -62", 7).replace(LASH, LIP)}${cavity("M-46 -50Q0 -60 50 -51Q52 52 4 56Q-44 52 -46 -50Z", tongue(36), "b")}`, // a shout
  `${philtrum}<path d="M-52 -46Q0 -62 54 -48Q58 -14 46 -10Q2 -22 -44 -8Q-56 -12 -52 -46Z" fill="#fffaf0" stroke="${LIP}" stroke-width="7" stroke-linejoin="round"/>`, // one flat row of teeth
  `${philtrum}${line("M-40 -56Q-20 -48 0 -58Q22 -46 42 -58", 7).replace(LASH, LIP)}${cavity("M-20 -26Q-20 -46 2 -46Q24 -46 24 -24Q24 0 2 0Q-20 0 -20 -26Z", "", "d")}`, // oh
];
const html = [...eyes(1), ...eyes(-1), ...MOUTHS]
  .map(
    (m) =>
      `<svg viewBox="-104 -104 208 208" width="256" height="256" style="display:block;overflow:hidden">${m}</svg>`,
  )
  .join("");
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
});
const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
await page.setContent(
  `<body style="margin:0;background:transparent"><div style="display:grid;grid-template-columns:repeat(4,256px)">${html}</div>`,
);
writeFileSync(
  new URL("../page/assets/voltkit_b-face.png", import.meta.url),
  await page.screenshot({ omitBackground: true }),
);
await browser.close();
