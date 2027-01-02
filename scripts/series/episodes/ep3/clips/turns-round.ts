/** A turn from the front to the side or back again. The rig has no view between
 *  the two, so it dips through it: eyes shut, the head goes first and down, the
 *  new side is there at the lowest, and head, body and ears come up after one
 *  another (the owner, 1 Jan: her turn jerked). */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import type { TailPose } from "../../../engine/tail-chain";
import { tailBetween } from "../../../engine/tail-moves";
import { ease, mix } from "../../../engine/time";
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

/** How far down it has dipped (0 to 1): its head, its body and its ears; and
 *  how far round all that is on its front has slid, -1 to 1 to the right. */
interface Dip {
  head: number;
  body: number;
  ears: number;
  slid: number;
  /** Which way its body leans, -1 to 1 to the right. */
  leans: number;
}
/** What a turn to `goes` does to it at that moment. */
const dips = (goes: 1 | -1, { head, body, ears, slid, leans }: Dip) => ({
  /** How shut its eyes are, for one whose eyes have more to do just then. */
  shut: Math.min(1, 1.4 * head),
  /** Last of all drawn before it: what is on its head has turned so far. */
  before: [faceSlides(slid)],
  act(s: MoveStage) {
    if (!head && !body && !ears) return;
    s.p.head.y += HEAD.down * head;
    s.p.head.rotation += HEAD.nods * slid;
    s.p.ears.rotation -= goes * EARS * ears;
    s.move(BODY.ahead * leans, 0);
    s.squash(1 + 0.5 * BODY.low * body, 1 - BODY.low * body);
    s.shut(Math.min(1, 1.4 * head));
  },
});
/** Its turn to the picture's left (-1) or right (1), its new side from `at` on;
 *  `act` goes on top of all it does. */
export function turnsRound(t: number, at: number, goes: 1 | -1) {
  const turned = t >= at,
    dipped = (late: number) =>
      turned
        ? 1 - ease(t, at + late, at + late + COMES_UP)
        : ease(t, at - DIPS + late, at),
    // (Ahead until it has turned; then it has still to get there.)
    way = turned ? -goes : goes,
    [head, body] = [dipped(0), dipped(LATE.body)];
  return {
    turned,
    /** How far round it is, 0 to 1, for what it carries on its head. */
    round: turned ? 1 - head / 2 : head / 2,
    ...dips(goes, {
      ...{ head, body, ears: turned ? dipped(LATE.ears) : 0 },
      ...{ slid: way * head, leans: way * body },
    }),
  };
}
const SIDES = ["right", "left"] as const;
/** From one side to the other the front shows between, so long. */
const FRONT_SHOWS = 4 / 30;
/** Its turn from its one side to its other, to the picture's left (-1) or right
 *  (1): down, round through the front at the lowest, about `at`, and up. */
export function turnsThrough(t: number, at: number, goes: 1 | -1) {
  const [from, to] = [at - FRONT_SHOWS / 2, at + FRONT_SHOWS / 2],
    shows: "before" | "front" | "after" =
      t < from ? "before" : t < to ? "front" : "after",
    dipped = (late: number) =>
      shows === "before"
        ? ease(t, from - DIPS + late, from)
        : shows === "front"
          ? 1
          : 1 - ease(t, to + late, to + late + COMES_UP),
    [head, body] = [dipped(0), dipped(LATE.body)],
    // (Over the front it goes from the one edge to the other.)
    way = {
      before: goes,
      front: goes * mix(-1, 1, (t - from) / FRONT_SHOWS),
      after: -goes,
    }[shows];
  const [was, is] = goes < 0 ? SIDES : ([SIDES[1], SIDES[0]] as const);
  return {
    shows,
    facing: { before: was, front: "down" as const, after: is }[shows],
    ...dips(goes, {
      ...{ head, body, ears: shows === "after" ? dipped(LATE.ears) : 0 },
      ...{ slid: way * head, leans: way * body },
    }),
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
/** A tail `k` of the way from `pose` to rolled up behind its back. */
export const putBehind = (
  pose: TailPose,
  rolled: TailPose,
  k: number,
): TailPose => ({
  ...tailBetween(pose, rolled, k),
  behindBack: k > HIDDEN,
});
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
    through = false,
    comes = TAIL.comes,
  }: {
    before: TailPose;
    after: TailPose;
    fire: number;
    rolled?: TailPose;
    /** It turns through its front (turnsThrough): behind it all that time. */
    through?: boolean;
    /** So long it takes to come out again, when the shot is soon over. */
    comes?: number;
  },
): TailPose {
  const stays = through ? FRONT_SHOWS / 2 : 0,
    behind =
      ease(t, at - stays - TAIL.goes, at - stays) *
      (1 - ease(t, at + stays, at + stays + comes));
  return {
    ...putBehind(t < at ? before : after, rolled, behind),
    fire: fire * Math.max(0, 1 - behind / FLAME_OUT),
  };
}
/** All a turn takes, from its first dip to its last ear. */
export const TURN_LASTS = DIPS + COMES_UP + LATE.ears;
