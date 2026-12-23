// Snoozaku's own trunk, grown as long as its lane: one tube of its violet
// fur out of its face, as wide there as its muzzle and thinner all the way to
// its curled tip.
import { isLent, lendPart, type Root, rootOfPart } from "../../boss-lent-parts";
import { SNOOZAKU_FEET } from "../../boss-snoozaku";
import { SNOOZAKU_TIP_LIGHT, SNOOZAKU_TRUNK } from "../../boss-snoozaku-rig";
import { mix } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { trunkOf } from "./clouds";
import { paintFurryTrunk } from "./trunk-fur";
import {
  type Lane,
  LENDS,
  LIFTS,
  NODES,
  ON_TODAY,
  trunkLine,
} from "./trunk-line";
import { paintTrunk } from "./trunk-paint";

/** Where it grows out of the face, and whether that side is turned away. */
function rootOf(stage: Stage): Root {
  const root = rootOfPart(stage.fx.scene, SNOOZAKU_TRUNK);
  if (root) return root;
  const { x, ground, up } = trunkOf(stage),
    { boss } = stage;
  return {
    x: mix(boss.x, x, 0.72),
    y: ground - up - 9,
    behind: Math.sin(boss.angle ?? 0) < -0.35,
  };
}
/** The trunk over its lane: out of its face, `grown` so far and `fallen` so far. */
export function drawTrunk(
  stage: Stage,
  lane: Lane,
  grown: number,
  fallen: number,
) {
  const { scene } = stage.fx,
    long = grown > LENDS,
    // Coming or going under Reduce motion, the fainter of the two gives way.
    lends = long && stage.show >= 0.5;
  // The frame it gives its place back, the everyday one is still put away: it
  // is drawn that once more, so there is never a frame without a trunk. (With
  // Reduce motion the long one is still fading there: it would be a second.)
  if (!long && (stage.calm || !isLent(scene, SNOOZAKU_TRUNK))) return;
  const root = rootOf(stage),
    grows = root.grows ?? ON_TODAY,
    paint = grows.furry ? paintFurryTrunk : paintTrunk,
    line = trunkLine(
      root,
      lane,
      Math.max(grown, LENDS),
      fallen,
      0.05 * Math.sin(stage.sway * 9),
      grows,
    ),
    // In front of its face, or behind its head when it looks away.
    ground = root.behind
      ? stage.boss.y + SNOOZAKU_FEET - 14
      : stage.beforeBossGround;
  // It is its own trunk that grew: there is only ever one.
  if (lends)
    for (const part of [SNOOZAKU_TRUNK, SNOOZAKU_TIP_LIGHT])
      lendPart(scene, part);
  if (fallen < 1) return stage.stand(ground, (g) => paint(g, line, stage.low));
  // Fallen, it lies on the floor, under whoever it struck, and comes up over
  // its own face at the root.
  paint(stage.fx.floorSolid, line, stage.low);
  const reach = Math.hypot(lane.tx - lane.x, lane.ty - lane.y) || 1,
    over =
      Math.ceil((LIFTS / (reach * Math.max(grown, LENDS))) * (NODES - 1)) + 1;
  if (!root.behind)
    stage.stand(ground, (g) =>
      paint(g, line, stage.low, Math.min(over, line.length)),
    );
}
