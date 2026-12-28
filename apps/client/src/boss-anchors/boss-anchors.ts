// Where the parts of each boss are this frame, for the effects that come out
// of them: whichever way it is drawn (today's drawing or its redesign), its
// rig notes them as it draws and an attack's effect reads them here.
import type Phaser from "phaser";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";

export interface Spot {
  x: number;
  y: number;
}
/**
 * In the coordinates of the layer the boss is drawn in. A part it doesn't have
 * is left out. From behind, `mouth`, `gaze` and `gem` are where what leaves
 * them comes out past the outline (boss-redesign/kit/edge.ts), never on the
 * back of its head; version 1 leaves them out there.
 */
export interface BossAnchors {
  head: Spot;
  /** Its weak point: gem, pearl, heart. */
  core: Spot;
  mouth?: Spot;
  /** Where its look leaves from: between the eyes it shows. */
  gaze?: Spot;
  /** Inkpurr's: the gem on its brow. */
  gem?: Spot;
  /** Cragmuff's: the middle of each curled horn. */
  horns?: Spot[];
  /** Cragmuff's: its two front hooves, its left then its right, also while it holds them up. */
  fists?: Spot[];
  /** Feet or paws, as many as it stands on or holds out. */
  feet?: Spot[];
  /** Snoozaku's: over the net its dreams lie in. */
  net?: Spot;
  /** The end of its tail: Inkpurr's moon, Lumiwick's open hem. */
  tail?: Spot;
  /** The top of its back or shell; Lumiwick's: the tip of the flame on its crown. */
  back?: Spot;
  /** The Storm Twins': where their current leaves them, Fizz's prongs and Crackle's outlet. */
  plug?: Spot;
  /** The Storm Twins': the rim they swing a chain round, if they have one, and half its width. */
  rim?: Spot & { wide: number };
  /** The Storm Twins': the bend of the crook they hold their rope by, if they have one. */
  crook?: Spot;
  /** The way it faces, 0..7 (45° steps, 0 = towards the camera, 2 = right). */
  facing: number;
}
/** The middle of some spots, or undefined when there are none. */
export const amid = (spots: Spot[]): Spot | undefined =>
  spots.length
    ? {
        x: spots.reduce((s, p) => s + p.x, 0) / spots.length,
        y: spots.reduce((s, p) => s + p.y, 0) / spots.length,
      }
    : undefined;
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
