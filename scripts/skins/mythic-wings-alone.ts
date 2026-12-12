// A Goldmend's wings alone, front, side and behind, each layer it sits on in
// that view (the back piece behind the body, the one in front of it), for
// judging their shape and perspective without the fighter.
//
//   npx tsx scripts/skins/mythic-wings-alone.ts <out.png> [champions] [stage]
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";

const [, , out = "wings.png", list = "voltkit", stage = "2"] = process.argv;
const VB = "-50 -60 300 290";
let html = "";
for (const id of list.split(",") as CharacterId[]) {
  html += `<div style="display:flex">`;
  for (const dir of ["down", "left", "up"] as const) {
    const render = creatureSvgRenderer(id, dir, "normal", {
      skin: `${id}-goldmend`,
      stage: +stage,
    });
    // The far layer first, then the near one, as the rig stacks them.
    const layers = ["wings", "scarf"]
      .map((part) => render(part as any, VB))
      .join("");
    html += `<div style="width:300px;height:290px;background:#3a4252;border:1px solid #567;position:relative">${layers.replace(/<svg/g, '<svg style="position:absolute;inset:0;width:100%;height:100%"')}</div>`;
  }
  html += `</div>`;
}
const b = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
await p.setContent(`<style>body{margin:0}</style><div id="a">${html}</div>`);
await p.locator("#a").screenshot({ path: out });
await b.close();
