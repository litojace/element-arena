/**
 * The arms on their bones from the front (skeleton.ts). The upper arm stays
 * under the torso; a forearm that folds in lies over it and what it hugs, and
 * the two part at the elbow. The scene draws the torso's sides itself then,
 * because their line is the arm's too: it fades before it reaches the chin, as
 * the game draws Mossloth's (asked by the owner on 28 December).
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { Arms } from "../props/arms";
import { LIMB_FURS } from "../props/furs";
import { drawFadingIn, runOf } from "../props/polyline";
import { bendArm, type ArmPart, type ArmPose } from "./arms";
import { layArm } from "./lay-arm";
import { onItsTorso, wearsCoat } from "./on-its-torso";
import type { Armed } from "./resting";
import { liesBefore } from "./skeleton";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";
import { torsoSide } from "./torso-side";
import { drawWithin, type Draw } from "./within";

/** Whether its torso is one of the open ones (film-torsos.ts), if it faces us. */
export const opensTorso = (p: Placed) =>
  !!p.arms?.some(({ bones, layer }) => bones && layer !== "behind");
export const foldsIn = ({ bones }: ArmPose) => !!bones && liesBefore(bones);

/** Of the torso's side, from the neck down, so much is thin: as the game's. */
const THINS: Record<Armed, number> = {
  // (Under its scarf nothing of that end shows.)
  voltkit: 0,
  pyranda: 0.34,
  mossloth: 0.34,
  cindrake: 0.34,
  coilemur: 0.34,
};
const SIDES: readonly ArmPart[] = ["armL", "armR"];
/** The line up both sides of an open torso; of one an arm folds in before, the
 *  crook goes on with it (props/crook.ts). */
export function drawTorsoSides(
  studio: Studio,
  arms: Arms,
  p: Placed,
  c = studio.c,
) {
  // (A coat has its own, drawn on it.)
  if (!studio.figures.torsoIsOpen(p.id) || wearsCoat(studio, p)) return;
  const pen = {
    ink: LIMB_FURS[p.id as Armed].arm.ink,
    wide: CHAMPION_OUTLINE * BODY_ART_IN_RIG * studio.sizeOf(p),
  };
  for (const arm of SIDES) {
    const pose = p.arms?.find((it) => it.arm === arm);
    if (pose && (foldsIn(pose) || onItsTorso(studio, p, pose))) {
      const crook = foldsIn(pose);
      layArm(studio, arms, p, pose, { on: c, only: "flank", crook });
      continue;
    }
    const side = torsoSide(studio, p, arm).reverse();
    drawFadingIn(c, side, runOf(side).at(-1)! * THINS[p.id as Armed], pen);
  }
}
/** A picture a little larger all round: two edges as soft as each other, one
 *  over the other, would leave a hairline between them. */
const GROWS = 1.5;
export function grown(c: CanvasRenderingContext2D, draw: () => void) {
  const view = c.getTransform();
  for (const [x, y] of [
    [GROWS, 0],
    [-GROWS, 0],
    [0, GROWS],
    [0, -GROWS],
  ]) {
    c.setTransform(new DOMMatrix([1, 0, 0, 1, x, y]).multiply(view));
    draw();
  }
  c.setTransform(view);
}

/** Its shadow on what is under it: how far down, soft, dark and wide, in art
 *  units and against the arm. */
const SHADE = {
  down: 2.2,
  soft: 1.5,
  color: "rgba(60,26,10,.34)",
  wide: 0.96,
} as const;
/** Canvas points the place's units, about: what a blur is given in. */
const SHARP = 3;
function drawItsShade(
  studio: Studio,
  p: Placed,
  pose: ArmPose,
  on: CanvasRenderingContext2D,
) {
  const { elbow, paw, wide, size } = bendArm(studio, p, pose),
    unit = size * BODY_ART_IN_RIG;
  on.save();
  on.filter = `blur(${(SHADE.soft * unit * SHARP).toFixed(1)}px)`;
  on.strokeStyle = SHADE.color;
  on.lineWidth = wide * SHADE.wide;
  on.lineCap = "round";
  on.beginPath();
  on.moveTo(elbow.x, elbow.y + SHADE.down * unit);
  on.lineTo(paw.x, paw.y + SHADE.down * unit);
  on.stroke();
  on.restore();
}
/** The forearm that folds in, over what `on` draws, that body and what it
 *  holds; and its crook, or only what of that is `within` those too. */
export function drawFrontForearm(
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
  { on: things, within = false }: { on: readonly Draw[]; within?: boolean },
) {
  const { c } = studio,
    under: Draw = (on) => grown(on, () => things.forEach((draw) => draw(on)));
  const lay =
    (only: "forearm" | "crook"): Draw =>
    (on) =>
      void layArm(studio, arms, p, pose, { on, only, crook: true });
  drawWithin(
    c,
    (on) => drawItsShade(studio, p, pose, on),
    (on) => things.forEach((draw) => draw(on)),
  );
  drawWithin(c, lay("forearm"), under);
  if (within) drawWithin(c, lay("crook"), under);
  else lay("crook")(c);
}
