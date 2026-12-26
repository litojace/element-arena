// A boss's picture that a fight is missing (its download failed, or the boss
// came while the fight ran): asked for again a few times, with a longer pause
// each time. The rigs show its shape meanwhile (silhouette.ts).
import type Phaser from "phaser";
import { pictureReady } from "../../art/picture-ready";

/** How long before each try, in milliseconds; after the last, the shape stays. */
export const PAUSES = [0, 1000, 3000, 8000, 20000];
/** The pictures each scene is asking for, or has given up on. */
const asked = new WeakMap<Phaser.Scene, Set<string>>();

/** Fetch the picture `key` into the scene's textures, unless it is on its way. */
export function fetchLate(scene: Phaser.Scene, key: string, url: string) {
  let keys = asked.get(scene);
  if (!keys) {
    asked.set(scene, (keys = new Set()));
    scene.events.once("shutdown", () => asked.delete(scene));
  }
  if (keys.has(key)) return;
  keys.add(key);
  attempt(scene, key, url, 0);
}
/** Is the scene that asked still the one running, and still without it? */
const wanted = (scene: Phaser.Scene, key: string) =>
  !!asked.get(scene)?.has(key) && !scene.textures.exists(key);
function attempt(scene: Phaser.Scene, key: string, url: string, tried: number) {
  scene.time.delayedCall(PAUSES[tried], async () => {
    if (!wanted(scene, key)) return;
    try {
      const image = await decoded(url);
      if (wanted(scene, key)) scene.textures.addImage(key, image);
    } catch (error) {
      const next = tried + 1,
        more = next < PAUSES.length;
      console.warn(
        `boss page "${key}": ${url} not loaded (try ${next} of ${PAUSES.length}), ${
          more ? "asking again" : "its shape stands in for it"
        }: ${error}`,
      );
      if (more && wanted(scene, key)) attempt(scene, key, url, next);
    }
  });
}
/** The picture `key` before any scene is there for it; none if it doesn't come. */
export async function pictureNow(key: string, url: string) {
  try {
    return await decoded(url);
  } catch (error) {
    console.warn(
      `boss page "${key}": ${url} not loaded ahead, its scene asks again: ${error}`,
    );
    return undefined;
  }
}
/** Decoded off the main thread, so the frame it lands in only uploads it. */
async function decoded(url: string) {
  const image = new Image();
  image.src = url;
  await pictureReady(image);
  return image;
}
