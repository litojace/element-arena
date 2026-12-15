// Contact sheets for the Mythical and Legendary eyes (skins/mythic-eyes.ts):
// each champion of a set, head close-ups front, side and behind at each
// Awakening stage (Legendary has one), with the fighter at battle size (1×
// and 2×) at the end.
//
//   npx tsx scripts/skins/mythic-eyes-sheet.ts <void|goldmend|collection> <out.png> [champions|all]
//
// A collection is a Legendary one (hon-viet, sky-pirates...).
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";

const ALL = [
  ...new Set(CHAMPION_SKINS.map((s) => s.champion)),
] as CharacterId[];
const [, , set, out, list = "all"] = process.argv as [
  string,
  string,
  string,
  string,
  string?,
];
const ids = (list === "all" ? ALL : list.split(",")) as CharacterId[];
const skinOf = (id: CharacterId) =>
  set === "void"
    ? CHAMPION_SKINS.find((s) => s.champion === id && s.collection === "void")!
        .id
    : `${id}-${set}`;
/** Mythicals awaken in three stages; a Legendary has one. */
const STAGES = set === "void" || set === "goldmend" ? [1, 2, 3] : [1];
/** The head, eyes in the middle. */
const HEAD_VB = "38 30 124 82";
const close = (id: CharacterId, dir: string, stage: number) =>
  `<div class="c">${creatureSvg(id, dir as never, undefined, HEAD_VB, "normal", { skin: skinOf(id), stage })}</div>`;
const battle = (id: CharacterId, dir: string, stage: number, cls = "b") =>
  `<div class="${cls}">${creatureSvg(id, dir as never, undefined, undefined, "normal", { skin: skinOf(id), stage })}</div>`;

let html = `<div class="title">${set} · close-ups front, side, behind${STAGES.length > 1 ? " at Stage I, II, III" : ""}; battle size, then front at 2×</div>`;
for (const id of ids) {
  html += `<div class="row"><div class="lab">${id}</div>`;
  for (const stage of STAGES)
    html += `<div class="st">${["down", "left", "up"].map((d) => close(id, d, stage)).join("")}<div class="sl">${["I", "II", "III"][stage - 1]}</div></div>`;
  const last = STAGES[STAGES.length - 1];
  html += `<div class="st">${["down", "left", "up"].map((d) => battle(id, d, last)).join("")}</div>`;
  html += `<div class="st">${[STAGES[0], last]
    .filter((st, i, a) => a.indexOf(st) === i)
    .map((st) => battle(id, "down", st, "b2"))
    .join("")}</div></div>`;
}
await shoot(out);

async function shoot(out: string) {
  const css = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#2b3240;font:600 14px/1.2 sans-serif;color:#fff}
  #a{display:inline-block;padding:8px}
  .row{display:flex;gap:4px;align-items:flex-end;margin-bottom:6px}
  .lab{width:150px;flex:none;align-self:center}
  .title{margin:4px 0 10px}
  .c{width:279px;height:184px;background:#8fa0b4;flex:none}
  .b{width:70px;height:71px;background:#5a6a7c;flex:none}
  .b2{width:140px;height:142px;background:#5a6a7c;flex:none}
  .st{display:flex;gap:2px;position:relative;margin-right:8px}
  .sl{position:absolute;left:4px;top:2px;color:#1c2230}
  .h2{width:279px;flex:none;text-align:center}.h3{width:70px;flex:none;text-align:center}
  svg{width:100%;height:100%;display:block}</style><div id="a">${html}</div>`;
  const b = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
  });
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  await p.setContent(css);
  await p.locator("#a").screenshot({ path: out });
  await b.close();
}
