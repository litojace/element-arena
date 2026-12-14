// PROPOSAL sheets for Legendary eyes (owner, 14 Dec: "làm lại mắt legendary
// luôn, nhẹ hơn mythic"): per collection, rows Mythic R2 (the champion's
// Void Knight, for scale) / Now / L1 / L2 / L3, head close-ups front and side,
// then the same rows at battle size 2×.
//
//   npx tsx scripts/skins/legend-eyes-sheet.ts compare <collection> <out.png> [champions]
//   npx tsx scripts/skins/legend-eyes-sheet.ts all <collection> <variant> <out.png>
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  setLegendVariant,
  type LegendVariant,
} from "../../apps/client/src/skins/mythic-eyes";

const SAMPLE = "voltkit,terradon,pangrove,mystowl,duskveil,wombolder";
const ALL = [
  ...new Set(CHAMPION_SKINS.map((s) => s.champion)),
] as CharacterId[];
const voidOf = (id: CharacterId) =>
  CHAMPION_SKINS.find((s) => s.champion === id && s.collection === "void")!.id;
const HEAD_VB = "38 30 124 82";
const draw = (id: CharacterId, dir: string, skin: string, vb?: string) =>
  creatureSvg(id, dir as never, undefined, vb, "normal", { skin, stage: 1 });

const [, , mode, collection, ...rest] = process.argv;
const ROWS: { v: LegendVariant | "mythic"; label: string }[] = [
  { v: "mythic", label: "Mythic R2 (Void Knight), for scale" },
  { v: "off", label: "Now" },
  { v: "L1", label: "L1 · small star, no arc" },
  { v: "L2", label: "L2 · faint thin arc, round glint" },
  { v: "L3", label: "L3 · small star + very faint arc" },
  { v: "L4", label: "L4 · Mythic R2 at ~70%" },
];
let html = "";
if (mode === "compare") {
  const [out, list = SAMPLE] = rest;
  const ids = list.split(",") as CharacterId[];
  const skinFor = (id: CharacterId, v: string) =>
    v === "mythic" ? voidOf(id) : `${id}-${collection}`;
  html += `<div class="title">${collection}: close-ups front and side</div>`;
  for (const r of ROWS) {
    setLegendVariant(r.v === "mythic" ? "off" : r.v);
    html += `<div class="row"><div class="lab">${r.label}</div>${ids.map((id) => `<div class="st">${["down", "left"].map((d) => `<div class="c">${draw(id, d, skinFor(id, r.v), HEAD_VB)}</div>`).join("")}</div>`).join("")}</div>`;
  }
  html += `<div class="title">Battle size at 2×: front, side</div>`;
  for (const r of ROWS) {
    setLegendVariant(r.v === "mythic" ? "off" : r.v);
    html += `<div class="row"><div class="lab">${r.label}</div>${ids.map((id) => `<div class="st">${["down", "left"].map((d) => `<div class="b2">${draw(id, d, skinFor(id, r.v))}</div>`).join("")}</div>`).join("")}</div>`;
  }
  await shoot(out);
} else {
  const [variant, out] = rest;
  setLegendVariant(variant as LegendVariant);
  html += `<div class="title">${collection} · ${variant}: close-ups front, side, behind; battle size 1× and 2×</div>`;
  for (const id of ALL) {
    const skin = `${id}-${collection}`;
    html += `<div class="row"><div class="lab">${id}</div><div class="st">${["down", "left", "up"].map((d) => `<div class="c">${draw(id as CharacterId, d, skin, HEAD_VB)}</div>`).join("")}</div><div class="st">${["down", "left", "up"].map((d) => `<div class="b">${draw(id as CharacterId, d, skin)}</div>`).join("")}</div><div class="b2">${draw(id as CharacterId, "down", skin)}</div></div>`;
  }
  await shoot(out);
}

async function shoot(out: string) {
  const css = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#2b3240;font:600 14px/1.2 sans-serif;color:#fff}
  #a{display:inline-block;padding:8px}
  .row{display:flex;gap:4px;align-items:flex-end;margin-bottom:6px}
  .lab{width:170px;flex:none;align-self:center}
  .title{margin:8px 0 10px}
  .c{width:279px;height:184px;background:#8fa0b4;flex:none}
  .b{width:70px;height:71px;background:#5a6a7c;flex:none}
  .b2{width:140px;height:142px;background:#5a6a7c;flex:none}
  .st{display:flex;gap:2px;margin-right:8px}
  svg{width:100%;height:100%;display:block}</style><div id="a">${html}</div>`;
  const b = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
  });
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  await p.setContent(css);
  await p.locator("#a").screenshot({ path: out });
  await b.close();
}
