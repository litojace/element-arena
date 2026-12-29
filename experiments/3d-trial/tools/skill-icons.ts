// The game's own pictures of Voltkit's three attacks, for the touch buttons.
//   npx tsx experiments/3d-trial/tools/skill-icons.ts        (from the repo's root)
import { chromium } from "playwright";
import { skillArt, skillArtDefs } from "../../../apps/client/src/skill-art";

const OUT = new URL("../page/assets/", import.meta.url).pathname;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const page = await browser.newPage({ viewport: { width: 192, height: 192 } });
for (const [name, file] of [["Spark Dart", "dart"], ["Static Lance", "lance"], ["Thunderstorm", "storm"]] as const) {
  await page.setContent(`<style>body{margin:0;background:#0d0d0f}svg.art,body>div>svg{width:192px;height:192px;display:block}</style>${skillArtDefs()}<div>${skillArt(name)}</div>`);
  await page.screenshot({ path: `${OUT}skill-${file}.png`, clip: { x: 0, y: 0, width: 192, height: 192 } });
}
await browser.close();
