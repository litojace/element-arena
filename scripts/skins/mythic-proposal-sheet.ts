// A contact sheet for a Mythical set's first pass: each champion's pieces
// front, side and behind at each Awakening stage, a head close-up with the
// fighter at battle size in its corner, next to its Void Knight for scale.
//
//   npx tsx scripts/skins/mythic-proposal-sheet.ts <out.png> <champion,...>
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";

const [, , out = "sheet.png", list = "voltkit,terradon,duskveil"] = process.argv;
const ids = list.split(",") as CharacterId[];
const VIEWS = ["down", "left", "up"] as const;
const SIZE = 210;
const VB = "0 -40 200 230";

const cell = (id: CharacterId, skin: string, stage: number, label: string) => {
  const views = VIEWS.map((v) => {
    const big = creatureSvg(id, v, undefined, VB, "normal", { skin, stage });
    const small = creatureSvg(id, v, undefined, undefined, "normal", { skin, stage });
    return `<div class="v"><div class="big">${big}</div><div class="small">${small}</div></div>`;
  }).join("");
  return `<div class="cell"><div class="lab">${label}</div><div class="row">${views}</div></div>`;
};
let html = "";
for (const id of ids) {
  const voidKnight = CHAMPION_SKINS.find((s) => s.champion === id && s.collection === "void")!;
  html += `<div class="champ"><h2>${id}</h2>`;
  html += cell(id, voidKnight.id, 1, `Now: ${voidKnight.name} (Void Knight, Stage I)`);
  for (const stage of [1, 2, 3])
    html += cell(id, `${id}-goldmend`, stage, `Goldmend · Stage ${["I Cracked", "II Mended", "III Radiant"][stage - 1]}`);
  html += `</div>`;
}
const css = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#3a4252;font:13px/1.2 sans-serif;color:#fff}
  .champ{display:flex;gap:6px;padding:6px;align-items:flex-start}
  h2{writing-mode:vertical-rl;transform:rotate(180deg);margin:0;font-size:16px}
  .cell{background:#8fa0b4;border:1px solid #223}
  .lab{padding:3px 6px;background:#1c2230;font-size:12px}
  .row{display:flex}
  .v{position:relative;width:${SIZE}px;height:${Math.round(SIZE * 1.15)}px;border-right:1px solid #6a7a90;background:linear-gradient(#a9b8c9,#7d8ea3)}
  .big svg{width:${SIZE}px;height:${Math.round(SIZE * 1.15)}px;display:block}
  .small{position:absolute;right:0;bottom:0;width:58px;height:58px;background:#5a6a7caa}
  .small svg{width:58px;height:58px;display:block}
</style>`;
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome" });
const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: 3000, height: 1000 } });
await page.setContent(css + `<div id="all">${html}</div>`);
await page.locator("#all").screenshot({ path: out });
await browser.close();
console.log("wrote", out);
