/**
 * A figure that turns round in space (engine/turn-round.ts), in place of the
 * rig's drawing for as long as it is between two of the game's pictures. Every
 * joint is where the rig has it, seen from the front; each part is drawn from
 * where it looks just now, from the back to the front: the wings, the ears, the
 * arms and legs, the torso, what of its limbs is on our side of it, the scarf,
 * the head. Its tail is tails.ts's, what stands on its head box-on-head.ts's.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import {
  placeOf,
  type ArmPart,
  type BentArm,
  type Point,
} from "../engine/arms";
import { markLimb } from "../engine/figure-ends";
import { grown } from "../engine/front-arms";
import { shadeOnBag } from "../engine/holding";
import { bendLeg, type LegPose } from "../engine/legs";
import { liesWhen, type DrawnLimb } from "../engine/limb-roots";
import { onTorso } from "../engine/on-torso";
import type { Armed } from "../engine/resting";
import { ART_IN_RIG } from "../engine/rig-size";
import { BONES, SHOULDERS, type Bones } from "../engine/skeleton";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { mix } from "../engine/time";
import { goesRound, type TurnedParts } from "../engine/turn-round";
import { torsoSide } from "../engine/torso-side";
import { drawWithin, type Draw } from "../engine/within";
import type { Arms } from "./arms";
import { drawEarsByBox } from "./ears-by-box";
import { drawGrownLeg } from "./grown-leg";
import { drawBentLeg } from "./leg";
import { drawSoftLeg, lineOf, type Torso } from "./soft-leg";
import { roundArtOf, type Look } from "./round-art";

/** How it is turned, and how it holds its arms where the turn begins or ends:
 *  from the front they are its `arms`. */
export interface GoesRound extends TurnedParts {
  fromTheSide: { far: Bones; near: Bones };
}
const lookOf = (way: number): Look => ({
  k: Math.abs(way),
  mirrored: way > 0,
});
/** The pen in the finished picture's art units, at that part of its rig. */
function atPart(
  studio: Studio,
  p: Placed,
  part: Part,
  joint: Point,
  draw: () => void,
) {
  const { c, figures } = studio,
    its = figures.joint(p.id, part),
    at = placeOf(studio, p, its),
    unit = studio.sizeOf(p) * ART_IN_RIG;
  c.save();
  c.translate(at.x, at.y);
  c.rotate(its.turn + (p.turn ?? 0));
  c.scale(unit, unit);
  c.translate(-joint.x, -joint.y);
  draw();
  c.restore();
}
/** The pen in the body's own art units, on its torso as that is just now. */
function onItsBody(
  studio: Studio,
  p: Placed,
  draw: () => void,
  c: CanvasRenderingContext2D = studio.c,
) {
  const at = (x: number, y: number) =>
      placeOf(studio, p, onTorso(studio.figures, p.id, { x, y })),
    o = at(0, 0),
    x = at(1, 0),
    y = at(0, 1);
  c.save();
  c.transform(x.x - o.x, x.y - o.y, y.x - o.x, y.y - o.y, o.x, o.y);
  draw();
  c.restore();
}
/** Mirrored about the middle, for one that looks to the right. */
function aimed(c: CanvasRenderingContext2D, look: Look, draw: () => void) {
  c.save();
  if (look.mirrored) c.transform(-1, 0, 0, 1, 200, 0);
  draw();
  c.restore();
}
export function drawRoundHead(studio: Studio, p: Placed, round: GoesRound) {
  const art = roundArtOf(p.id),
    look = lookOf(round.head),
    { figures } = studio,
    moved = {
      ears:
        figures.joint(p.id, "earFar").turn - figures.joint(p.id, "head").turn,
    };
  atPart(studio, p, "head", art.headsJoint, () =>
    aimed(studio.c, look, () => art.drawHead(studio.c, look, moved)),
  );
}
export function drawRoundGoggles(studio: Studio, p: Placed, round: GoesRound) {
  const { goggles } = roundArtOf(p.id),
    look = lookOf(round.head);
  if (!goggles) return;
  atPart(studio, p, "flame", goggles.joint, () =>
    aimed(studio.c, look, () => goggles.draw(studio.c, look)),
  );
}

/** One arm on the way from its place at the front to the one at the side. */
interface RoundArm {
  arm: ArmPart;
  bent: BentArm;
  /** It is on our side of its body. */
  near: boolean;
}
/** How round its shoulders are, and where a forearm goes by way of us: it
 *  hangs a little then, it doesn't vanish behind its paw. */
const SHOULDERS_ROUND = 34,
  HANGS = 0.36;
/** From there on it is over its body: all of it, from its shoulder. Of the two
 *  round a bag the far one is there from the front on, until it goes behind
 *  that. */
const COMES_NEAR = 0.2,
  GOES_BEHIND = 0.2;
const rad = (degrees: number) => (degrees * Math.PI) / 180;
/** The one on that side of the picture, seen from the front. */
function armGoingRound(
  studio: Studio,
  p: Placed,
  round: GoesRound,
  side: -1 | 1,
): RoundArm {
  const { figures } = studio,
    id = p.id as Armed,
    { k } = lookOf(round.chest),
    looks = Math.sign(round.chest) || 1,
    isNear = looks !== side,
    arm: ArmPart = side < 0 ? "armL" : "armR",
    front = p.arms?.find((it) => it.arm === arm)?.bones;
  if (!front) throw new Error(`${id} turns round, and its ${arm} isn't bent`);
  const there = round.fromTheSide[isNear ? "near" : "far"],
    // (Shoulders are told on the right from the front, and facing left.)
    ends = [
      side > 0 ? SHOULDERS.front.x : 200 - SHOULDERS.front.x,
      SHOULDERS[isNear ? "near" : "far"].x,
    ],
    at = {
      x: goesRound(
        ends[0],
        looks < 0 ? ends[1] : 200 - ends[1],
        SHOULDERS_ROUND,
        k,
      ),
      y: mix(SHOULDERS.front.y, SHOULDERS[isNear ? "near" : "far"].y, k),
    },
    size = studio.sizeOf(p),
    unit = size * BODY_ART_IN_RIG,
    lean = figures.joint(id, "body").turn + (p.turn ?? 0),
    { half, upper, fore } = BONES[id];
  /** Seen shorter where it points toward us: straight from the one picture to
   *  the other. */
  const bone = (from: Point, a: number, b: number, long: number, hangs = 0) => {
    const x = mix(side * Math.sin(rad(a)), looks * Math.sin(rad(b)), k),
      y =
        mix(Math.cos(rad(a)), Math.cos(rad(b)), k) +
        hangs * Math.sin(Math.PI * k);
    return {
      x: from.x + long * unit * (x * Math.cos(lean) - y * Math.sin(lean)),
      y: from.y + long * unit * (x * Math.sin(lean) + y * Math.cos(lean)),
    };
  };
  const from = placeOf(studio, p, onTorso(figures, id, at)),
    elbow = bone(from, front.upper, there.upper, upper),
    paw = bone(
      elbow,
      front.fore,
      there.fore,
      fore,
      isNear && !p.holds?.hugged ? HANGS : 0,
    );
  return {
    arm,
    near: p.holds?.hugged
      ? isNear || k < GOES_BEHIND
      : isNear && k > COMES_NEAR,
    bent: {
      ...{ who: id, from, elbow, paw, size },
      wide: 2 * half * unit,
      long: 1,
      curls: side,
      short: 0,
    },
  };
}
/** Under the band of its scarf, in the body's own art units, facing left. */
const BAND = [
  [60, 137.8],
  [140, 123.2],
  [140, 220],
  [60, 220],
] as const;
/** On our side of its body: over it, and over the end of its scarf or what it
 *  hugs, but its shoulder under that scarf's band. */
function drawNearArm(
  studio: Studio,
  arms: Arms,
  p: Placed,
  { bent }: RoundArm,
  look: Look,
  over?: { draw: Draw; band?: boolean },
) {
  const lean = studio.figures.joint(p.id, "body").turn + (p.turn ?? 0),
    lay = (inked: boolean) => (on: CanvasRenderingContext2D) =>
      arms.draw(on, bent, { at: "side", lies: "across", lean, inked });
  const { c } = studio;
  c.save();
  if (over?.band) c.clip(underBand(studio, p, look));
  // (All of it again: of the scarf's edge below it no hair is left.)
  drawWithin(c, lay(false));
  if (over) drawWithin(c, lay(true), over.draw);
  c.restore();
}
/** Nearly from the front both arms fold in round what it hugs, as they do from
 *  there (engine/front-arms.ts): the forearm is over that, its crook in the
 *  torso's side. */
function drawFoldedIn(
  studio: Studio,
  arms: Arms,
  p: Placed,
  { arm, bent }: RoundArm,
  over: Draw,
) {
  const { c } = studio,
    lean = studio.figures.joint(p.id, "body").turn + (p.turn ?? 0),
    lay = (only: "forearm" | "crook") => (on: CanvasRenderingContext2D) =>
      arms.draw(on, bent, {
        ...{
          at: arm === "armL" ? "left" : "right",
          lies: "behind",
          lean,
          only,
        },
        side: torsoSide(studio, p, arm, "armpit"),
      });
  drawWithin(c, lay("forearm"), (on) => grown(on, () => over(on)));
  lay("crook")(c);
}
function underBand(studio: Studio, p: Placed, { mirrored }: Look) {
  const under = new Path2D();
  BAND.forEach(([x, y], i) => {
    const at = placeOf(
      studio,
      p,
      onTorso(studio.figures, p.id, { x: mirrored ? 200 - x : x, y }),
    );
    if (i) under.lineTo(at.x, at.y);
    else under.moveTo(at.x, at.y);
  });
  under.closePath();
  return under;
}
/** A wing that points toward us, or away, is seen shorter. */
const WING_THIN = 0.3;
function drawWings(studio: Studio, p: Placed, round: GoesRound) {
  const { wings } = roundArtOf(p.id);
  if (!wings) return;
  const { c } = studio,
    { k, mirrored } = lookOf(round.chest),
    { out, y } = wings.root,
    // From the body's own art units to the finished picture's.
    unit = BODY_ART_IN_RIG / ART_IN_RIG,
    top = 172 + (y - 172) * unit;
  // The far one goes behind its back to where the near one is.
  for (const side of [-1, 1] as const)
    atPart(studio, p, "wings", wings.joint, () =>
      aimed(c, { k, mirrored }, () => {
        const spread =
          side > 0 ? 1 - WING_THIN * Math.sin(Math.PI * k) : mix(-1, 1, k);
        if (Math.abs(spread) < 0.02) return;
        c.translate(100 + (side > 0 ? out : mix(-out, out, k)) * unit, top);
        c.scale(spread * unit, unit);
        wings.draw(c);
      }),
    );
}
/** One that still points toward us is seen short, with its line all round: its
 *  foot, and what of its thigh is over that. */
const SEEN_SHORT = 0.7,
  NO_LONGER_SHORT = 0.03;
function towardUs<Bent extends Record<"from" | "elbow" | "paw", Point>>(
  bent: Bent,
  sinks = 0,
) {
  const nearer = (at: Point): Point => ({
    x: mix(at.x, bent.paw.x, SEEN_SHORT * sinks),
    y: mix(at.y, bent.paw.y, SEEN_SHORT * sinks),
  });
  return {
    ...bent,
    from: nearer(bent.from),
    elbow: nearer(bent.elbow),
    melts: sinks < NO_LONGER_SHORT ? 1 : 0,
  };
}
function drawLeg(studio: Studio, p: Placed, pose: LegPose, torso: Torso) {
  const { long, ...bent } = bendLeg(studio, p, pose),
    overBody = !!pose.near,
    lies = liesWhen(overBody),
    toes = pose.toes === "up" ? 0 : pose.toes,
    { c } = studio;
  if (overBody) {
    const ahead = Math.sign(toes),
      grown = { ...towardUs(bent, pose.sinks), lies, ahead };
    if (studio.softLegs && ahead) {
      const soft = { ...grown, soft: true };
      drawSoftLeg(c, soft, torso);
      studio.legLines.push({
        ...{ who: bent.who, leg: pose.leg, turns: true },
        ...lineOf(soft),
      });
    } else drawGrownLeg(c, grown, torso.draw);
  } else drawBentLeg(c, { ...bent, lies, ahead: toes });
  const limb: DrawnLimb = {
    ...{ who: bent.who, part: pose.leg, long, lies, overBody },
    joints: [bent.from, bent.elbow, bent.paw],
  };
  studio.limbsDrawn.push(limb);
  markLimb(studio, p, limb);
}
/** All of it but its tail, and what stands on its head. */
export function drawRoundFigure(
  studio: Studio,
  arms: Arms,
  p: Placed,
  round: GoesRound,
  /** Draws what it hugs, under its arms (engine/holding.ts). */
  hugs?: Draw,
) {
  const { c, figures } = studio,
    art = roundArtOf(p.id),
    chest = { ...lookOf(round.chest) },
    // (Its belly is where its hips look, seen by the way its chest does.)
    hips = Math.max(0, round.hips * (Math.sign(round.chest) || 1)),
    legs = p.legs ?? [];
  const drawsBody =
      (bare: boolean): Draw =>
      (on) =>
        onItsBody(
          studio,
          p,
          () =>
            aimed(on, chest, () => art.drawBody(on, { ...chest, hips, bare })),
          on,
        ),
    drawsTorso = drawsBody(false),
    torso = { draw: drawsTorso, bare: { draw: drawsBody(true), side: hips } },
    { scarf } = art,
    drawsScarf =
      scarf &&
      ((on: CanvasRenderingContext2D) =>
        atPart({ ...studio, c: on }, p, "scarf", scarf.joint, () => {
          const unit = BODY_ART_IN_RIG / ART_IN_RIG;
          on.transform(unit, 0, 0, unit, 100 * (1 - unit), 172 * (1 - unit));
          aimed(on, chest, () => scarf.draw(on, chest));
        }));
  const lean = figures.joint(p.id, "body").turn + (p.turn ?? 0),
    both = ([-1, 1] as const).map((side) =>
      armGoingRound(studio, p, round, side),
    );
  drawWings(studio, p, round);
  if (p.crowned) drawEarsByBox(studio, p);
  for (const { arm, bent } of both) {
    const at = arm === "armL" ? "left" : "right";
    arms.draw(c, bent, { at, lies: "behind", lean });
    studio.armsDrawn.push({ ...bent, arm });
  }
  for (const pose of legs) drawLeg(studio, p, { ...pose, near: false }, torso);
  drawsTorso(c);
  for (const pose of legs)
    if (pose.near && (pose.sinks ?? 0) < 1) drawLeg(studio, p, pose, torso);
  const near = both.filter((it) => it.near);
  if (hugs) {
    hugs(c);
    for (const { bent } of near) shadeOnBag(studio, p, bent);
  }
  if (hugs && near.length > 1)
    for (const it of near)
      drawFoldedIn(studio, arms, p, it, (on) => {
        drawsTorso(on);
        hugs(on);
      });
  else
    for (const it of near)
      drawNearArm(studio, arms, p, it, chest, hugs && { draw: hugs });
  if (drawsScarf) {
    drawsScarf(c);
    for (const it of near)
      drawNearArm(studio, arms, p, it, chest, {
        draw: drawsScarf,
        band: true,
      });
  }
  drawRoundHead(studio, p, round);
  drawRoundGoggles(studio, p, round);
}
