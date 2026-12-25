/**
 * Two paws that meet in a high five. A 2.0 champion's arms are short, and no
 * two reach equally far: the pair steps in until their own paws touch, not to
 * one distance for all. Drawn only, as every pair's step is (plaza-scene.ts).
 */
import { framed } from "../champion-redesign/frame";
import { PLAZA_PAIR } from "../../../../packages/shared/src/plaza";
import {
  freePaw,
  otherPawHolds,
  turnsOutward,
  type ArmPose,
} from "./plaza-arms";
import { PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP } from "./plaza-cosmetics";
import type { EmoteMove } from "./plaza-emote-moves";
import {
  leanAbout,
  rigArms,
  rigEmote,
  rigScale,
  type PlazaRig,
} from "./plaza-rig";

/** From the middle of a raised paw to the tips of its toes (art units). */
const PAW = 7;
const mirrored = (arm: ArmPose): ArmPose => ({
  ...arm,
  x: -arm.x,
  rotation: -arm.rotation,
});

/** How far (Plaza px) from its own middle a fighter's paw reaches to its
 *  partner at the clap. Null if that paw holds something. */
function reach(rig: PlazaRig, move: EmoteMove, clapAt: number) {
  if (!rig.redesign) return null;
  const pose = rigEmote(rig, move, clapAt, PLAZA_PAIR.playSeconds - clapAt),
    arms = rigArms(rig, pose),
    turned = turnsOutward(move, rig.low);
  if (turned && otherPawHolds(rig)) return null;
  const paw = freePaw(
    rig.id,
    rig.redesign,
    turned ? mirrored(arms.armR) : arms.armL,
  );
  if (!paw) return null;
  // (The picture is the body's art, fitted to its frame.)
  const [px, py] = framed(paw.x - PAW, paw.y),
    scale = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP),
    side = turned ? -1 : 1,
    mid = leanAbout(scale);
  // As the rig draws it: squashed, then leaned, then shifted.
  const x = side * scale.tx(px) * pose.sx,
    y = scale.ty(py) * pose.sy - mid,
    out =
      x * Math.cos(pose.tilt) - y * Math.sin(pose.tilt) + pose.x * 2 * scale.A;
  return -side * out;
}

/** How near `rig` and its partner's come, centre to centre (Plaza px). */
export function pairMeet(
  move: EmoteMove,
  rig: PlazaRig,
  partner?: PlazaRig | null,
) {
  const { meet = 0, clapAt } = move;
  if (clapAt === undefined) return meet;
  const own = (of?: PlazaRig | null) =>
    (of?.ready ? reach(of, move, clapAt) : null) ?? meet / 2;
  return own(rig) + own(partner);
}
