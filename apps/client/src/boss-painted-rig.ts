import type Phaser from "phaser";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
/**
 * Bosses drawn from painted atlases. Every raid boss is vector art now
 * (boss-vector-*.ts), so none is left: this keeps the loader's shape for any
 * painted boss added later.
 */
export type PaintedBossId = never;
export const isPaintedBoss = (_id: RaidBossId): _id is PaintedBossId => false;
export const BOSS_PAINTED_ART: Record<PaintedBossId, string> = {};
const keyFor = (id: RaidBossId) => `raid-painted-${id}`;
export const BOSS_DIRECTION_ART: Record<PaintedBossId, string> = {};
const directionKey = (id: RaidBossId) => `raid-directions-${id}`;
const keysFor = (id: RaidBossId) => [keyFor(id), directionKey(id)];
const pending = new WeakMap<Phaser.Scene, Set<string>>(),
  failed = new WeakMap<Phaser.Scene, Set<string>>(),
  encounters = new WeakMap<Phaser.Scene, RaidBossId | undefined>();
export function retainBossArt(scene: Phaser.Scene, id: RaidBossId | undefined) {
  if (encounters.has(scene) && encounters.get(scene) === id) return;
  if (!encounters.has(scene))
    scene.events.once("shutdown", () => {
      for (const boss of Object.keys(BOSS_PAINTED_ART) as RaidBossId[])
        for (const key of keysFor(boss))
          if (scene.textures.exists(key)) scene.textures.remove(key);
      encounters.delete(scene);
      failed.delete(scene);
      pending.delete(scene);
    });
  encounters.set(scene, id);
  for (const boss of Object.keys(BOSS_PAINTED_ART) as RaidBossId[])
    if (boss !== id)
      for (const key of keysFor(boss))
        if (scene.textures.exists(key)) scene.textures.remove(key);
}
function queueImage(
  scene: Phaser.Scene,
  id: RaidBossId,
  key: string,
  url: string,
) {
  if (scene.textures.exists(key) || failed.get(scene)?.has(key)) return false;
  let queued = pending.get(scene);
  if (!queued) pending.set(scene, (queued = new Set()));
  if (queued.has(key)) return false;
  queued.add(key);
  const complete = () => {
    queued!.delete(key);
    scene.load.off("loaderror", error);
    if (
      encounters.has(scene) &&
      encounters.get(scene) !== id &&
      scene.textures.exists(key)
    )
      scene.textures.remove(key);
  };
  const error = (file: Phaser.Loader.File) => {
    if (file.key !== key) return;
    complete();
    scene.load.off(`filecomplete-image-${key}`, complete);
    let misses = failed.get(scene);
    if (!misses) failed.set(scene, (misses = new Set()));
    misses.add(key);
  };
  scene.load.once(`filecomplete-image-${key}`, complete);
  scene.load.on("loaderror", error);
  scene.load.image(key, url);
  return true;
}
export function queueBossArt(scene: Phaser.Scene, id: RaidBossId) {
  // Vector bosses have nothing to load.
  if (!isPaintedBoss(id)) return false;
  const base = queueImage(scene, id, keyFor(id), BOSS_PAINTED_ART[id]);
  const directions = queueImage(
    scene,
    id,
    directionKey(id),
    BOSS_DIRECTION_ART[id],
  );
  return base || directions;
}
