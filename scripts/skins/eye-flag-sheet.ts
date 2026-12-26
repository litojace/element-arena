// Head close-ups (front, side, behind) and battle size for a list of skins,
// to look at the eyes the audit flags.
//   npx tsx scripts/skins/eye-flag-sheet.ts <out.png> <skin,skin,...>
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";

const [, , out, list] = process.argv as [string, string, string, string];
const HEAD_VB = "38 30 124 82";
let html = "";
for (const sk of list.split(",")) {
  const s = CHAMPION_SKINS.find((x) => x.id === sk);
  const id = (s ? s.champion : sk) as CharacterId;
  const look = s ? { skin: sk } : undefined;
  const c = (d: string, vb?: string, cls = "c") =>
    `<div class="${cls}">${creatureSvg(id, d as never, undefined, vb, "normal", look as never)}</div>`;
  html += `<div class="row"><div class="lab">${sk}<br><small>${s?.rarity ?? "base"}</small></div>${["down", "left", "up"].map((d) => c(d, HEAD_VB)).join("")}${c("down", undefined, "b")}</div>`;
}
const page = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#2b3240;font:600 13px/1.2 sans-serif;color:#fff}
#a{display:inline-block;padding:6px}.row{display:flex;gap:4px;align-items:center;margin-bottom:4px}
.lab{width:170px;flex:none}.c{width:186px;height:123px;background:#8fa0b4;flex:none}
.b{width:70px;height:71px;background:#5a6a7c;flex:none}svg{width:100%;height:100%;display:block}</style><div id="a">${html}</div>`;
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
const p = await b.newPage({ viewport: { width: 1000, height: 800 } });
await p.setContent(page);
await p.locator("#a").screenshot({ path: out });
await b.close();
