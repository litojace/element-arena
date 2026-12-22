// Where the parts of each boss are this frame, for the effects that come out
// of them: whichever way it is drawn (today's drawing or its redesign), its
// rig notes them as it draws and an attack's effect reads them here.
import type Phaser from "phaser";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";

export interface Spot {
  x: number;
  y: number;
}
/** In the coordinates of the layer the boss is drawn in; a part it doesn't have, or that faces away, is left out. */
export interface BossAnchors {
  head: Spot;
  /** Its weak point: gem, pearl, heart. */
  core: Spot;
  mouth?: Spot;
  /** Feet or paws, as many as it stands on or holds out. */
  feet?: Spot[];
  /** The end of its tail. */
  tail?: Spot;
  /** The top of its back or shell. */
  back?: Spot;
  /** The way it faces, 0..7 (45° steps, 0 = towards the camera, 2 = right). */
  facing: number;
}
/** Which body of a boss: Inkpurr's "shade-0" (the real one) and its copies "shade-1"…, or which of the twins (0, 1). */
export type BossSeat = string | number;

interface Noted {
  frame: number;
  at: BossAnchors;
}
const noted = new WeakMap<Phaser.Scene, Map<string, Noted>>();
const keyOf = (boss: RaidBossId, seat: BossSeat) => `${boss}:${seat}`;

/** A rig says where the parts of the body it just drew are. */
export function noteBossAnchors(
  scene: Phaser.Scene,
  boss: RaidBossId,
  at: BossAnchors,
  seat: BossSeat = "",
) {
  let bodies = noted.get(scene);
  if (!bodies) noted.set(scene, (bodies = new Map()));
  bodies.set(keyOf(boss, seat), { frame: scene.game.loop.frame, at });
}

/**
 * Where a boss's parts are, or undefined when it isn't drawn. An effect drawn
 * before its boss in a frame gets the frame before's.
 */
export function bossAnchors(
  scene: Phaser.Scene,
  boss: RaidBossId,
  seat: BossSeat = "",
): BossAnchors | undefined {
  const last = noted.get(scene)?.get(keyOf(boss, seat));
  return last && scene.game.loop.frame - last.frame <= 1 ? last.at : undefined;
}
