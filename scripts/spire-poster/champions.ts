// The Spire's poster, step 1 of 3: the climbers, from the game's own drawings.
//
//   npx tsx scripts/spire-poster/champions.ts <work folder>/champ
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { creatureSvg } from "../../apps/client/src/creature-design";

const CLIMBERS: [CharacterId, "up" | "right"][] = [
  ["voltkit", "up"],
  ["tidefin", "up"],
  ["sunbara", "right"],
  ["terradon", "right"],
  ["coilemur", "right"],
  ["glacelle", "right"],
];
const BOX = "width:320px;height:330px";

const [, , outDir = "champ"] = process.argv;
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM ?? undefined,
});
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const [id, view] of CLIMBERS) {
  const svg = creatureSvg(id, view, undefined, "-60 -80 320 330");
  await page.setContent(
    `<body style="margin:0;background:transparent"><div id="one" style="${BOX}">${svg.replace("<svg", `<svg style="${BOX}"`)}</div>`,
  );
  await page
    .locator("#one")
    .screenshot({ path: `${outDir}/${id}-${view}.png`, omitBackground: true });
}
await browser.close();
