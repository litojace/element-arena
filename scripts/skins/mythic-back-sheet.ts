// The Void Knights at a stage, from the front, the side and behind, one row
// a champion (CLAUDE.md, "Layer each piece by where it really is in each
// view"). Writes <out>.png.
//
//   npx tsx scripts/skins/mythic-back-sheet.ts <out> [stage] [champions]
import { chromium } from "playwright";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";

const [, , out = "mythic-back", stageArg = "3", only = ""] = process.argv;
const stage = Number(stageArg);
const VIEWS = ["down", "left", "up"] as const;
const SIZE = Number(process.env.SIZE ?? 200);
const skins = CHAMPION_SKINS.filter(
  (s) =>
    SKIN_ART[s.id]?.mythic && (!only || only.split(",").includes(s.champion)),
);
const cells = skins
  .map(
    (s) =>
      `<div class="row"><b>${s.champion}</b>${VIEWS.map((dir) =>
        creatureSvg(s.champion, dir, undefined, "-40 -60 280 280", "normal", {
          skin: s.id,
          stage,
        }).replace("<svg", `<svg width="${SIZE}" height="${SIZE}"`),
      ).join("")}</div>`,
  )
  .join("");
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setContent(
  `<style>body{margin:0;background:#cfd6e0;font:14px sans-serif}.row{display:flex;align-items:center}.row b{width:90px;padding-left:6px}</style>${cells}`,
);
await page.screenshot({ path: `${out}.png`, fullPage: true });
await browser.close();
console.log(`${out}.png: ${skins.length} Void Knights at stage ${stage}`);
