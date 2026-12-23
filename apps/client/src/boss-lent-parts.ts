// A part of a boss's body that an attack draws itself for a while (Snoozaku's
// trunk, grown as long as its lane): the rig leaves its own out meanwhile, so
// there is one of it, and says where the part is rooted.
import type Phaser from "phaser";

export interface Root {
  x: number;
  y: number;
  /** It grows on the side of the body turned away from us. */
  behind: boolean;
}
interface Parts {
  /** The frame each part was last drawn by an attack. */
  lent: Map<string, number>;
  roots: Map<string, Root>;
}
const parts = new WeakMap<Phaser.Scene, Parts>();
function partsOf(scene: Phaser.Scene) {
  let found = parts.get(scene);
  if (!found) parts.set(scene, (found = { lent: new Map(), roots: new Map() }));
  return found;
}
/** An attack draws `part` this frame, by the name its rig gives the image. */
export const lendPart = (scene: Phaser.Scene, part: string) => {
  partsOf(scene).lent.set(part, scene.game.loop.frame);
};
/** Whether an attack is drawing it: this frame, or the one before. */
export function isLent(scene: Phaser.Scene, part: string) {
  const last = parts.get(scene)?.lent.get(part);
  return last !== undefined && scene.game.loop.frame - last <= 1;
}
/** Where a part grows out of the body, as its rig drew it last. */
export const noteRoot = (scene: Phaser.Scene, part: string, root: Root) => {
  partsOf(scene).roots.set(part, root);
};
export const rootOfPart = (scene: Phaser.Scene, part: string) =>
  parts.get(scene)?.roots.get(part);
