/**
 * The Coliseum's pillars in a fight (raid-grumble-pillars-rig.ts), wearing the
 * modeled arena's pictures where there are any: the stone and its shade. How
 * they crack, sink into their rubble and rise again stays the rig's.
 */
import type Phaser from "phaser";
import { PillarRig } from "../raid-grumble-pillars-rig";
import { frameSheet, type PieceSheet } from "./modeled-pieces";
import { raidSheet, raidSheetJobs } from "./modeled-raid";

/** The rig's picture each modeled piece takes the place of. */
const WORN_BY = { cover: "block", shade: "shadow" };

function wear(scene: Phaser.Scene, { key, k, pieces }: PieceSheet) {
  for (const { name, x, y } of pieces) {
    const [kind, i] = name.split("-") as [keyof typeof WORN_BY, string];
    const worn = `pillar-${WORN_BY[kind]}${i}`;
    const img = scene.children.getByName(worn) as Phaser.GameObjects.Image;
    if (!img) throw new Error(`${key}: the pillar rig has no "${worn}"`);
    // The rig moves it about its own corner: the picture keeps its distance.
    const at = { x: img.x, y: img.y };
    img
      .setTexture(key, name)
      .setScale(1 / k)
      .setDisplayOrigin((at.x - x) * k, (at.y - y) * k);
  }
}

/** The rig, dressed. Its textures are painted by then (court-paint/). */
export function raisePillars(
  scene: Phaser.Scene,
  depth: (groundY: number) => number,
) {
  const rig = new PillarRig(scene, depth);
  for (const sheet of raidSheetJobs("raid-coliseum").map(raidSheet)) {
    frameSheet(scene.textures, sheet);
    wear(scene, sheet);
  }
  return rig;
}
