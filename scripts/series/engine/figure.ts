/** One figure with the arms its scene bends: put down in the rig's own order
 *  of parts, so an arm goes behind its head as the game's own does. The same
 *  in every place. */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import type { Arms } from "../props/arms";
import { drawBentLeg, drawStillBody } from "../props/leg";
import { drawStrap } from "../props/strap";
import { drawSittingLeg } from "../props/sitting-leg";
import {
  bendArm,
  placeOf,
  type ArmLayer,
  type ArmPose,
  type Point,
} from "./arms";
import type { FigurePose } from "./figures";
import { drawWithin } from "./within";
import { shadeOnBag } from "./holding";
import { bendLeg, legsOf, type LegPose } from "./legs";
import { liesWhen, overTorso } from "./limb-roots";
import { ALL_PARTS } from "./parts-shown";
import {
  bandsEdge,
  clipPastShoulder,
  drawBandsEdge,
  wearsScarf,
} from "./past-the-shoulder";
import type { Armed } from "./resting";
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

/** Whether an arm lies on its own torso: from the side the near one does,
 *  from the front one laid over it, or one the rig lays so. (Where the scene
 *  says the shoulder is, that is out of sight: there is no body to lie on.) */
function onItsTorso({ figures }: Studio, p: Placed, pose: ArmPose) {
  const layer = pose.layer ?? "own",
    facing = figures.facing(p.id);
  if (pose.from || layer === "behind") return false;
  if (facing === "left" || facing === "right") return pose.arm === "armR";
  return layer !== "own" || overTorso(figures.order(p.id), pose.arm);
}
/** Its body alone, for the root of a limb that grows out of it. */
const drawsTorso =
  (studio: Studio, p: Placed) => (on: CanvasRenderingContext2D) => {
    studio.figures.drawOnly(["body"], { asPosed: true });
    studio.drawCell(p, 0, undefined, on);
    studio.figures.drawAgain();
  };
/** The arm alone, nothing noted down. */
export function layArm(
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
  { on = studio.c, inked = false } = {},
) {
  const bent = bendArm(studio, p, pose),
    lies = liesWhen(onItsTorso(studio, p, pose)),
    // (Pyranda's has its strap on it, which goes under the arm.)
    itsBody = p.id === "pyranda" ? undefined : drawsTorso(studio, p);
  arms.draw(on, bent, lies, { nut: pose.nut, inked, itsBody });
  return bent;
}
/** Its whole line where it lies over what `things` draws. */
const inkOver = (
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
  things: (c: CanvasRenderingContext2D) => void,
) =>
  drawWithin(
    studio.c,
    (on) => layArm(studio, arms, p, pose, { on, inked: true }),
    things,
  );
/** Those of its arms that nothing of its own may cover past the elbow. */
export const armsOnTop = (studio: Studio, p: Placed) =>
  (p.arms ?? []).filter((pose) => !pose.from && onItsTorso(studio, p, pose));
/** Folded on its belly under the scarf it wears: from the front a scarf hangs
 *  before its arms (asked by the owner on 28 Dec). A raised one goes past it. */
export const underScarf = ({ figures }: Studio, p: Placed, pose: ArmPose) =>
  pose.layer === "belly" &&
  figures.facing(p.id) === "down" &&
  wearsScarf(p.id as Armed);
/** An arm where its body has it, and noted down for check-arms.mts. */
function drawWhole(studio: Studio, arms: Arms, p: Placed, pose: ArmPose) {
  const bent = layArm(studio, arms, p, pose),
    overBody = onItsTorso(studio, p, pose);
  studio.armsDrawn.push({ ...bent, arm: pose.arm });
  studio.limbsDrawn.push({
    ...{ who: bent.who, part: pose.arm, long: bent.long },
    ...{ lies: liesWhen(overBody), overBody },
    joints: [bent.from, bent.elbow, bent.paw],
  });
  return bent;
}
/** The same arm again, past its shoulder, over all there is by now. */
function drawPast(
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
  overThings = false,
) {
  const { c } = studio;
  c.save();
  const bent = bendArm(studio, p, pose),
    edge = bandsEdge(studio, p, bent);
  const scarf = (on: CanvasRenderingContext2D) => {
    studio.figures.drawOnly(["scarf"], { asPosed: true });
    studio.drawCell(p, 0, undefined, on);
  };
  clipPastShoulder(studio, p, bent, overThings);
  // (In one piece: each stroke of it cut by itself would leave a hairline.)
  drawWithin(c, (on) => layArm(studio, arms, p, pose, { on }));
  if (edge) inkOver(studio, arms, p, pose, scarf);
  c.restore();
  if (edge)
    drawWithin(
      c,
      (on) => drawBandsEdge(on, bent, edge),
      scarf,
      (on) => layArm(studio, arms, p, pose, { on }),
    );
}
/** The same arm again over an upright thing it goes round, from that thing's
 *  edge on: with its whole line there. */
function drawAhead(
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
  edge: number,
) {
  const { c } = studio;
  c.save();
  c.beginPath();
  const left = studio.figures.facing(p.id) === "left" ? edge - 8000 : edge;
  c.rect(left, p.y - 8000, 8000, 16000);
  c.clip();
  drawWithin(c, (on) => layArm(studio, arms, p, pose, { on, inked: true }));
  c.restore();
}
const inLayer = (p: Placed, layer: ArmLayer) =>
  (p.arms ?? []).filter((it) => (it.layer ?? "own") === layer);
/** Those laid over what is before their body. (One whose shoulder is out of
 *  sight is not on its body yet.) */
function drawLaidOver(
  studio: Studio,
  arms: Arms,
  p: Placed,
  layer: "over" | "round",
) {
  for (const pose of inLayer(p, layer)) {
    if (pose.from) {
      drawWhole(studio, arms, p, pose);
      continue;
    }
    if (pose.overAhead === undefined) drawPast(studio, arms, p, pose, true);
    else drawAhead(studio, arms, p, pose, pose.overAhead);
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
  else {
    const facing = studio.figures.facing(p.id),
      ahead = facing === "right" ? 1 : facing === "left" ? -1 : 0,
      leg = { ...bent, lies, ahead };
    drawBentLeg(studio.c, leg);
    if (overBody)
      drawWithin(
        studio.c,
        drawsTorso(studio, p),
        (on) => drawBentLeg(on, leg),
        (on) => drawStillBody(on, leg),
      );
  }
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
export function drawFigure(
  studio: Studio,
  arms: Arms,
  p: Placed,
  /** Draws what it hugs, under its near arm (engine/holding.ts). */
  hugs?: Hugs,
) {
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
    hugs,
  );
  if (flame) drawTurned(studio, p, "flame", browOf(studio, p), flame);
  studio.built?.push({ p, view: studio.c.getTransform() });
}
/** Draws what it hugs, on the film's canvas or another. */
type Hugs = (c?: CanvasRenderingContext2D) => void;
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
/**
 * Those `parts`, and the arms and legs among them, in one order for the whole
 * film. From the side: the far arm, the far leg, the torso, the near leg, the
 * bag it hugs, the near arm; the head and the scarf over its shoulder; then
 * that arm again past the shoulder, over the scarf. From the front an arm is
 * under the torso, or as the near one; folded on the belly, under the scarf.
 */
function drawBody(
  studio: Studio,
  arms: Arms,
  p: Placed,
  parts: readonly Part[],
  hugs?: Hugs,
) {
  const { figures } = studio,
    own = (p.arms ?? []).filter((it) => it.layer !== "behind" && !it.from),
    legs = legsOf(p, figures.facing(p.id));
  for (const pose of inLayer(p, "behind")) drawWhole(studio, arms, p, pose);
  if (!own.length && !legs.length && parts === ALL_PARTS) {
    studio.drawCell(p);
    return;
  }
  const order = figures.order(p.id).filter((part) => parts.includes(part)),
    torso = order.indexOf("body");
  let from = 0;
  const upTo = (end: number) => {
    const next = order.slice(from, end);
    if (!next.length) return;
    figures.drawOnly(next, { asPosed: true });
    studio.drawCell(p);
    from = end;
  };
  const near = own.filter((pose) => onItsTorso(studio, p, pose));
  const bent = [
    ...own.map((pose) => ({
      at: near.includes(pose) ? torso + 0.75 : order.indexOf(pose.arm),
      draw: () => {
        if (hugs && near.includes(pose))
          shadeOnBag(studio, p, bendArm(studio, p, pose));
        const bent = drawWhole(studio, arms, p, pose);
        if (hugs && near.includes(pose)) inkOver(studio, arms, p, pose, hugs);
        if (p.id === "pyranda" && pose.arm === "armL")
          drawStrap(studio, p, bent);
      },
    })),
    ...(hugs ? [{ at: torso + 0.7, draw: () => hugs() }] : []),
    // The far leg under the torso; the near one on it, under the near arm.
    ...legs.map((pose) => ({
      at: torso + (pose.near ? 0.5 : -0.5),
      draw: () => drawLeg(studio, p, pose),
    })),
  ];
  // Each is drawn after what the rig has under it.
  for (const { at, draw } of bent.sort((a, b) => a.at - b.at)) {
    upTo(Math.ceil(at));
    draw();
  }
  upTo(order.length);
  for (const pose of near)
    if (!underScarf(studio, p, pose)) drawPast(studio, arms, p, pose);
  figures.drawAgain();
}
/** The arms laid over all of it: after the bag it holds, or the box or table
 *  it stands behind. Of one that comes out from under its torso only what is
 *  past the shoulder, and over that thing's edge, is drawn again. */
export function drawArmsOver(studio: Studio, arms: Arms, p: Placed) {
  drawLaidOver(studio, arms, p, "over");
  const { c } = studio;
  for (const pose of p.arms ?? [])
    if (pose.overFrom !== undefined) {
      const { x } = bendArm(studio, p, pose).from;
      c.save();
      c.beginPath();
      c.rect(x < p.x ? x - 8000 : x, pose.overFrom, 8000, 8000);
      c.clip();
      layArm(studio, arms, p, pose);
      c.restore();
    }
}
/** Those that come out from behind the bag. */
export const drawArmsRound = (studio: Studio, arms: Arms, p: Placed) =>
  drawLaidOver(studio, arms, p, "round");
