/** One figure with the arms its scene bends: put down in the rig's own order
 *  of parts, so an arm goes behind its head as the game's own does. The same
 *  in every place. */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import type { Arms } from "../props/arms";
import { drawEarsBehind } from "../props/box-on-head";
import { drawBentLeg, drawGrownLeg } from "../props/leg";
import { drawSittingLeg, thighBegins } from "../props/sitting-leg";
import {
  bendArm,
  placeOf,
  type ArmLayer,
  type ArmPose,
  type Point,
} from "./arms";
import { drawChinOverScarf } from "./chin";
import type { FigurePose } from "./figures";
import { drawWithin, type Draw } from "./within";
import { shadeOnBag } from "./holding";
import { bendLeg, legsOf, type LegPose } from "./legs";
import {
  drawFrontForearm,
  drawTorsoSides,
  foldsIn,
  grown,
  opensTorso,
} from "./front-arms";
import { markLimb, markRigPart, markTail, tailOf } from "./figure-ends";
import { drawsTorso, layArm } from "./lay-arm";
import { onItsTorso, wearsCoat } from "./on-its-torso";
import { EARS, laySpreadEars } from "./lay-parts";
import { liesWhen, type DrawnLimb } from "./limb-roots";
import { onTorso } from "./on-torso";
import { ALL_PARTS } from "./parts-shown";
import {
  bandsEdge,
  clipPastShoulder,
  drawBandsEdge,
  raisedUnderBand,
  wearsScarf,
} from "./past-the-shoulder";
import type { Armed } from "./resting";
import { markFace, markFeet } from "./subjects";
import type { Placed, ScenePicture } from "./stage";
import { clipToShown, type Studio } from "./studio";
import { clamp } from "./time";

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
      open: placed && opensTorso(placed),
      only: (pose.only ?? ALL_PARTS).filter((part) => !bent.includes(part)),
    };
  },
});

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
const wider =
  (draw: Draw): Draw =>
  (on) =>
    grown(on, () => draw(on));
/** Those of its arms that nothing of its own may cover past the elbow. */
export const armsOnTop = (studio: Studio, p: Placed) =>
  (p.arms ?? []).filter((pose) => onItsTorso(studio, p, pose));
/** An arm where its body has it, and noted down for check-arms.mts. */
function drawWhole(studio: Studio, arms: Arms, p: Placed, pose: ArmPose) {
  const bent = layArm(studio, arms, p, pose, {
      crook:
        studio.figures.torsoIsOpen(p.id) &&
        foldsIn(pose) &&
        !wearsCoat(studio, p),
    }),
    overBody = onItsTorso(studio, p, pose);
  studio.armsDrawn.push({ ...bent, arm: pose.arm });
  const limb: DrawnLimb = {
    ...{ who: bent.who, part: pose.arm, long: bent.long },
    ...{ lies: liesWhen(overBody), overBody },
    joints: [bent.from, bent.elbow, bent.paw],
  };
  studio.limbsDrawn.push(limb);
  markLimb(studio, p, limb);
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
  drawUnderScarf(studio, arms, p, pose);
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
/** From the side, the near arm on its bones, over the scarf's end that hangs on
 *  its chest: its shoulder is under the scarf's band, whose edge stays whole. */
function drawOverScarf(studio: Studio, arms: Arms, p: Placed, pose: ArmPose) {
  if (!wearsScarf(studio, p.id as Armed)) return;
  const { c, figures } = studio,
    [a, b] = SCARF_BAND.map((at) =>
      placeOf(studio, p, onTorso(figures, p.id, at)),
    ),
    way = { x: a.y - b.y, y: b.x - a.x },
    side = figures.facing(p.id) === "right" ? -1 : 1,
    far = 40;
  c.save();
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  c.lineTo(b.x + way.x * side * far, b.y + way.y * side * far);
  c.lineTo(a.x + way.x * side * far, a.y + way.y * side * far);
  c.clip();
  const scarf = drawsScarf(studio, p);
  inkOver(studio, arms, p, pose, scarf);
  c.restore();
  drawWithin(
    c,
    (on) => drawBandsEdge(on, bendArm(studio, p, pose), { from: a, to: b }),
    scarf,
    (on) => layArm(studio, arms, p, pose, { on, inked: true }),
  );
  drawUnderScarf(studio, arms, p, pose);
}
/** From the side, a near arm raised before its chest is under all of the scarf:
 *  no shoulder shows over it, and no edge of it cuts that arm thin (the owner,
 *  28 Dec). */
function drawUnderScarf(studio: Studio, arms: Arms, p: Placed, pose: ArmPose) {
  const raised = raisedUnderBand(studio, p, bendArm(studio, p, pose));
  if (!raised) return;
  const { c } = studio;
  c.save();
  c.globalAlpha *= raised;
  drawWithin(
    c,
    drawsScarfOnce(studio, p),
    wider((on) => layArm(studio, arms, p, pose, { on, inked: true })),
  );
  c.restore();
}
/** As it is, for the picture; `drawsScarf` is a little wider, for a mask. */
const drawsScarfOnce =
  (studio: Studio, p: Placed): Draw =>
  (on) => {
    studio.figures.drawOnly(["scarf"], { asPosed: true });
    studio.drawCell(p, 0, undefined, on);
    studio.figures.drawAgain();
  };
const drawsScarf =
  (studio: Studio, p: Placed) => (on: CanvasRenderingContext2D) => {
    studio.figures.drawOnly(["scarf"], { asPosed: true });
    grown(on, () => studio.drawCell(p, 0, undefined, on));
    studio.figures.drawAgain();
  };
/** What it hugs is before its chest, so before the scarf that hangs there too
 *  (asked by the owner on 28 Dec); the forearms round it are before both. */
function drawHugOverScarf(
  studio: Studio,
  arms: Arms,
  p: Placed,
  hugs: Draw,
  { forearms, near }: Record<"forearms" | "near", readonly ArmPose[]>,
) {
  if (!wearsScarf(studio, p.id as Armed)) return;
  drawWithin(studio.c, hugs, drawsScarf(studio, p));
  // (Masked by the bag alone: the scarf's edge would leave a hairline.)
  for (const pose of forearms)
    drawFrontForearm(studio, arms, p, pose, { on: [hugs], within: true });
  for (const pose of near) inkOver(studio, arms, p, pose, hugs);
}
/** Under that band, from its chest to its back, in the body's own art units. */
const SCARF_BAND = [
  { x: 60, y: 137.8 },
  { x: 140, y: 123.2 },
] as const;
/** What a forearm may lie on of its own body. */
const UNDER_ARMS: readonly Part[] = ["body", "legL", "legR"];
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
    if (pose.overAhead === undefined) drawPast(studio, arms, p, pose, true);
    else drawAhead(studio, arms, p, pose, pose.overAhead);
  }
}
/** So near its middle, against how thick it is, an arm hides the tapered end
 *  of a line that begins there. */
const COVERS = 0.75;
/** Whether an arm on its bones lies over that place, from its elbow to its
 *  paw. */
function armLiesOver(studio: Studio, p: Placed, at: Point) {
  return (p.arms ?? []).some((pose) => {
    if (!onItsTorso(studio, p, pose)) return false;
    const { elbow, paw, wide } = bendArm(studio, p, pose),
      way = { x: paw.x - elbow.x, y: paw.y - elbow.y },
      along =
        ((at.x - elbow.x) * way.x + (at.y - elbow.y) * way.y) /
        (way.x ** 2 + way.y ** 2),
      k = clamp(along);
    return (
      Math.hypot(at.x - elbow.x - way.x * k, at.y - elbow.y - way.y * k) <
      wide * COVERS
    );
  });
}
/** The near one is over its body, but under the hem of a coat; one who sits has
 *  that hem under it. */
const legIsOver = (studio: Studio, p: Placed, { near, seated }: LegPose) =>
  !!near && (!!seated || !wearsCoat(studio, p));
function drawLeg(studio: Studio, p: Placed, pose: LegPose) {
  const { long, ...bent } = bendLeg(studio, p, pose),
    overBody = legIsOver(studio, p, pose),
    lies = liesWhen(overBody);
  const { who, from: hip, size } = bent;
  if (pose.seated && pose.toes !== "up") {
    const ahead = bent.paw.x > hip.x ? 1 : -1;
    drawSittingLeg(studio.c, {
      ...{ who, hip, size, ahead, near: overBody },
      covered: armLiesOver(studio, p, thighBegins({ hip, size, ahead })),
    });
  } else {
    const facing = studio.figures.facing(p.id),
      ahead = facing === "right" ? 1 : facing === "left" ? -1 : 0,
      leg = { ...bent, lies, ahead };
    if (overBody) drawGrownLeg(studio.c, leg, drawsTorso(studio, p));
    else drawBentLeg(studio.c, leg);
  }
  const limb: DrawnLimb = {
    ...{ who: bent.who, part: pose.leg, long, lies, overBody },
    joints: [bent.from, bent.elbow, bent.paw],
  };
  studio.limbsDrawn.push(limb);
  // (Of one with its sole to us only the sole is drawn.)
  if (pose.toes !== "up") markLimb(studio, p, limb);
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
  /** Draws what it hugs, a bag or its own tail, under its near arm
   *  (engine/holding.ts). */
  hugs?: Draw,
) {
  const { c } = studio,
    { flame, tail, ears } = p.turned ?? {},
    crowned = p.crowned && !ears;
  c.save();
  clipToShown(c, p);
  if (tail) {
    drawTurned(studio, p, "tail", studio.figures.joint(p.id, "tail"), tail);
    markTail(studio, p, ...tailOf(studio, p));
  }
  // (From behind, it is what is nearest.)
  const tailIsNearest = studio.figures.facing(p.id) === "up";
  if (!tailIsNearest) drawBentTail(studio, p);
  if (ears) drawEarsOut(studio, p, ears);
  if (crowned) drawEarsBehind(studio, p);
  const turned: readonly Part[] = [
    ...(tail || p.tail ? (["tail"] as const) : []),
    ...(flame ? (["flame"] as const) : []),
    ...(ears || crowned ? EARS : []),
  ];
  drawBody(
    studio,
    arms,
    p,
    turned.length
      ? ALL_PARTS.filter((part) => !turned.includes(part))
      : ALL_PARTS,
    hugs,
  );
  if (flame) drawTurned(studio, p, "flame", browOf(studio, p), flame);
  if (tailIsNearest) drawBentTail(studio, p);
  if (studio.subjects) markSubjects(studio, p);
  c.restore();
  studio.built?.push({ p, view: c.getTransform() });
}
/** Its face and its feet, for whoever asks what a shot shows. */
function markSubjects(studio: Studio, p: Placed) {
  const neck = studio.figures.joint(p.id, "head");
  markFace(studio, p, {
    ...placeOf(studio, p, neck),
    turn: neck.turn + (p.turn ?? 0),
  });
  markFeet(studio, p, placeOf(studio, p, { x: 0, y: 0 }));
}
function drawBentTail(studio: Studio, p: Placed) {
  if (!p.tail) return;
  if (!studio.tails)
    throw new Error(`${p.id}'s tail is to bend, and no film asked for tails`);
  studio.tails.draw(studio, p, p.tail);
}
/** Behind its head, as they are. */
function drawEarsOut(studio: Studio, p: Placed, by: number) {
  const { c, figures } = studio,
    neck = figures.joint(p.id, "head"),
    at = placeOf(studio, p, neck);
  c.save();
  c.translate(at.x, at.y);
  c.rotate(neck.turn);
  laySpreadEars(studio, p, by);
  c.restore();
  figures.drawAgain();
}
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
  hugs?: Draw,
) {
  const { figures } = studio,
    own = (p.arms ?? []).filter((it) => it.layer !== "behind"),
    legs = legsOf(p, figures.facing(p.id));
  for (const pose of inLayer(p, "behind")) drawWhole(studio, arms, p, pose);
  if (!own.length && !legs.length && parts === ALL_PARTS && !studio.ends) {
    studio.drawCell(p);
    drawChinOverScarf(studio, p, figures.order(p.id));
    return;
  }
  const order = figures.order(p.id).filter((part) => parts.includes(part)),
    torso = order.indexOf("body");
  let from = 0;
  const upTo = (end: number) => {
    const next = order.slice(from, end);
    if (!next.length) return;
    // (One at a time only where each one's end is marked.)
    for (const some of studio.ends ? next.map((part) => [part]) : [next]) {
      figures.drawOnly(some, { asPosed: true });
      studio.drawCell(p);
      markRigPart(studio, p, some[0]);
    }
    from = end;
  };
  const near = own.filter((pose) => onItsTorso(studio, p, pose)),
    fromUs = figures.facing(p.id) === "down",
    before = own.filter(
      (pose) => fromUs && foldsIn(pose) && !near.includes(pose),
    );
  /** Pyranda's rig has its arms over its body; the film's never are. */
  const rankOf = (pose: ArmPose) => {
    if (near.includes(pose)) return torso + 0.75;
    return Math.min(order.indexOf(pose.arm), torso - 0.4);
  };
  const bent = [
    ...own.map((pose) => ({
      at: rankOf(pose),
      draw: () => {
        if (p.holds?.hugged && near.includes(pose))
          shadeOnBag(studio, p, bendArm(studio, p, pose));
        drawWhole(studio, arms, p, pose);
        if (hugs && near.includes(pose))
          inkOver(studio, arms, p, pose, wider(hugs));
      },
    })),
    // (From the front a sleeve that is open into its coat goes past that coat's
    // edge at the shoulder: there it is whole, from under it.)
    ...(fromUs ? near : []).map((pose) => ({
      at: torso - 0.4,
      draw: () => void layArm(studio, arms, p, pose, { inked: true }),
    })),
    ...before.map((pose) => ({
      // (The legs of one who sits are before its torso, and under its arms.)
      at: Math.max(...UNDER_ARMS.map((part) => order.indexOf(part))) + 0.8,
      draw: () =>
        drawFrontForearm(studio, arms, p, pose, {
          on: [
            (on) => {
              figures.drawOnly(UNDER_ARMS, { asPosed: true });
              studio.drawCell(p, 0, undefined, on);
              figures.drawAgain();
              drawTorsoSides(studio, arms, p, on);
            },
            ...(hugs ? [hugs] : []),
          ],
        }),
    })),
    { at: torso + 0.2, draw: () => drawTorsoSides(studio, arms, p) },
    ...(hugs ? [{ at: torso + 0.7, draw: () => hugs(studio.c) }] : []),
    // The far leg under the torso; the near one on it, under the near arm.
    ...legs.map((pose) => ({
      at: torso + (legIsOver(studio, p, pose) ? 0.5 : pose.near ? -0.3 : -0.5),
      draw: () => drawLeg(studio, p, pose),
    })),
  ];
  // Each is drawn after what the rig has under it.
  for (const { at, draw } of bent.sort((a, b) => a.at - b.at)) {
    upTo(Math.ceil(at));
    draw();
  }
  upTo(order.length);
  if (hugs) drawHugOverScarf(studio, arms, p, hugs, { forearms: before, near });
  for (const pose of near) drawOverScarf(studio, arms, p, pose);
  drawChinOverScarf(studio, p, order);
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
      const { from, paw } = bendArm(studio, p, pose),
        { x } = from;
      // Raised off that thing, all of it is behind it again.
      if (paw.y < pose.overFrom) continue;
      c.save();
      c.beginPath();
      // (From a little above that edge: two that met on it leave a hairline.)
      c.rect(x < p.x ? x - 8000 : x, pose.overFrom - 1.5, 8000, 8000);
      c.clip();
      layArm(studio, arms, p, pose, { only: "forearm" });
      c.restore();
    }
}
/** Those that come out from behind the bag. */
export const drawArmsRound = (studio: Studio, arms: Arms, p: Placed) =>
  drawLaidOver(studio, arms, p, "round");
