// The attacks' pictures: a sheet or two a boss, sculpted by
// scripts/boss-skills/paint/build.ts, loaded behind the loading screen.
import type Phaser from "phaser";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import cragmuffCells from "../sheets/cragmuff.json";
import cragmuff from "../sheets/cragmuff.webp";
import inkpurrCells from "../sheets/inkpurr.json";
import inkpurr from "../sheets/inkpurr.webp";
import lumiwickCells from "../sheets/lumiwick.json";
import lumiwick from "../sheets/lumiwick.webp";
import prismellCells from "../sheets/prismell.json";
import prismell from "../sheets/prismell.webp";
import snoozakuCells from "../sheets/snoozaku.json";
import snoozaku from "../sheets/snoozaku.webp";
import twinsCells from "../sheets/storm-twins.json";
import twins from "../sheets/storm-twins.webp";
import tidelotlCells from "../sheets/tidelotl.json";
import tidelotl from "../sheets/tidelotl.webp";
import lagoonCells from "../sheets/tidelotl-lagoon.json";
import lagoon from "../sheets/tidelotl-lagoon.webp";
import { bossSkillsOf, type RedrawnBoss } from "../switch";

/** x, y, width, height, the ground point within it, and texels a world px. */
export type Cell = [number, number, number, number, number, number, number];
interface Sheet {
  /** Its texture's name in the scene. */
  key: string;
  url: string;
  cells: Record<string, Cell>;
}
const sheet = (name: string, url: string, cells: unknown): Sheet => ({
  key: `boss-skills-${name}`,
  url,
  cells: cells as Record<string, Cell>,
});
const SHEETS: Record<RedrawnBoss, readonly Sheet[]> = {
  grumblecrag: [sheet("cragmuff", cragmuff, cragmuffCells)],
  tidewyrm: [
    sheet("tidelotl", tidelotl, tidelotlCells),
    sheet("tidelotl-lagoon", lagoon, lagoonCells),
  ],
  prismatail: [sheet("prismell", prismell, prismellCells)],
  somnara: [sheet("snoozaku", snoozaku, snoozakuCells)],
  gloomshade: [sheet("inkpurr", inkpurr, inkpurrCells)],
  emberwing: [sheet("lumiwick", lumiwick, lumiwickCells)],
  "storm-twins": [sheet("storm-twins", twins, twinsCells)],
};
/** A picture by its name: the texture it is on, and where. */
export function pictureOf(boss: RedrawnBoss, name: string) {
  const on = SHEETS[boss].find((s) => name in s.cells);
  if (!on) throw Error(`no picture "${name}" on the ${boss} sheets`);
  return { texture: on.key, cell: on.cells[name] };
}

/** In a scene's preload: the boss's sheets, when its new attacks are on. */
export function queueBossSkillSheet(scene: Phaser.Scene, id: RaidBossId) {
  if (!bossSkillsOf(id)) return;
  for (const { key, url, cells } of SHEETS[id]) {
    if (scene.textures.exists(key)) continue;
    scene.load.once(`filecomplete-image-${key}`, () => {
      const texture = scene.textures.get(key);
      for (const [name, [x, y, w, h]] of Object.entries(cells))
        texture.add(name, 0, x, y, w, h);
    });
    scene.load.image(key, url);
  }
}
