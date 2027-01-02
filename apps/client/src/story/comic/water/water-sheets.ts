/**
 * The sheets of moving water, as the game loads them: a WebP of tiles and
 * its map, made by scripts/comic-blender (shallows_water, song_wash,
 * soup_hearth), never in the game.
 * A phone on Low graphics gets a lighter sheet of the same water.
 *
 * A sheet is held once, as an ImageBitmap its comic lets go when it closes:
 * an <img> may be decoded again in the middle of a wave, and the story's
 * usual copy of each picture (comic-stage.ts) would double it.
 */
import { lowGraphics } from "../../../graphics-quality";
import type { ComicPage } from "../comic-types";
import { ComicDropped, type Pace } from "../pace";
import type { WaterMap } from "./water-clip";

const URLS = import.meta.glob<string>("../scenery/drawn/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const MAPS = import.meta.glob<WaterMap>("../scenery/drawn/*.json", {
  eager: true,
  import: "default",
});

/** Chapter 2's waves and splash; the premiere's four small waves, and its
 *  hearth's fire and steam, which are drawn by moments just as water is. */
export type WaterName =
  | "shallows-breaker"
  | "shallows-swell"
  | "shallows-fountain"
  | "shallows-tide"
  | "song-wash"
  | "hearth-fire"
  | "hearth-steam"
  // (Current, over wet ground: it is drawn and played as the water is.)
  | "street-surge";

export interface WaterSheet {
  map: WaterMap;
  picture: ImageBitmap;
}

/** The sheet of `water` for this phone's graphics. */
const fileOf = (water: WaterName) =>
  `../scenery/drawn/${water}${lowGraphics() ? "-low" : ""}`;

/** A water's map, or an error naming what is missing. */
export function waterMap(water: WaterName): WaterMap {
  const map = MAPS[`${fileOf(water)}.json`];
  if (!map)
    throw new Error(
      `water-sheets: no map ${fileOf(water)}.json (have: ${Object.keys(MAPS).join(", ")}); run scripts/comic-blender/shallows_water/sheet.py`,
    );
  return map;
}

/** The waters `page` plays, once each. */
const watersOf = (page: ComicPage) =>
  new Set(page.panels.flatMap(({ waters = [] }) => waters.map(({ of }) => of)));
/** The files of the waters those pages play, to download ahead. */
export const waterFiles = (pages: readonly ComicPage[]) =>
  [...new Set(pages.flatMap((page) => [...watersOf(page)]))].map(
    (water) => URLS[`${fileOf(water)}.webp`],
  );

async function load(water: WaterName): Promise<WaterSheet> {
  const map = waterMap(water);
  const answer = await fetch(URLS[`${fileOf(water)}.webp`]);
  if (!answer.ok) throw new Error(`HTTP ${answer.status} for ${answer.url}`);
  return { map, picture: await createImageBitmap(await answer.blob()) };
}

/**
 * The moving water of a page, downloaded and decoded before it is shown. One
 * that fails is named in the console, and its panel plays without it.
 */
export async function loadWater(
  page: ComicPage,
  held: Map<WaterName, WaterSheet>,
  inTurn: Pace["fetch"],
): Promise<void> {
  for (const water of watersOf(page)) {
    if (held.has(water)) continue;
    try {
      held.set(water, await inTurn(() => load(water)));
    } catch (error) {
      if (error instanceof ComicDropped) continue;
      console.error(
        `water-sheets: "${water}" (page ${page.id}) didn't load: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
