/**
 * The Keepers' art, painted once by a script (scripts/keeper-paint) and
 * shipped as pictures. Their raids paint it in code behind the loading
 * screen; a comic with seven of them paid over two seconds of that at every
 * opening (docs/story-comics.md, "Quick to open").
 *
 * A picture goes where a raid's painted-ahead atlas goes (boss-prepaint.ts),
 * so the rigs take it without knowing.
 */
import { pictureReady } from "../../art/picture-ready";
import { keepPrepainted, prepaintedKeys } from "../../boss-prepaint";
import { bossRedesignOf } from "../../boss-redesign/registry";
import { canvasOf } from "../comic/scenery/picture-canvas";
import { valueOf } from "./art-record";
import { KEEPER_ART, type KeeperArtId } from "./keeper-art-table";

const PICTURES = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const RECORDS = import.meta.glob<{ pictures: number; record: unknown }>(
  "./painted/*.json",
  { import: "default" },
);

async function picture(name: string) {
  const image = new Image();
  image.src = PICTURES[`./painted/${name}.webp`];
  await pictureReady(image);
  return canvasOf(image);
}

/**
 * Have `id`'s art ready for its rig to take. If its picture can't be had,
 * the rig paints it in code, as in a raid.
 */
export async function holdKeeperArt(id: KeeperArtId) {
  const { boss, key } = KEEPER_ART[id];
  if (bossRedesignOf(boss)) return; // Its design ships a page of its own.
  if (prepaintedKeys().includes(key)) return;
  try {
    const { pictures, record } = await RECORDS[`./painted/${id}.json`]();
    const canvases = await Promise.all(
      Array.from({ length: pictures }, (_, i) => picture(`${id}-${i}`)),
    );
    const art = valueOf(record, canvases);
    keepPrepainted(key, () => art);
  } catch (error) {
    console.warn(
      `keeper art: ${id}'s picture didn't load, so it is painted now: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/** A Keeper's rig, its art ready to take. */
export async function withKeeperArt<Rig>(id: KeeperArtId, rig: Promise<Rig>) {
  const [made] = await Promise.all([rig, holdKeeperArt(id)]);
  return made;
}
