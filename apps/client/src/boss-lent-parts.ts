// A part of a boss's body that an attack draws itself for a while (Snoozaku's
// nightcap, grown as long as its lane): the rig leaves its own out meanwhile, so
// there is one of it, and says where the part is rooted.
import type Phaser from "phaser";

/** Snoozaku's nightcap where it sits: its brim, and the horn it is on. */
export interface CapSeat {
  x: number;
  y: number;
  /** Half the brim's width (px). */
  brim: number;
  /** The way its horn points there (screen radians). */
  way: number;
  /** The side of the body its horn is on: −1 left, 1 right. */
  side: number;
}
export interface Root {
  x: number;
  y: number;
  /** It grows on the side of the body turned away from us. */
  behind: boolean;
  /** The way the body faces there (screen radians): the part leaves along it. */
  faces?: number;
  /** A body that slams with its nightcap says where that sits. */
  cap?: CapSeat;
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
/**
 * Whether an attack is drawing it: this frame, or the one before. A part its
 * rig paints in several images ("trunk", "trunk~1") is lent whole.
 */
export function isLent(scene: Phaser.Scene, image: string) {
  const lent = parts.get(scene)?.lent;
  if (!lent?.size) return false;
  const more = image.indexOf("~"),
    last = lent.get(more < 0 ? image : image.slice(0, more));
  return last !== undefined && scene.game.loop.frame - last <= 1;
}
/** Where a part grows out of the body, as its rig drew it last. */
export const noteRoot = (scene: Phaser.Scene, part: string, root: Root) => {
  partsOf(scene).roots.set(part, root);
};
export const rootOfPart = (scene: Phaser.Scene, part: string) =>
  parts.get(scene)?.roots.get(part);
