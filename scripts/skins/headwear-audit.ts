// How every skin's headwear sits on the head, measured from the art in all
// four views (headwear-measure.ts): prints the hats that show scalp above
// their brim, and writes the whole table as JSON.
//   npx tsx scripts/skins/headwear-audit.ts [out.json] [champion,champion]
// REDESIGN=1 measures them on the polished champions (champion-redesign/plush).
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  HEADWEAR_VIEWS,
  headwearArt,
  measureHeadwear,
  type HeadwearFit,
} from "./headwear-measure";

const [, , out = "", only = ""] = process.argv;
const ids = (Object.keys(CHARACTERS) as CharacterId[]).filter(
  (id) => !only || only.split(",").includes(id),
);
if (process.env.REDESIGN)
  for (const id of ids) useRedesign(id, POLISHED[id] ?? null);
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage();
await page.evaluate("window.__name = (f) => f");
const table: Record<string, HeadwearFit> = {};
for (const id of ids) {
  const items = CHAMPION_SKINS.filter(
    (s) => s.champion === id && SKIN_ART[s.id],
  ).flatMap((s) => {
    const stage = SKIN_ART[s.id].stageAccessories?.length ? 3 : 1;
    return HEADWEAR_VIEWS.map((v) => headwearArt(id, { skin: s.id, stage }, v));
  });
  for (let i = 0; i < items.length; i += 24)
    Object.assign(
      table,
      await page.evaluate(measureHeadwear, items.slice(i, i + 24)),
    );
  console.error(id, "measured");
}
await browser.close();
if (out) writeFileSync(out, JSON.stringify(table, null, 1));
const rows = Object.entries(table)
  .filter(([, f]) => f.cap >= 0.5 && f.scalp > 0)
  .sort((a, b) => b[1].scalp - a[1].scalp);
for (const [key, f] of rows)
  console.log(
    `${key.padEnd(42)} cap ${f.cap} scalp ${String(f.scalp).padStart(6)} widest ${f.scalpWidth} at ${f.scalpAt}`,
  );
