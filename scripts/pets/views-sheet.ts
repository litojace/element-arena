// Pet skins in all five views, zoomed, one row each, on the Shop's dark
// stage and on a light floor (Plaza-like), with the Shop's glow and
// particles. For before/after sheets: run it on main and on a branch with
// the same ids, then put the two pictures together.
//
//   npx tsx scripts/pets/views-sheet.ts <out.png> <skin ids, comma-separated>
//
// SIZE=260 the width of one view in pixels. LIGHT=1 a light floor.
import { chromium } from "playwright";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { petSvg, type PetView } from "../../apps/client/src/pets/pet-art";

const [, , out = "views.png", ids = ""] = process.argv;
const SIZE = Number(process.env.SIZE ?? 260);
const LIGHT = process.env.LIGHT === "1";
const VIEWS: PetView[] = ["front", "front3q", "side", "back3q", "back"];

const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
let n = 0;
const rows = ids
  .split(",")
  .map((id) => {
    const skin = PET_SKIN_BY_ID[id];
    if (!skin) throw new Error(`views-sheet: no pet skin "${id}"`);
    return `<div class="row">${VIEWS.map(
      (view) =>
        `<div class="cell">${petSvg(skin, { scope: `v${n++}`, view, fx: true, shadow: true })}</div>`,
    ).join("")}</div>`;
  })
  .join("");
await page.setContent(`<!doctype html><html><head><style>
  body{margin:0;width:max-content;background:${LIGHT ? "#cfe3b8" : "#1d2140"}}
  .row{display:flex}
  .cell{width:${SIZE}px;height:${SIZE}px;background:${LIGHT ? "radial-gradient(#e4f0d2,#bcd6a0)" : "radial-gradient(#3b4380,#1d2140)"}}
  .cell svg{width:100%;height:100%}
</style></head><body>${rows}</body></html>`);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out);
