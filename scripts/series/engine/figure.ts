/** One figure with the arms its scene bends: put down in the rig's own order
 *  of parts, so an arm goes behind its head as the game's own does. The same
 *  in every place. */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import type { Arms } from "../props/arms";
import { drawBentLeg } from "../props/leg";
import { drawSittingLeg } from "../props/sitting-leg";
import {
  bendArm,
  placeOf,
  type ArmLayer,
  type ArmPose,
  type Point,
} from "./arms";
import type { FigurePose } from "./figures";
import { bendLeg, legsOf, type LegPose } from "./legs";
import { liesWhen, overTorso } from "./limb-roots";
import { ALL_PARTS } from "./parts-shown";
import type { Placed, ScenePicture } from "./stage";
import type { Studio } from "./studio";

/** What a place tells the film of its cast: the rig's own arm is out of sight
 *  while the scene bends one in its stead. */
export const castOf = (stage: {
  placedAt(t: number): readonly Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
}): Pick<ScenePicture, "poseAt" | "castAt"> => ({
  castAt: (t) => stage.placedAt(t).map((p) => p.id),
  poseAt(t, id) {
    const pose = stage.poseAt(t, id),
      placed = stage.placedAt(t).find((p) => p.id === id);
    const bent: readonly Part[] = placed
      ? [
          ...(placed.arms ?? []).map((it) => it.arm),
          ...legsOf(placed, pose.facing).map((it) => it.leg),
        ]
      : [];
    if (!bent.length) return pose;
    return {
      ...pose,
      only: (pose.only ?? ALL_PARTS).filter((part) => !bent.includes(part)),
    };
  },
});

function drawArm(studio: Studio, arms: Arms, p: Placed, pose: ArmPose) {
  const bent = bendArm(studio, p, pose),
    layer = pose.layer ?? "own";
  // (A shoulder the scene gives is out of sight: there is no body to lie on.)
  const overBody =
    !pose.from &&
    (layer === "own"
      ? overTorso(studio.figures.order(p.id), pose.arm)
      : layer !== "behind");
  const lies = liesWhen(overBody);
  arms.draw(studio.c, bent, lies, pose.nut);
  return { ...bent, lies, overBody };
}
function drawArms(studio: Studio, arms: Arms, p: Placed, layer: ArmLayer) {
  for (const pose of p.arms ?? [])
    if ((pose.layer ?? "own") === layer) {
      const { lies, overBody, ...bent } = drawArm(studio, arms, p, pose);
      studio.armsDrawn.push({ ...bent, arm: pose.arm });
      studio.limbsDrawn.push({
        ...{ who: bent.who, part: pose.arm, long: bent.long },
        ...{ lies, overBody, joints: [bent.from, bent.elbow, bent.paw] },
      });
    }
}
function drawLeg(studio: Studio, p: Placed, pose: LegPose) {
  const { long, ...bent } = bendLeg(studio, p, pose),
    overBody = !!pose.near,
    lies = liesWhen(overBody);
  const { who, from: hip, size } = bent;
  if (pose.seated && pose.toes !== "up")
    drawSittingLeg(studio.c, {
      ...{ who, hip, size, near: overBody },
      ahead: bent.paw.x > hip.x ? 1 : -1,
    });
  else drawBentLeg(studio.c, { ...bent, lies });
  studio.limbsDrawn.push({
    ...{ who: bent.who, part: pose.leg, long, lies, overBody },
    joints: [bent.from, bent.elbow, bent.paw],
  });
}
/** Its legs alone, the far one first, or only those over its body: for
 *  engine/measure-seats.ts. */
export function drawLegs(studio: Studio, p: Placed, which: "all" | "near") {
  for (const pose of legsOf(p, studio.figures.facing(p.id)))
    if (which === "all" || pose.near) drawLeg(studio, p, pose);
}
/** The middle of what sits on its brow, from its neck, in rig units. */
export const BROW = { x: 0, y: -31 } as const;
/** The body, the tail behind it and the goggles on it: turned as asked. */
export function drawFigure(studio: Studio, arms: Arms, p: Placed) {
  const { flame, tail } = p.turned ?? {};
  if (tail)
    drawTurned(studio, p, "tail", studio.figures.joint(p.id, "tail"), tail);
  drawBody(
    studio,
    arms,
    p,
    p.turned
      ? ALL_PARTS.filter((part) => !(p.turned as Turned)[part])
      : ALL_PARTS,
  );
  if (flame) drawTurned(studio, p, "flame", browOf(studio, p), flame);
  studio.built?.push({ p, view: studio.c.getTransform() });
}
type Turned = Partial<Record<Part, number>>;
function browOf(studio: Studio, p: Placed) {
  const neck = studio.figures.joint(p.id, "head");
  return {
    x: neck.x - Math.sin(neck.turn) * BROW.y,
    y: neck.y + Math.cos(neck.turn) * BROW.y,
  };
}
/** One part, turned `by` radians `about` a place on its body. */
function drawTurned(
  studio: Studio,
  p: Placed,
  part: Part,
  about: Point,
  by: number,
) {
  const { c, figures } = studio,
    at = placeOf(studio, p, about);
  figures.drawOnly([part], { asPosed: true });
  c.save();
  c.translate(at.x, at.y);
  c.rotate(by);
  c.translate(-at.x, -at.y);
  studio.drawCell(p);
  c.restore();
  figures.drawAgain();
}
/** Those `parts`, and the arms among them. */
function drawBody(
  studio: Studio,
  arms: Arms,
  p: Placed,
  parts: readonly Part[],
) {
  const layerOf = (it: ArmPose) => it.layer ?? "own",
    own = (p.arms ?? []).filter((it) => ["own", "belly"].includes(layerOf(it))),
    legs = legsOf(p, studio.figures.facing(p.id));
  drawArms(studio, arms, p, "behind");
  if (!own.length && !legs.length && parts === ALL_PARTS) {
    studio.drawCell(p);
    return;
  }
  // Each is drawn after what the rig has under that arm.
  const { figures } = studio,
    order = figures.order(p.id).filter((part) => parts.includes(part));
  let from = 0;
  const upTo = (end: number) => {
    const next = order.slice(from, end);
    if (!next.length) return;
    figures.drawOnly(next, { asPosed: true });
    studio.drawCell(p);
    from = end;
  };
  const torso = order.indexOf("body");
  const bent = [
    ...own.map((pose) => ({
      at: layerOf(pose) === "belly" ? torso + 0.75 : order.indexOf(pose.arm),
      draw: () => drawArms(studio, arms, { ...p, arms: [pose] }, layerOf(pose)),
    })),
    // The far leg under the torso; the near one on it, under the near arm.
    ...legs.map((pose) => ({
      at: torso + (pose.near ? 0.5 : -0.5),
      draw: () => drawLeg(studio, p, pose),
    })),
  ];
  for (const { at, draw } of bent.sort((a, b) => a.at - b.at)) {
    upTo(Math.ceil(at));
    draw();
  }
  upTo(order.length);
  figures.drawAgain();
}
/** The arms laid over all of it: after the bag it holds, or the box or table
 *  it stands behind. Of one that comes out from under its torso only what is
 *  past the shoulder, and over that thing's edge, is drawn again. */
export function drawArmsOver(studio: Studio, arms: Arms, p: Placed) {
  drawArms(studio, arms, p, "over");
  const { c } = studio;
  for (const pose of p.arms ?? [])
    if (pose.overFrom !== undefined) {
      const { x } = bendArm(studio, p, pose).from;
      c.save();
      c.beginPath();
      c.rect(x < p.x ? x - 8000 : x, pose.overFrom, 8000, 8000);
      c.clip();
      drawArm(studio, arms, p, pose);
      c.restore();
    }
}
/** Those that come out from behind the bag. */
export const drawArmsRound = (studio: Studio, arms: Arms, p: Placed) =>
  drawArms(studio, arms, p, "round");
