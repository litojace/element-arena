/**
 * Cindrake's wooden spoon in its paw. Its arms are short, so the handle is too,
 * and a paw holds it at its very end: only a small knob shows behind the paw,
 * and nothing crosses the forearm.
 */
import type { Arms } from "../../../props/arms";
import type { InTheBowl } from "../../../props/spoon-cream";
import { bendArm, type ArmPart, type ArmPose } from "../../../engine/arms";
import { drawWithin, type Draw } from "../../../engine/within";
import { grown } from "../../../engine/front-arms";
import { layArm } from "../../../engine/lay-arm";
import { put } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Point } from "../../../engine/perspective";
import { spoonPicture } from "./spoon-picture";
import { upToTheLips, viewToMouth, type Eaten } from "./spoon-to-mouth";

export interface HeldSpoon {
  arm: ArmPart;
  /** Turned from upright, in degrees; more is to the viewer's right. */
  turn: number;
  /** What lies in its bowl. */
  cake?: InTheBowl;
  /** Rolled about its handle, in degrees: 0 its open side to us, 180 its back
   *  (props/spoon-view.ts). */
  roll?: number;
  /** It lies there still, its grip on this spot of the place, and the paw comes
   *  down over it. */
  lies?: Point;
  /** On its way to its holder's mouth, or in it. */
  eaten?: Eaten;
  /** That paw is raised before its own head, from the side. */
  beforeHead?: boolean;
}
/** From here down its forearm, 0 its elbow: the bracer and the paw. */
const BRACER_FROM = 0.12;
/** Those two whole, with their lines all round, over the head they are before:
 *  what is nearer the elbow stays under its jaw. */
function drawPawAndBracer(
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
) {
  const { c } = studio,
    { elbow, paw } = bendArm(studio, p, pose),
    along = { x: paw.x - elbow.x, y: paw.y - elbow.y };
  const far = 3 * Math.hypot(along.x, along.y),
    view = c.getTransform();
  c.save();
  c.translate(elbow.x + along.x * BRACER_FROM, elbow.y + along.y * BRACER_FROM);
  c.rotate(Math.atan2(along.y, along.x));
  c.beginPath();
  c.rect(0, -far, far, 2 * far);
  c.setTransform(view);
  c.clip();
  layArm(studio, arms, p, pose, { inked: true });
  c.restore();
}
/** In the paw of whoever is just drawn at `p`. */
export function holdSpoon(
  studio: Studio,
  arms: Arms,
  p: Placed,
  held: HeldSpoon,
) {
  const pose = p.arms?.find(({ arm }) => arm === held.arm);
  if (!pose) throw new Error(`${p.id}: no ${held.arm} to hold the spoon`);
  const { c } = studio,
    { paw } = bendArm(studio, p, pose),
    { turn, roll, eaten, lies } = held,
    view = eaten?.near
      ? viewToMouth(studio, p, paw, held, eaten)
      : { turn, roll };
  const laid =
    (cake?: InTheBowl): Draw =>
    (on) => {
      on.save();
      if (lies) on.translate(...lies);
      else on.translate(paw.x, paw.y);
      on.scale(p.tall / 100, p.tall / 100);
      put(on, spoonPicture(view, cake));
      on.restore();
    };
  const all = () => laid(held.cake)(c);
  if (eaten?.fed) upToTheLips(c, studio, p, paw, eaten, all);
  else all();
  // The forearm again, over the handle its paw is closed round.
  drawWithin(
    c,
    (on) =>
      void layArm(studio, arms, p, pose, {
        ...{ on, inked: true },
        only: studio.figures.facing(p.id) === "down" ? "forearm" : undefined,
      }),
    (on) => grown(on, () => laid()(on)),
  );
  if (held.beforeHead) drawPawAndBracer(studio, arms, p, pose);
}
