/**
 * The game's own drawings of a champion in the frame of the turned solid's
 * pictures (seen.py), its feet in the same spot:
 *   npx tsx scripts/series/puppet/turn/game-views.mts <who> <folder>
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { creatureSvg } from "../../../../apps/client/src/creature-design";
import { withFilmPage } from "../../page";

const VIEWS = ["left", "down", "right", "up"] as const;
const [who, folder] = process.argv.slice(2);
if (!who || !folder) throw new Error("Say a champion and a folder");
const { stands } = JSON.parse(
  readFileSync(new URL(`${who}.json`, import.meta.url), "utf8"),
) as { stands: { x: number; y: number } };
/** Art units across, under the feet, and pixels. */
const WIDE = 240,
  UNDER = 20,
  PIXELS = 600;
const frame = `${stands.x - WIDE / 2} ${stands.y + UNDER - WIDE} ${WIDE} ${WIDE}`;

mkdirSync(folder, { recursive: true });
await withFilmPage(async (page) => {
  await page.setViewportSize({ width: PIXELS, height: PIXELS });
  for (const view of VIEWS) {
    const svg = creatureSvg(who as Parameters<typeof creatureSvg>[0], view)
      .replace(/viewBox="[^"]*"/, `viewBox="${frame}"`)
      .replace(/<ellipse class="fighter-shadow"[^>]*>/, "");
    await page.setContent(
      `<style>*{margin:0}body{background:#ccd4de}svg{display:block;width:${PIXELS}px;height:${PIXELS}px}</style>${svg}`,
    );
    await page.screenshot({ path: join(folder, `${view}.png`) });
  }
});
