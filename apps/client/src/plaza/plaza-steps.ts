/**
 * How far each Plaza body has gone since it was last drawn, as steps: the
 * walk every champion has (animation/walk.ts), for its rig (plaza-gait.ts)
 * and for the picture that rises with it.
 */
import { idOf } from "./plaza-rig";
import { CALM_SIZE } from "./plaza-emote-moves";
import type { PlazaView } from "./plaza-view";
import { PLAZA_RIG_PX } from "./plaza-cosmetics";
import { Walk, type Stride } from "../animation/walk";
import { gaitOf } from "../animation/walk-legs";

/** Not drawn for so long (s), or gone so far at once (px), it sets off anew. */
const UNSEEN = 0.25;
const LEAPS = 120;
/** How far from the body's middle a rig's feet stand (animation/assets.ts),
 *  the first one's on the left of the art, which faces left. */
const STANDS = { side: 5.2, front: 7.3 };
/** From the art's x to the Plaza's, and back: a body facing right is drawn
 *  mirrored. */
export const mirrored = (face: number) => (face > 0 ? -1 : 1);

export interface Stepping {
  character: string;
  x: number;
  y: number;
  /** In the air: a jump. */
  air?: unknown;
  /** How fast it goes (px a second). */
  sp: number;
  view?: string;
  face: number;
  steps?: { walk: Walk; of: string; x: number; y: number; at: number };
}

/** The steps of `b` at `time` (s). Nothing while it stands. */
export function stepsOf(b: Stepping, time: number): Stride | undefined {
  if (b.steps?.of !== b.character)
    b.steps = {
      walk: new Walk(gaitOf(idOf(b.character))),
      of: b.character,
      x: b.x,
      y: b.y,
      at: time,
    };
  const last = b.steps,
    since = Math.max(0, time - last.at),
    far = Math.hypot(b.x - last.x, b.y - last.y),
    anew = since > UNSEEN || far > LEAPS;
  const lateral = b.view === "left",
    out = (lateral ? STANDS.side : STANDS.front) * mirrored(b.face);
  const stride = last.walk.step(Math.min(since, 0.05), {
    dx: anew ? 0 : (b.x - last.x) / PLAZA_RIG_PX,
    dy: anew ? 0 : (b.y - last.y) / PLAZA_RIG_PX,
    walks: b.sp > 10,
    onFeet: !b.air,
    stands: [-out, out],
    lateral,
  });
  [last.x, last.y, last.at] = [b.x, b.y, time];
  return stride;
}

/** How high a body is for its steps (px); less in Reduce motion. */
export const riseOf = (stride: Stride | undefined, calm: boolean) =>
  (stride?.rise ?? 0) * PLAZA_RIG_PX * (calm ? CALM_SIZE : 1);

/** One that walks at a steady `speed` from 0 s on: its steps at later and
 *  later times (the review's strips). */
export function walkedFor(
  character: string,
  view: PlazaView,
  face: number,
  speed: number,
) {
  const body: Stepping = { character, x: 0, y: 0, view, face, sp: speed },
    EVERY = 1 / 60,
    ahead = face > 0 ? 1 : -1;
  let clock = 0,
    stride: Stride | undefined;
  return (time: number) => {
    for (; clock <= time; clock += EVERY) {
      stride = stepsOf(body, clock);
      if (view === "left") body.x += speed * EVERY * ahead;
      else body.y += speed * EVERY * (view === "down" ? 1 : -1);
    }
    return stride;
  };
}
