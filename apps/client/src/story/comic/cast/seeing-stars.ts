/**
 * The stars somebody sees after a tumble (ComicActor.stars): five of them
 * going round over its head, the far ones behind it and the near ones in
 * front. Drawn live, so they turn while the page is read; a still holds them
 * where they are.
 */
import type Phaser from "phaser";
import type { ComicRig, RigMaker } from "./guest";

/** The top of a figure's head this frame, in the container its rig draws in. */
export interface CrownPlace {
  root: Phaser.GameObjects.Container;
  x: number;
  y: number;
}

/** An odd number: two never pass at one spot. */
export const STARS = 5;
/** Once round, ms. */
const ROUND_MS = 2600;
/** The ring they go round, and how far over the head it lies, rig units. */
const RING = { across: 27, deep: 7, over: 4 } as const;
const SIZE = 5;
/** How much bigger the nearest is, and smaller the farthest. */
const DEPTH = 0.2;
const GOLD = 0xffd75e;
const INK = 0x33261c;
const LINE = 1.1;

/** Where star `i` is at `now`, from the ring's middle, and whether it is near. */
export function starAt(i: number, now: number) {
  const turn = ((now / ROUND_MS + i / STARS) % 1) * Math.PI * 2;
  const near = Math.sin(turn);
  return {
    x: Math.cos(turn) * RING.across,
    y: near * RING.deep - RING.over,
    size: SIZE * (1 + near * DEPTH),
    // It rocks as it goes, never upside down.
    tilt: Math.cos(turn) * 0.35,
    near: near >= 0,
  };
}

/** A plump five-pointed star's corners. */
const corners = ({ x, y, size, tilt }: ReturnType<typeof starAt>) =>
  Array.from({ length: 10 }, (_, k) => {
    const a = tilt - Math.PI / 2 + (k * Math.PI) / 5,
      r = k % 2 ? size * 0.52 : size;
    return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
  });

/** `make`'s figure, seeing stars. */
export const withStars =
  (make: RigMaker): RigMaker =>
  (scene, depth, order): ComicRig => {
    const rig = make(scene, depth, order);
    const far = scene.add.graphics(),
      near = scene.add.graphics();
    return {
      ...rig,
      trigger: (move, now, ms) => rig.trigger(move, now, ms),
      render(frame, x, y, now, scale, alpha) {
        rig.render(frame, x, y, now, scale, alpha);
        const crown = rig.crownOn?.();
        far.clear();
        near.clear();
        if (!crown) return;
        crown.root.addAt(far, 0);
        crown.root.add(near);
        for (const g of [far, near]) g.setPosition(crown.x, crown.y);
        for (let i = 0; i < STARS; i++) {
          const star = starAt(i, now);
          const points = corners(star);
          (star.near ? near : far)
            .fillStyle(GOLD)
            .fillPoints(points, true)
            .lineStyle(LINE, INK)
            .strokePoints(points, true, true);
        }
      },
      destroy() {
        far.destroy();
        near.destroy();
        rig.destroy();
      },
    };
  };
