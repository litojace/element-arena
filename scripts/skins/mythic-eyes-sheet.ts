// Contact sheets for the Mythical eyes proposal (owner, 14 Dec): each eye
// finish on a set's champions, head close-ups front, side and behind at each
// Awakening stage, with the fighter at battle size beside them.
//
//   npx tsx scripts/skins/mythic-eyes-sheet.ts compare <set> <out.png> [champions]
//   npx tsx scripts/skins/mythic-eyes-sheet.ts detail <set> <finish[+finish]> <out.png> [champions]
//
// <set> is void or goldmend. `compare` puts every finish of the set in rows
// (Now first) for a few champions; `detail` shows one finish on each
// champion, every stage and view.
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  setMythicEyeFinish,
  type EyeFinish,
} from "../../apps/client/src/skins/mythic-eyes";

type Set = "void" | "goldmend";
const FINISHES: Record<Set, { id: EyeFinish[]; label: string }[]> = {
  void: [
    { id: [], label: "Now (no finish)" },
    { id: ["rune-lit"], label: "A · Rune-lit iris" },
    { id: ["knight-liner"], label: "B · Knight's liner" },
    { id: ["void-star"], label: "C · Void star pupil" },
    { id: ["lit-rim"], label: "A+ · Rune rim (own iris)" },
    { id: ["two-tone"], label: "Two-tone · own → rune" },
  ],
  goldmend: [
    { id: [], label: "Now (no finish)" },
    { id: ["gilt-iris"], label: "A · Gilt iris" },
    { id: ["gold-lashes"], label: "B · Gold lashes" },
    { id: ["halo-glint"], label: "C · Halo glint" },
    { id: ["lit-rim"], label: "A+ · Gold rim (own iris)" },
    { id: ["lit-rim-slim"], label: "A+ slim · thin gold rim" },
    { id: ["two-tone"], label: "Two-tone · own → gold (slim rim)" },
  ],
};
const SAMPLE = "voltkit,terradon,mystowl,duskveil,sunbara,wombolder";
const ALL = [
  ...new Set(CHAMPION_SKINS.map((s) => s.champion)),
] as CharacterId[];

const [, , mode, set, ...rest] = process.argv as [
  string,
  string,
  "compare" | "detail",
  Set,
  ...string[],
];
const skinOf = (id: CharacterId) =>
  set === "goldmend"
    ? `${id}-goldmend`
    : CHAMPION_SKINS.find((s) => s.champion === id && s.collection === "void")!
        .id;
/** The head, eyes in the middle. */
const HEAD_VB = "38 30 124 82";
const close = (id: CharacterId, dir: string, stage: number) =>
  `<div class="c">${creatureSvg(id, dir as never, undefined, HEAD_VB, "normal", { skin: skinOf(id), stage })}</div>`;
const battle = (id: CharacterId, dir: string, stage: number) =>
  `<div class="b">${creatureSvg(id, dir as never, undefined, undefined, "normal", { skin: skinOf(id), stage })}</div>`;

let html = "";
if (mode === "compare") {
  const [out, list = SAMPLE] = rest;
  const ids = list.split(",") as CharacterId[];
  html += `<div class="row head"><div class="lab"></div>${ids.map((id) => `<div class="h2">${id} · I</div><div class="h2">${id} · III</div><div class="h3">battle</div>`).join("")}</div>`;
  for (const f of FINISHES[set]) {
    setMythicEyeFinish(set, f.id);
    html += `<div class="row"><div class="lab">${f.label}</div>${ids.map((id) => close(id, "down", 1) + close(id, "down", 3) + battle(id, "down", 3)).join("")}</div>`;
  }
  // Battle size at 2× (a phone's pixels): Stage I and III, front and side.
  html += `<div class="title">Battle size at 2×: Stage I front, side · Stage III front, side</div>`;
  for (const f of FINISHES[set]) {
    setMythicEyeFinish(set, f.id);
    html += `<div class="row"><div class="lab">${f.label}</div>${ids.map((id) => `<div class="st">${[1, 3].map((st) => ["down", "left"].map((d) => battle(id, d, st).replace('class="b"', 'class="b2"')).join("")).join("")}</div>`).join("")}</div>`;
  }
  await shoot(out);
} else {
  const [finish, out, list = SAMPLE] = rest;
  const ids = (list === "all" ? ALL : list.split(",")) as CharacterId[];
  setMythicEyeFinish(set, finish.split("+") as EyeFinish[]);
  const label = finish;
  html += `<div class="title">${set} · ${label} · close-ups front, side, behind at Stage I, II, III; battle size at the end</div>`;
  for (const id of ids) {
    html += `<div class="row"><div class="lab">${id}</div>`;
    for (const stage of [1, 2, 3])
      html += `<div class="st">${["down", "left", "up"].map((d) => close(id, d, stage)).join("")}<div class="sl">${["I", "II", "III"][stage - 1]}</div></div>`;
    html += `<div class="st">${["down", "left", "up"].map((d) => battle(id, d, 3)).join("")}</div></div>`;
  }
  await shoot(out);
}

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
