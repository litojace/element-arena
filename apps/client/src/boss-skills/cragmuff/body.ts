// Where Cragmuff's own body starts an effect, on whichever body is drawn: its
// rig says (boss-anchors.ts); until one does, the middle of where it stands.
import { amid, bossAnchors } from "../../boss-anchors/boss-anchors";
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import { seenFromBehind } from "../kit/facing";
import type { Point } from "../kit/plain";
import type { Stage } from "../kit/stage";

const partsOf = (stage: Stage) => bossAnchors(stage.fx.scene, "grumblecrag");

/** The floor under its front hooves: at the planted one, while the other is lifted. */
export function stampOf(stage: Stage): Point {
  const { x, y } = stage.boss,
    hooves = partsOf(stage)?.fists,
    between = amid(hooves ?? []);
  return hooves && between
    ? { x: between.x, y: Math.max(...hooves.map((hoof) => hoof.y)) }
    : { x, y: y + CRAGMUFF_FEET * 0.6 };
}

/** Its breast, and where on the floor what breaks off it comes to lie. */
export interface Breast extends Point {
  /** How far over that floor it is (px). */
  up: number;
  /** It is on the far side of it. */
  hidden: boolean;
}
/** How far before its hooves its breastplate lies, or past them from behind (px). */
const BEFORE = 16;
export function breastOf(stage: Stage): Breast {
  const { x, y } = stage.boss,
    parts = partsOf(stage),
    ground = y + CRAGMUFF_FEET;
  if (!parts) return { x, y: ground + BEFORE, up: 62, hidden: false };
  const hidden = seenFromBehind(parts),
    floor = ground + (hidden ? -BEFORE : BEFORE);
  return {
    x: parts.core.x,
    y: floor,
    up: Math.max(0, floor - parts.core.y),
    hidden,
  };
}
