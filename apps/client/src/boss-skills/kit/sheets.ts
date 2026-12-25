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
import thrownCells from "../sheets/tidelotl-thrown.json";
import thrown from "../sheets/tidelotl-thrown.webp";
import lagoonCells from "../sheets/tidelotl-lagoon.json";
import lagoon from "../sheets/tidelotl-lagoon.webp";
import type { BattleQuality } from "../../battle-quality";
import { addCanvasTexture } from "../../canvas-texture";
import { bossSkillsOf, type RedrawnBoss } from "../switch";
import { shareOf, shrunk, spotOf } from "./sheet-size";

/** x, y, width, height, the ground point within it, and texels a world px. */
export type Cell = [number, number, number, number, number, number, number];
interface Sheet {
  /** Its texture's name in the scene. */
  key: string;
  url: string;
  cells: Record<string, Cell>;
  /** Held as small on Medium as on Low (kit/sheet-size.ts). */
  coarse: boolean;
}
const sheet = (
  name: string,
  url: string,
  cells: unknown,
  coarse = false,
): Sheet => ({
  key: `boss-skills-${name}`,
  url,
  cells: cells as Record<string, Cell>,
  coarse,
});
const SHEETS: Record<RedrawnBoss, readonly Sheet[]> = {
  grumblecrag: [sheet("cragmuff", cragmuff, cragmuffCells)],
  tidewyrm: [
    sheet("tidelotl", tidelotl, tidelotlCells),
    sheet("tidelotl-thrown", thrown, thrownCells, true),
    sheet("tidelotl-lagoon", lagoon, lagoonCells),
  ],
  prismatail: [sheet("prismell", prismell, prismellCells)],
  somnara: [sheet("snoozaku", snoozaku, snoozakuCells)],
  gloomshade: [sheet("inkpurr", inkpurr, inkpurrCells)],
  emberwing: [sheet("lumiwick", lumiwick, lumiwickCells)],
  "storm-twins": [sheet("storm-twins", twins, twinsCells)],
};
/** How large each sheet is held (kit/sheet-size.ts), by its texture's name. */
const heldAt = new Map<string, number>();
/**
 * A picture by its name: the texture it is on, where it was painted, and how
 * many of the texture's px one painted px got, across and down.
 */
export function pictureOf(boss: RedrawnBoss, name: string) {
  const on = SHEETS[boss].find((s) => name in s.cells);
  if (!on) throw Error(`no picture "${name}" on the ${boss} sheets`);
  const cell = on.cells[name],
    [, , w, h] = spotOf(cell, heldAt.get(on.key) ?? 1);
  return { texture: on.key, cell, across: w / cell[2], down: h / cell[3] };
}

/**
 * In a scene's preload: the boss's sheets, when its new attacks are on, as
 * large as the fight's graphics level asks for.
 */
export function queueBossSkillSheet(
  scene: Phaser.Scene,
  id: RaidBossId,
  level: BattleQuality,
) {
  if (!bossSkillsOf(id)) return;
  for (const { key, url, cells, coarse } of SHEETS[id]) {
    if (scene.textures.exists(key)) continue;
    const share = shareOf(level, coarse),
      loads = share < 1 ? `${key}-painted` : key;
    scene.load.once(`filecomplete-image-${loads}`, () => {
      if (share < 1) {
        const painted = scene.textures.get(loads).getSourceImage();
        addCanvasTexture(
          scene.textures,
          key,
          shrunk(painted as HTMLImageElement, cells, share),
        );
        scene.textures.remove(loads);
      }
      heldAt.set(key, share);
      const texture = scene.textures.get(key);
      for (const [name, cell] of Object.entries(cells))
        texture.add(name, 0, ...spotOf(cell, share));
    });
    scene.load.image(loads, url);
  }
}
