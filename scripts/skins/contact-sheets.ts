// Contact sheets of champion skins: each skin from the front, the side and
// behind, next to each other (CLAUDE.md, "Designing skins: one costume from
// every side"), as a head close-up with the whole fighter at battle size in
// its corner. Writes <outDir>/<champion>-NN.png and index.json (which skins
// are on which sheet, and which put nothing on the head).
//
//   npx tsx scripts/skins/contact-sheets.ts <outDir> [champions] [skins]
//
// champions: "auralynx,terradon" (all when empty). skins: ids or collection
// slugs, "alma-mexicana,auralynx-stars-stripes" (all when empty). By default
// a sheet lists the champion's own look and the skins that put a piece on
// the head or reach up beside it. Options, as environment variables:
//   ALL=1       every skin, also those with nothing on the head
//   NO_BASE=1   leave the champion's own look out
//   VIEWS=down,left,right,up   the views, in order (default down,left,up)
//   SIZE=246    the width of one view, in pixels
//   COLS=2      skins side by side; PER=10 skins a sheet
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";

const [, , outDir = "out", only = "", match = ""] = process.argv;
mkdirSync(outDir, { recursive: true });
const ids = (Object.keys(CHARACTERS) as CharacterId[]).filter(
  (id) => !only || only.split(",").includes(id),
);
const VIEWS = (process.env.VIEWS ?? "down,left,up").split(",") as (
  "down" | "left" | "right" | "up"
)[];
/** The width of one view's picture, and how many skins sit side by side. */
const SIZE = Number(process.env.SIZE ?? 246);
const COLS = Number(process.env.COLS ?? 2);
const PER = Number(process.env.PER ?? 10);
const HEAD_VB = process.env.HEAD_VB ?? "0 -50 200 190";

const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });

const index: Record<
  string,
  { sheets: { sheet: string; skins: string[] }[]; bare: string[] }
> = {};
const FACE = ["head", "ears", "earFar", "eyes", "flame", "hat"];
for (const id of ids) {
  const all = [
    { id: `${id}`, name: "(default)", rarity: "base", collection: "" },
    ...CHAMPION_SKINS.filter((s) => s.champion === id).map((s) => ({
      id: s.id,
      name: s.name,
      rarity: s.rarity,
      collection: s.collection ?? "",
    })),
  ].filter(
    (s) =>
      !match ||
      match.split(",").some((m) => s.id === m || s.id === `${id}-${m}`) ||
      (s.rarity === "base" && !process.env.NO_BASE),
  );
  const cellOf = (s: (typeof all)[number]) => {
    const stage = SKIN_ART[s.id]?.stageAccessories?.length ? 3 : 1;
    const look = s.rarity === "base" ? null : { skin: s.id, stage };
    const views = VIEWS.map((v) => {
      const big = creatureSvg(id, v, undefined, HEAD_VB, "normal", look);
      const small = creatureSvg(id, v, undefined, undefined, "normal", look);
      return `<div class="v"><div class="big">${big}</div><div class="small">${small}</div></div>`;
    }).join("");
    return `<div class="cell" data-skin="${s.id}"><div class="lab"><b>${s.id}</b> · ${s.name} · ${s.rarity}${s.collection ? " · " + s.collection : ""}</div><div class="row">${views}</div></div>`;
  };
  const css = `<!doctype html><meta charset="utf-8"><style>
      body{margin:0;background:#8fa3b8;font:12px/1.2 sans-serif;color:#111}
      .grid{display:grid;grid-template-columns:repeat(${COLS},max-content);gap:6px;padding:6px;width:max-content}
      .cell{background:#c9d4df;border:1px solid #567}
      .lab{padding:2px 4px;background:#234;color:#fff;font-size:12px}
      .row{display:flex}
      .v{position:relative;width:${SIZE}px;height:${Math.round(SIZE * 0.95) + 2}px;border-right:1px solid #9ab}
      .big svg{width:${SIZE}px;height:${Math.round(SIZE * 0.95)}px;display:block}
      .small{position:absolute;right:0;bottom:0;width:64px;height:65px;background:#e8eef4aa}
      .small svg{width:64px;height:65px;display:block}
    </style>`;
  await page.setViewportSize({ width: 2400, height: 800 });
  // Which skins put a piece on the head, or reach up beside it.
  await page.setContent(
    css + `<div class="grid">${all.map(cellOf).join("")}</div>`,
  );
  const flags: Record<string, string> = await page.evaluate(
    ({ FACE, line }) => {
      const out: Record<string, string> = {};
      for (const cell of document.querySelectorAll<HTMLElement>(".cell")) {
        let flag = "";
        for (const svg of cell.querySelectorAll<SVGSVGElement>(".big svg")) {
          for (const el of svg.querySelectorAll<SVGGraphicsElement>(
            ".skin-accessory, .skin-awakening",
          )) {
            const part =
              el.parentElement
                ?.closest("[class^=fighter-]")
                ?.getAttribute("class")
                ?.slice(8) ?? "";
            if (FACE.includes(part)) flag = "head";
            else if (!flag) {
              const r = el.getBoundingClientRect(),
                s = svg.getBoundingClientRect();
              const y = -50 + ((r.top - s.top) / s.height) * 190;
              if (r.height > 0 && y < line) flag = "reach";
            }
          }
        }
        out[cell.dataset.skin!] = flag;
      }
      return out;
    },
    { FACE, line: 70 },
  );
  const skins = process.env.ALL
    ? all
    : all.filter((s) => s.rarity === "base" || flags[s.id]);
  index[id] = {
    sheets: [],
    bare: all
      .filter((s) => s.rarity !== "base" && !flags[s.id])
      .map((s) => s.id),
  };
  for (let i = 0; i < skins.length; i += PER) {
    const chunk = skins.slice(i, i + PER);
    await page.setContent(
      css + `<div class="grid">${chunk.map(cellOf).join("")}</div>`,
    );
    const name = `${id}-${String(i / PER + 1).padStart(2, "0")}.png`;
    await page.locator(".grid").screenshot({ path: `${outDir}/${name}` });
    index[id].sheets.push({
      sheet: name,
      skins: chunk.map(
        (s) => `${s.id}${flags[s.id] === "reach" ? " (reach)" : ""}`,
      ),
    });
  }
  console.log(
    id,
    index[id].sheets.length,
    "sheets;",
    index[id].bare.length,
    "skins with nothing on the head",
  );
}
writeFileSync(`${outDir}/index.json`, JSON.stringify(index, null, 1));
await browser.close();
