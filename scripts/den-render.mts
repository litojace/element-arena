// Render dens standalone (no Vite, docs/lobby-dens.md): the whole drawing
// past its box with guides (green: the old box; blue: y 500 and 600; red:
// x 180 and 1440, where a party of four stands),
// and the camera's views. Usage: npx tsx scripts/den-render.mts <dir> [den,...]
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const root = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const out = process.argv[2];
const dens = (
  process.argv[3] ?? "club,locker,tree,dojo,beach,cabin,roof,space"
).split(",");
const css = readFileSync(
  `${root}/apps/client/src/themes/poster/lobby-dens.css`,
  "utf8",
);
const { denCamera } = await import(
  `${root}/apps/client/src/lobby-dens/camera.ts`
);
// Each view: screen size, feet px (measured in the Lobby), party size.
const VIEWS = [
  { name: "852-p1", w: 852, h: 393, feet: null, count: 1 },
  { name: "852-p4", w: 852, h: 393, feet: 251, count: 4 },
  { name: "667-p4", w: 667, h: 375, feet: 238, count: 4 },
  { name: "1440-p4", w: 1440, h: 900, feet: 760, count: 4 },
];
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const page = await browser.newPage({ viewport: { width: 1200, height: 650 } });
for (const den of dens) {
  const mod = await import(
    resolve(`${root}/apps/client/src/lobby-dens/dens/${den}.ts`)
  );
  const art: string = mod.default();
  const whole = art
    .replace('viewBox="0 0 1600 720"', 'viewBox="-400 -300 2400 1300"')
    .replace("xMidYMax slice", "xMidYMid meet")
    .replace(
      "</svg>",
      '<rect x="0" y="0" width="1600" height="720" fill="none" stroke="#0f0" stroke-width="3"/><path d="M-400 600H2000M-400 500H2000" stroke="#00f" stroke-width="2"/><path d="M180 300V1000M1440 300V1000" stroke="#f00" stroke-width="2"/></svg>',
    );
  await page.setViewportSize({ width: 1200, height: 650 });
  await page.setContent(
    `<html data-ui="poster"><style>${css} body{margin:0;background:#f0f}</style><div class="den-art is-still" style="position:fixed;inset:0;contain:none">${whole}</div></html>`,
  );
  await page.screenshot({ path: `${out}/den-${den}.png` });
  for (const v of VIEWS) {
    const c = denCamera(v.w, v.h, v.feet, v.count);
    await page.setViewportSize({ width: v.w, height: v.h });
    await page.setContent(
      `<html data-ui="poster"><style>${css} body{margin:0;background:#f0f} .den-art > svg{transform:translateY(${c.dy}px) scale(${c.z})}</style><div class="lobby-backdrop" style="position:fixed;inset:0"><div class="den-art is-still">${art}</div></div>${v.feet ? `<div style="position:fixed;left:0;right:0;top:${v.feet}px;border-top:2px dashed blue"></div>` : ""}</html>`,
    );
    await page.screenshot({ path: `${out}/view-${den}-${v.name}.png` });
  }
}
await browser.close();
