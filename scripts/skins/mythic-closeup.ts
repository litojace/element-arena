// Close-ups of a Mythical skin's pieces for review: each champion at each
// Awakening stage, front, side and behind, in a wide frame (the wings) or a
// head frame (the halo: VB="40 -10 120 100"), with the fighter at battle size
// beside each view.
//
//   npx tsx scripts/skins/mythic-closeup.ts <out.png> [champions] [stages] [views]
//
// The skin is `<champion>-goldmend` (the Goldmend proposal); VB sets the frame.
import { chromium } from "playwright";
import { creatureSvg } from "../../apps/client/src/creature-design";
const [, , out, ids = "voltkit", stages = "1,2,3", views = "down,left,up"] =
  process.argv;
let html = "";
for (const id of ids.split(","))
  for (const st of stages.split(",")) {
    html += `<div style="display:flex">`;
    for (const v of views.split(","))
      html += `<div style="width:300px;height:300px;background:#8fa0b4;border:1px solid #567">${creatureSvg(id as any, v as any, undefined, process.env.VB ?? "-50 -60 300 290", "normal", { skin: `${id}-goldmend`, stage: +st })}</div><div style="width:70px;height:70px;align-self:end;background:#5a6a7c">${creatureSvg(id as any, v as any, undefined, undefined, "normal", { skin: `${id}-goldmend`, stage: +st })}</div>`;
    html += `</div>`;
  }
const b = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const p = await b.newPage({ viewport: { width: 1200, height: 2000 } });
await p.setContent(
  `<style>body{margin:0}svg{width:100%;height:100%}</style><div id="a">${html}</div>`,
);
await p.locator("#a").screenshot({ path: out });
await b.close();
