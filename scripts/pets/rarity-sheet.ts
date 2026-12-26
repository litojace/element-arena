// Contact sheets of pet skins by species: each skin from the front, three
// quarters, the side and behind, side by side and zoomed, with the Shop's
// glow and particles (CLAUDE.md, "Designing skins: one costume from every
// side"). Used to compare a species' Legendaries with its Mythicals
// (docs/pets/mythic-proposal/).
//
//   npx tsx scripts/pets/rarity-sheet.ts <outDir> [rarities] [species]
//
// rarities: "legendary,mythical" (default). species: all when empty.
// SIZE=220 the width of one view in pixels. FX=0 leaves the glow out.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import {
  PET_SKINS,
  PET_SPECIES_IDS,
  type PetSkin,
} from "../../packages/shared/src/pets";
import { petSvg, type PetView } from "../../apps/client/src/pets/pet-art";

const [, , outDir = "out", rarities = "legendary,mythical", only = ""] =
  process.argv;
mkdirSync(outDir, { recursive: true });
const SIZE = Number(process.env.SIZE ?? 220);
const FX = process.env.FX !== "0";
const VIEWS: PetView[] = ["front", "front3q", "side", "back"];
const wanted = rarities.split(",");

const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });

const cell = (skin: PetSkin, view: PetView, n: number) =>
  `<div class="cell">${petSvg(skin, {
    scope: `s${n}`,
    view,
    fx: FX,
    shadow: true,
  })}</div>`;

for (const species of PET_SPECIES_IDS) {
  if (only && !only.split(",").includes(species)) continue;
  const skins = PET_SKINS.filter(
    (s) => s.species === species && wanted.includes(s.rarity),
  );
  let n = 0;
  const rows = skins
    .map(
      (s) =>
        `<div class="row"><div class="tag ${s.rarity}"><b>${s.name}</b><span>${s.rarity}</span><i>${[
          s.accessory,
          s.effect,
          s.motif,
          s.shimmer ? "shimmer" : "",
        ]
          .filter(Boolean)
          .join(
            " · ",
          )}</i></div>${VIEWS.map((v) => cell(s, v, n++)).join("")}</div>`,
    )
    .join("");
  await page.setContent(`<!doctype html><html><head><style>
    body{margin:0;background:#1d2140;font:14px system-ui,sans-serif;color:#fff;width:max-content}
    .row{display:flex;align-items:center;border-bottom:1px solid #333a66}
    .tag{width:170px;padding:8px;display:flex;flex-direction:column;gap:4px}
    .tag span{text-transform:uppercase;font-size:11px;letter-spacing:.08em}
    .tag.legendary span{color:#ffb84d}.tag.mythical span{color:#ff6bd6}
    .tag i{font-size:11px;color:#aab}
    .cell{width:${SIZE}px;height:${SIZE}px;background:radial-gradient(#3b4380,#1d2140)}
    .cell svg{width:100%;height:100%}
    .head{display:flex;margin-left:186px}.head div{width:${SIZE}px;text-align:center;padding:6px 0;color:#aab}
  </style></head><body>
  <div class="head">${VIEWS.map((v) => `<div>${v}</div>`).join("")}</div>${rows}</body></html>`);
  await page.screenshot({
    path: `${outDir}/${species}.png`,
    fullPage: true,
  });
  console.log(`${outDir}/${species}.png (${skins.length} skins)`);
}
await browser.close();
