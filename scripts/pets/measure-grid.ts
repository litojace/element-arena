// A pet skin in four views over a 10-unit grid, to place new parts:
//   npx tsx scripts/pets/measure-grid.ts <skin ids, comma-separated> <out.png>
import { chromium } from "playwright";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { petSvg } from "../../apps/client/src/pets/pet-art";
const ids = process.argv[2].split(",");
const out = process.argv[3];
const views = ["front", "front3q", "side", "back"] as const;
const grid = Array.from(
  { length: 11 },
  (_, i) =>
    `<line x1="${i * 10}" y1="0" x2="${i * 10}" y2="100" stroke="#f0f" stroke-width=".15"/><line y1="${i * 10}" x1="0" y2="${i * 10}" x2="100" stroke="#f0f" stroke-width=".15"/><text x="${i * 10 + 0.5}" y="3" font-size="2.5" fill="#f0f">${i * 10}</text><text y="${i * 10 - 0.5}" x=".5" font-size="2.5" fill="#f0f">${i * 10}</text>`,
).join("");
const b = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const p = await b.newPage();
let n = 0;
const html = ids
  .map(
    (id) =>
      `<div style="display:flex">${views
        .map((v) => {
          const s = petSvg(PET_SKIN_BY_ID[id], {
            scope: "g" + n++,
            view: v,
            shadow: true,
          });
          return `<div style="width:420px;height:420px;position:relative;background:#cfd6e6">${s.replace("<svg ", "<svg style='position:absolute;inset:0;width:100%;height:100%' ")}<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">${grid}</svg></div>`;
        })
        .join("")}</div>`,
  )
  .join("");
await p.setContent(`<body style="margin:0;width:max-content">${html}</body>`);
await p.screenshot({ path: out, fullPage: true });
await b.close();
