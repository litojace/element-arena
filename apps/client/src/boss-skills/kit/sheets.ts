// The attacks' pictures: one sheet a boss, sculpted by
// scripts/boss-skills/paint/build.ts, loaded behind the loading screen.
import type Phaser from "phaser";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import cragmuffCells from "../sheets/cragmuff.json";
import cragmuff from "../sheets/cragmuff.webp";
import tidelotlCells from "../sheets/tidelotl.json";
import tidelotl from "../sheets/tidelotl.webp";
import { bossSkillsOf, type RedrawnBoss } from "../switch";

/** x, y, width, height, the ground point within it, and texels a world px. */
export type Cell = [number, number, number, number, number, number, number];
interface Sheet {
  url: string;
  cells: Record<string, Cell>;
}
const SHEETS: Record<RedrawnBoss, Sheet> = {
  grumblecrag: {
    url: cragmuff,
    cells: cragmuffCells as unknown as Record<string, Cell>,
  },
  tidewyrm: {
    url: tidelotl,
    cells: tidelotlCells as unknown as Record<string, Cell>,
  },
};
export const sheetKey = (boss: RedrawnBoss) => `boss-skills-${boss}`;
export const cellOf = (boss: RedrawnBoss, name: string): Cell => {
  const cell = SHEETS[boss].cells[name];
  if (!cell) throw Error(`no picture "${name}" on the ${boss} sheet`);
  return cell;
};

/** In a scene's preload: the boss's sheet, when its new attacks are on. */
export function queueBossSkillSheet(scene: Phaser.Scene, id: RaidBossId) {
  if (!bossSkillsOf(id)) return;
  const boss = id as RedrawnBoss,
    key = sheetKey(boss);
  if (scene.textures.exists(key)) return;
  const { url, cells } = SHEETS[boss];
  scene.load.once(`filecomplete-image-${key}`, () => {
    const texture = scene.textures.get(key);
    for (const [name, [x, y, w, h]] of Object.entries(cells))
      texture.add(name, 0, x, y, w, h);
  });
  scene.load.image(key, url);
}
