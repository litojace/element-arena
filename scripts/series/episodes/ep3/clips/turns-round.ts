/** A turn from the front to the side or back again. The rig has no view between
 *  the two, so it dips through it: eyes shut, the head goes first and down, the
 *  new side is there at the lowest, and head, body and ears come up after one
 *  another (the owner, 1 Jan: her turn jerked). */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import type { TailPose } from "../../../engine/tail-chain";
import { tailBetween } from "../../../engine/tail-moves";
import { ease } from "../../../engine/time";
import { faceSlides } from "../props/face-slides";

/** So long before its new side shows, and so long after it, in seconds. */
const DIPS = 0.2,
  COMES_UP = 0.3;
/** At the lowest, in rig units and radians. (The head turns on its neck and is
 *  never moved aside from it, or its face would stay behind.) */
const HEAD = { down: 4.5, nods: 0.2 } as const,
  BODY = { ahead: 2.4, low: 0.06 } as const,
  EARS = 0.3;
/** How far behind the head the body is, and the ears, in seconds. */
const LATE = { body: 0.05, ears: 0.09 } as const;

/** Its turn to the picture's left (-1) or right (1), its new side from `at` on;
 *  `act` goes on top of all it does. */
export function turnsRound(t: number, at: number, goes: 1 | -1) {
  const turned = t >= at,
    dipped = (late: number) =>
      turned
        ? 1 - ease(t, at + late, at + late + COMES_UP)
        : ease(t, at - DIPS + late, at),
    // (Ahead until it has turned; then it has still to get there.)
    way = turned ? -goes : goes;
  return {
    turned,
    /** Last of all drawn before it: what is on its head has turned so far. */
    before: [faceSlides(way * dipped(0))],
    act(s: MoveStage) {
      const head = dipped(0),
        body = dipped(LATE.body),
        ears = turned ? dipped(LATE.ears) : 0;
      if (!head && !body && !ears) return;
      s.p.head.y += HEAD.down * head;
      s.p.head.rotation += way * HEAD.nods * head;
      s.p.ears.rotation -= goes * EARS * ears;
      s.move(way * BODY.ahead * body, 0);
      s.squash(1 + 0.5 * BODY.low * body, 1 - BODY.low * body);
      s.shut(Math.min(1, 1.4 * head));
    },
  };
}
/** Rolled up behind its back: in front and from the side it is the same there,
 *  so the side it grows out on can change. */
const BEHIND_ITS_BACK: TailPose = { bends: [70, 106, 136, 156, 168] };
/** One as long as Voltkit's, stands up closer: or its tip looks out on the other
 *  side. */
export const UP_BEHIND: TailPose = { bends: [74, 100, 116, 126, 130] };
/** So long a tail goes in behind the back, and out on the other side: it is
 *  the last to get there. */
const TAIL = { goes: 0.34, comes: 0.5 } as const,
  /** Its flame is out once it is so far round. */
  FLAME_OUT = 0.18,
  /** And its root and its feet are hidden from here on. */
  HIDDEN = 0.25;
/** One that grows on the picture's other side after the turn sweeps round
 *  behind: `before` and `after` are how it is held. Its flame, `fire` high, is
 *  drawn in as it goes and is out behind the back, and comes up again. */
export function tailRound(
  t: number,
  at: number,
  {
    before,
    after,
    fire,
    rolled = BEHIND_ITS_BACK,
  }: { before: TailPose; after: TailPose; fire: number; rolled?: TailPose },
): TailPose {
  const behind =
    t < at ? ease(t, at - TAIL.goes, at) : 1 - ease(t, at, at + TAIL.comes);
  return {
    ...tailBetween(t < at ? before : after, rolled, behind),
    fire: fire * Math.max(0, 1 - behind / FLAME_OUT),
    behindBack: behind > HIDDEN,
  };
}
/** All a turn takes, from its first dip to its last ear. */
export const TURN_LASTS = DIPS + COMES_UP + LATE.ears;
