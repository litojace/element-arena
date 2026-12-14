// Goldmend's wings on all 18 champions, front, side and behind, at a stage
// (II: the fledgling wings; III, the default: the grown ones):
// each champion's own art with the wings laid where `wingLayout` puts them
// (behind the body from the front, over it from behind, the far wing behind
// and the near one over in profile). For checking that every champion's
// wings grow from the back, below its head, before its skin is drawn.
//
//   npx tsx scripts/skins/mythic-wings-all.ts <out.png> [stage]
import { chromium } from "playwright";
import { FIGHTER_IDS } from "@arena/shared";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { stageKit } from "../../apps/client/src/skins/goldmend-kit";
import { angelWings } from "../../apps/client/src/skins/goldmend-wings";
import { HEAD } from "../../apps/client/src/skins/skin-art";

const [, , out = "wings-all.png", stageArg = "3"] = process.argv;
const stage = Number(stageArg);
const VB = "-50 -40 300 250";
const VIEWS = ["down", "left", "up"] as const;
let html = "";
for (const id of FIGHTER_IDS) {
  html += `<div class="row"><b>${id}</b>`;
  for (const dir of VIEWS) {
    const pieces = angelWings(
      stageKit(id, dir, HEAD[id][dir], []),
      "#ffe9a8",
      "#ffffff",
      stage,
    );
    const behind = pieces
      .filter(([part]) => part === "wings")
      .map(([, s]) => s);
    const over = pieces.filter(([part]) => part !== "wings").map(([, s]) => s);
    const body = creatureSvg(id, dir, undefined, VB).replace(
      /^<svg[^>]*>|<\/svg>$/g,
      "",
    );
    html += `<svg viewBox="${VB}" width="210" height="175">${behind.join("")}${body}${over.join("")}</svg>`;
  }
  html += "</div>";
}
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setContent(
  `<style>body{margin:0;background:#8fa0b4;font:13px sans-serif}.row{display:inline-flex;align-items:center;width:50%}.row b{width:76px;padding-left:4px}</style>${html}`,
);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`${out}: ${FIGHTER_IDS.length} champions at stage ${stage}`);
