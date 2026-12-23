/**
 * The YouTube channel banner (2560 x 1440), in v7's sticker-squad style
 * (the owner's pick for the store art, 9 Dec): the wordmark in the middle
 * of YouTube's safe area (1546 x 423, the only part every device shows),
 * the 18 champions as die-cut stickers on both sides of it. Desktop shows
 * the full width of the middle band (y 508 to 931); a TV shows it all.
 * Every champion is the game's own art (creatureSvg through fig), every
 * colour a token; the only words are the wordmark's, which are paths.
 *
 *   npx tsx scripts/store-art/v7/youtube-banner.ts [outDir]   # GUIDES=1 draws the safe areas
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import type { CharacterId } from "../../../packages/shared/src/index";
import {
  EL,
  GOLD,
  INK,
  PAPER,
  doc,
  fig,
  mix,
  rays,
  star,
  type Fig,
} from "./kit";

const W = 2560;
const H = 1440;
/** YouTube's safe area for text and logos, and the band desktop shows. */
const SAFE = { x: 507, y: 508, w: 1546, h: 423 };
const BAND = { x: 0, y: 508, w: W, h: 423 };
const cx = W / 2;
const cy = SAFE.y + SAFE.h / 2;

const svgLayer = (z: number, body: string) =>
  `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:${z};overflow:visible">${body}</svg>`;

/** [id, x offset from the centre, feet y, height, mood, tilt]. Left side; the right mirrors it. */
type Slot = [CharacterId, number, number, number, Fig["mood"], number];
const LEFT: Slot[] = [
  // Front row: the two closest to the logo show on every phone; the far
  // ones are smaller, further back on the stage.
  ["pyranda", -430, 925, 295, "happy", -5],
  ["cindrake", -650, 905, 265, "focus", -4],
  ["wombolder", -870, 925, 265, "happy", -4],
  ["mossloth", -1060, 912, 220, "happy", -4],
  ["terradon", -1205, 905, 175, "happy", -3],
  // Back row, between them.
  ["tidefin", -540, 760, 200, "happy", -6],
  ["glacelle", -760, 765, 190, "happy", -4],
  ["pangrove", -965, 770, 190, "focus", -5],
  ["lumoth", -1140, 760, 165, "happy", -6],
];
const RIGHT: Slot[] = [
  ["astrabun", 430, 925, 295, "focus", 5],
  ["voltkit", 650, 905, 265, "happy", 4],
  ["coilemur", 870, 925, 265, "happy", 4],
  ["duskveil", 1060, 912, 220, "happy", 4],
  ["sunbara", 1205, 905, 175, "happy", 3],
  ["mystowl", 540, 760, 200, "focus", 6],
  ["auralynx", 760, 765, 190, "focus", 4],
  ["shadopus", 965, 770, 190, "happy", 5],
  ["halcyra", 1140, 760, 165, "happy", 6],
];

function banner(guides: boolean) {
  const sky = EL("aura");
  const deep = EL("water");
  const floor = 905;
  const parts: string[] = [];
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
    radial-gradient(ellipse 1500px 900px at ${cx}px ${cy - 40}px, ${mix(sky, 55, PAPER)} 0, ${sky} 420px, ${deep} 1150px, ${mix(deep, 62, INK)} 1900px)"></div>`);
  parts.push(
    svgLayer(
      1,
      rays(W, H, cx, cy - 40, 26, "#fff", 0.18) +
        `<defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="4.6" fill="${INK}"/></pattern>
         <radialGradient id="edge" cx=".5" cy="${(cy - 40) / H}" r=".7"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></radialGradient>
         <mask id="m"><rect width="${W}" height="${H}" fill="url(#edge)"/></mask></defs>
         <rect width="${W}" height="${H}" fill="url(#dots)" mask="url(#m)" opacity=".5"/>`,
    ),
  );
  // The gold stage, curving away under the squad.
  parts.push(
    svgLayer(
      2,
      `<defs><linearGradient id="stage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD}"/><stop offset="1" stop-color="${mix(GOLD, 55, EL("fire"))}"/></linearGradient></defs>
       <path d="M-200 ${floor + 150} Q${cx} ${floor - 170} ${W + 200} ${floor + 150} L${W + 200} ${H + 50} L-200 ${H + 50}Z" fill="url(#stage)" stroke="${INK}" stroke-width="10"/>
       <path d="M-200 ${floor + 200} Q${cx} ${floor - 120} ${W + 200} ${floor + 200}" fill="none" stroke="${PAPER}" stroke-opacity=".75" stroke-width="6" stroke-dasharray="40 26"/>`,
    ),
  );
  // Sparkles: in the band beside the logo, and in the sky a TV shows.
  const confetti: string[] = [];
  const palette = [GOLD, PAPER, EL("fire"), EL("psychic"), EL("nature")];
  const spots: [number, number, number][] = [
    [cx - 360, 560, 26],
    [cx + 370, 575, 30],
    [cx - 860, 590, 24],
    [cx + 880, 600, 26],
    [cx - 1200, 570, 22],
    [cx + 1190, 585, 22],
    [cx - 640, 545, 18],
    [cx + 640, 548, 20],
    [cx - 300, 300, 44],
    [cx + 420, 260, 52],
    [cx - 900, 240, 40],
    [cx + 1000, 330, 46],
    [cx - 1150, 420, 34],
    [cx + 160, 140, 36],
    [cx - 560, 120, 30],
    [cx + 760, 110, 32],
  ];
  spots.forEach(([x, y, r], i) =>
    confetti.push(
      star(
        x,
        y,
        r,
        palette[i % palette.length],
        i % 2 ? "star" : "spark",
        i * 23,
      ),
    ),
  );
  parts.push(svgLayer(3, confetti.join("")));
  // The squad.
  const shadows: string[] = [];
  for (const [id, dx, y, h, mood, rot] of [...LEFT, ...RIGHT]) {
    const x = cx + dx;
    const back = y < 850;
    shadows.push(
      `<ellipse cx="${x}" cy="${y - h * 0.02}" rx="${h * 0.3}" ry="${h * 0.06}" fill="${INK}" fill-opacity=".28"/>`,
    );
    parts.push(
      fig(id, {
        x,
        y,
        h,
        mood,
        rot,
        edge: "sticker",
        z: back ? 10 : 20 + Math.round(h / 20),
      }),
    );
  }
  parts.push(svgLayer(9, shadows.join("")));
  // The wordmark on a gold burst, in the safe area's middle.
  const logoH = 400;
  const logoW = (logoH * 640) / 400;
  const burst = (r: number, n: number, ry: number) =>
    Array.from({ length: n * 2 }, (_, i) => {
      const a = (Math.PI * i) / n;
      const k = i % 2 ? 0.78 : 1;
      return `${(cx + r * k * Math.cos(a)).toFixed(0)},${(cy + ry * k * Math.sin(a)).toFixed(0)}`;
    }).join(" ");
  parts.push(
    svgLayer(
      40,
      `<polygon points="${burst(360, 22, 215)}" fill="${GOLD}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><polygon points="${burst(300, 18, 175)}" fill="${mix(EL("water"), 50, INK)}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`,
    ),
  );
  const mark = readFileSync("apps/site/img/wordmark-ribbon.svg");
  parts.push(
    `<img src="data:image/svg+xml;base64,${mark.toString("base64")}" style="position:absolute;left:${cx - logoW / 2}px;top:${cy - logoH / 2 - 6}px;width:${logoW}px;height:${logoH}px;z-index:50">`,
  );
  if (guides)
    for (const [r, c] of [
      [SAFE, "#ff00ff"],
      [BAND, "#00ffff"],
    ] as const)
      parts.push(
        `<div style="position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;outline:6px dashed ${c};z-index:99"></div>`,
      );
  return parts.join("");
}

async function main() {
  const out = process.argv[2] ?? "docs/youtube";
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM || undefined,
  });
  for (const guides of process.env.GUIDES ? [false, true] : [false]) {
    const page = await browser.newPage({
      viewport: { width: W, height: H },
      deviceScaleFactor: 1,
    });
    await page.setContent(doc(W, H, banner(guides)));
    await page.waitForLoadState("load");
    await page.evaluate(() =>
      Promise.all([...document.images].map((i) => i.decode().catch(() => {}))),
    );
    const file = `${out}/banner-2560x1440${guides ? "-guides" : ""}.png`;
    writeFileSync(file, await page.screenshot({ type: "png" }));
    console.log(file);
    await page.close();
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
