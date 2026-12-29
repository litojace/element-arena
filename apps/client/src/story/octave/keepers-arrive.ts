/**
 * The seven Keepers' atlases, made behind the loading screen one after
 * another, a frame between them: painting all seven in one frame held the
 * page for over two seconds (docs/story-finale.md, "The Octave: seven
 * Keepers in one room"). On Low graphics each is held at half its size:
 * together they are the most a fight asks of a phone's memory.
 */
import type Phaser from "phaser";
import { lowGraphics } from "../../graphics-quality";
import { halveTexture } from "./half-texture";
import { holdKeeperArt } from "../keeper-art/keeper-art";
import { KEEPER_ROWS } from "./keeper-table";

/** How many of the seven each scene still waits for. */
const toCome = new WeakMap<Phaser.Scene, number>();

/** How many `scene` still waits for: until it is none, nobody may draw them. */
export const keepersToCome = (scene: Phaser.Scene) =>
  toCome.get(scene) ?? KEEPER_ROWS.length;

const nextFrame = (scene: Phaser.Scene) =>
  new Promise<void>((done) => scene.events.once("postupdate", done));

/** Bring the seven to `scene`, once. */
export function bringKeepers(scene: Phaser.Scene) {
  if (toCome.has(scene)) return;
  toCome.set(scene, KEEPER_ROWS.length);
  let gone = false;
  scene.events.once("shutdown", () => {
    gone = true;
    toCome.delete(scene);
  });
  void bringAll(scene, () => gone);
}

async function bringAll(scene: Phaser.Scene, gone: () => boolean) {
  for (const { atlas } of KEEPER_ROWS) {
    await nextFrame(scene);
    if (atlas.picture) await holdKeeperArt(atlas.picture);
    const place = await atlas.ready();
    if (gone()) return;
    // (At once: what is held is let go when a menu is drawn.)
    addAtlas(scene, place);
    toCome.set(scene, keepersToCome(scene) - 1);
  }
}

function addAtlas(scene: Phaser.Scene, place: (scene: Phaser.Scene) => void) {
  const { textures } = scene;
  const had = new Set(textures.getTextureKeys());
  place(scene);
  if (!lowGraphics()) return;
  for (const key of textures.getTextureKeys())
    if (!had.has(key)) halveTexture(textures, key);
}
