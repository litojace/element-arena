// Skins from behind (three-quarters and straight), zoomed: to check what is
// drawn over what from behind (CLAUDE.md, "Layer each piece").
//
//   npx tsx scripts/pets/back-sheet.ts <out.png> <skin ids, comma-separated>
//
// SIZE=780 the width of one view in pixels.
import { chromium } from "playwright";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { petSvg, type PetView } from "../../apps/client/src/pets/pet-art";

const [, , out = "back.png", ids = ""] = process.argv;
const SIZE = Number(process.env.SIZE ?? 780);
const VIEWS: PetView[] = ["back3q", "back"];
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage();
let n = 0;
const rows = ids
  .split(",")
  .map((id) => {
    const skin = PET_SKIN_BY_ID[id];
    if (!skin) throw new Error(`back-sheet: no pet skin "${id}"`);
    return `<div class="row">${VIEWS.map((view) => `<div class="cell">${petSvg(skin, { scope: `b${n++}`, view, shadow: true })}</div>`).join("")}</div>`;
  })
  .join("");
await page.setContent(
  `<!doctype html><style>body{margin:0;width:max-content;background:#1d2140}.row{display:flex}.cell{width:${SIZE}px;height:${SIZE}px;background:radial-gradient(#3b4380,#1d2140)}.cell svg{width:100%;height:100%}</style>${rows}`,
);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out);
