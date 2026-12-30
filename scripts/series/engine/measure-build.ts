/**
 * How each figure of a frame is built, measured for check-build.mts: where an
 * arm's root and elbow are, whether the torso's side line runs before the
 * upper arm, whether an arm lies over the face or a far one over its body,
 * whether a hugged bag is over the scarf; and how its legs, its shadow and its
 * torso stand. It only measures: build-rules.ts says what is right.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { paintArms, type Arms } from "../props/arms";
import { paintChestnuts, type Chestnuts } from "../props/chestnuts";
import { LIMB_FURS } from "../props/furs";
import {
  along,
  isNear,
  liesOver,
  paintsAlone,
  rgbOf,
  type Look,
} from "./alone";
import {
  bendArm,
  placeOf,
  type ArmPose,
  type BentArm,
  type Point,
} from "./arms";
import type { Built } from "./construction";
import { drawArmsOver, drawFigure, drawLegs } from "./figure";
import { shadeGround } from "./ground-shade";
import { drawHeld, hugged } from "./holding";
import { layArm } from "./lay-arm";
import { bendLeg, legsOf } from "./legs";
import { armOverScarf, scarfOverChin } from "./measure-scarf";
import { wearsScarf } from "./past-the-shoulder";
import type { Armed } from "./resting";
import { shoulderOn } from "./shoulder";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

export interface ArmSeen {
  arm: string;
  /** Raised, spots of it over the scarf. */
  overScarf: number;
  /** How far its root is from its shoulder's joint, in rig units. */
  offJoint: number;
  /** From the front: how much of its breadth at the elbow is outside the
   *  torso, 0 to 1. */
  elbowOut?: number;
  /** From the front: of the spots where the torso's side crosses the upper
   *  arm, how many show that side's line, 0 to 1. None if none can be seen, and
   *  none of an arm that reaches: it covers that side. */
  sideLine?: number;
  /** From the front, one that reaches toward us onto a lid: it grows out of the
   *  shoulder before its body (props/open-shoulder.ts). */
  reaches?: boolean;
  /** Spots of it that lie over the head. */
  overFace: number;
  /** From the side, the far one: spots of it that lie over the torso. */
  overBody: number;
}
export interface LegsSeen {
  /** From the side: how far apart in height the two hips are, in rig units. */
  hipsApart?: number;
  /** How far the sole of each foot right under its body is turned. */
  soles: number[];
}
export interface BuildSeen {
  who: string;
  facing: string;
  /** Where it is along the ground, in rig units. */
  x: number;
  arms: ArmSeen[];
  /** Spots where its scarf lies over the bag it hugs. */
  scarfOverBag: number;
  /** Spots where that scarf covers its chin. */
  scarfOverChin: number;
  legs: LegsSeen;
  /** One off the ground: how far its shadow is from the floor under it, in rig
   *  units, and how wide, against its own when it stands. */
  shadow?: { offFloor: number; wide: number };
  /** One that runs or skids: how far its torso leans to the picture's right,
   *  in radians. (Some run backwards: which way it goes, two frames tell.) */
  lean?: { way: "runs" | "skids"; toRight: number };
}

/** Off the ground this much, in rig units, a shadow must tell. */
const IN_AIR = 1;
/** A foot this near its body's middle, along the ground, has it right over it:
 *  rig units. */
const UNDER_BODY = 1.5;
/** How near ink a color is, and how far from the torso's edge its line may
 *  be, in rig units. */
const INKY = 70,
  LINE_REACH = 1.6;
/** The torso's side is looked at on this stretch of the upper arm: over it the
 *  line is thin, under it that turns in to the elbow with a forearm. */
const STRETCH = { from: 0.35, to: 0.6, step: 0.05 } as const;
const SOLID = 250;

let painted: Promise<[Arms, Chestnuts]> | undefined;

/** How much of an arm's breadth at the elbow the torso does not cover. */
function elbowOut({ elbow, wide }: BentArm, torso: Look) {
  const across = Array.from({ length: 21 }, (_, i) => (i / 20 - 0.5) * wide);
  const out = across.filter(
    (x) => (torso({ x: elbow.x + x, y: elbow.y })?.[3] ?? 0) < SOLID,
  );
  return out.length / across.length;
}
/** The share of the torso's side, where the upper arm crosses it, that shows
 *  its line. `hidden` is what may lie over both. */
function sideLine(
  arm: BentArm,
  middle: number,
  looks: { torso: Look; alone: Look; whole: Look; hidden: readonly Look[] },
) {
  const { from, elbow, size } = arm,
    { torso, alone, whole, hidden } = looks,
    ink = rgbOf(LIMB_FURS[arm.who].arm.ink),
    out = Math.sign(from.x - middle),
    paints = (look: Look, x: number, y: number) =>
      (look({ x, y })?.[3] ?? 0) >= SOLID;
  let seen = 0,
    lined = 0;
  for (let k: number = STRETCH.from; k <= STRETCH.to; k += STRETCH.step) {
    const y = from.y + (elbow.y - from.y) * k;
    // In from outside, to where the torso begins.
    let edge = middle + out * 45 * size;
    while (!paints(torso, edge, y) && (edge - middle) * out > 0)
      edge -= out * 0.1 * size;
    if (!paints(alone, edge, y) || hidden.some((it) => paints(it, edge, y)))
      continue;
    seen++;
    for (let x = -LINE_REACH; x <= LINE_REACH; x += 0.1) {
      const color = whole({ x: edge + x * size, y });
      if (color && isNear(color, ink, INKY)) {
        lined++;
        break;
      }
    }
  }
  return seen ? lined / seen : undefined;
}
/** Spots along the forearm, its round paw's end and its two edges too. */
function forearmSpots({ elbow, paw, wide }: BentArm) {
  const x = paw.x - elbow.x,
    y = paw.y - elbow.y,
    long = Math.hypot(x, y) || 1,
    end = {
      x: paw.x + (x / long) * wide * 0.4,
      y: paw.y + (y / long) * wide * 0.4,
    };
  return [
    ...along([elbow, end], wide / 2, 0.125),
    // (Its line, a little further out than its fur.)
    ...along([elbow, end], wide * 0.88, 0.125),
  ];
}
/** The shadow `shadeGround` lays for it: that one only, not drawn. */
function shadowOf(studio: Studio, p: Placed) {
  const { contactShadow } = studio;
  const laid: { y: number; wide: number }[] = [];
  studio.contactShadow = (_x, y, wide) => void laid.push({ y, wide });
  try {
    shadeGround(studio, { ...p, holds: undefined }, 1);
    shadeGround(studio, { ...p, holds: undefined, rise: 0 }, 1);
  } finally {
    studio.contactShadow = contactShadow;
  }
  const [now, standing] = laid;
  if (!now || !standing) return undefined;
  return {
    offFloor: Math.abs(now.y - p.y) / studio.sizeOf(p),
    wide: now.wide / standing.wide,
  };
}
function legsSeen(studio: Studio, p: Placed): LegsSeen {
  const facing = studio.figures.facing(p.id),
    poses = legsOf(p, facing),
    size = studio.sizeOf(p),
    bent = poses.map((pose) => ({ pose, ...bendLeg(studio, p, pose) }));
  const inProfile = facing === "left" || facing === "right";
  return {
    hipsApart:
      inProfile && !p.turn && bent.length === 2
        ? Math.abs(bent[0].from.y - bent[1].from.y) / size
        : undefined,
    soles: bent
      .filter(
        ({ pose, paw }) =>
          pose.down && Math.abs(paw.x - p.x) / size < UNDER_BODY,
      )
      .map(({ pose }) => Math.abs(pose.sole ?? 0)),
  };
}
function leanOf(studio: Studio, p: Placed): BuildSeen["lean"] {
  const facing = studio.figures.facing(p.id),
    way = p.skids
      ? "skids"
      : p.rise !== undefined && p.legs
        ? "runs"
        : undefined;
  if (!way || p.turn || facing === "down" || facing === "up") return undefined;
  return { way, toRight: studio.figures.torso(p.id).turn };
}

export async function measureBuild(
  studio: Studio,
  built: readonly Built[],
): Promise<BuildSeen[]> {
  const [arms, chestnuts] = await (painted ??= Promise.all([
    paintArms(),
    paintChestnuts(),
  ]));
  const { figures } = studio,
    picture = paintsAlone(studio);
  const partOf = (p: Placed, part: Part) =>
    picture(p, () => {
      figures.drawOnly([part], { asPosed: true });
      studio.drawCell(p);
      figures.drawAgain();
    });
  const seen: BuildSeen[] = [];
  for (const { p } of built) {
    // (Round a pole or over a lid it is drawn in pieces of its own.)
    if (p.clings || p.overLid) continue;
    const facing = figures.facing(p.id),
      fromUs = facing === "down",
      size = studio.sizeOf(p);
    const poses = (p.arms ?? []).filter(
      ({ layer }: ArmPose) => layer !== "behind",
    );
    const it: BuildSeen = {
      ...{ who: p.id, facing, x: p.x / size, arms: [], scarfOverBag: 0 },
      scarfOverChin: 0,
      legs: legsSeen(studio, p),
      shadow:
        p.shadow && (p.rise ?? 0) > IN_AIR ? shadowOf(studio, p) : undefined,
      lean: leanOf(studio, p),
    };
    seen.push(it);
    if (!poses.length) continue;
    const drawsBag = () => {
      hugged(studio, chestnuts, p)?.();
      drawHeld(studio, chestnuts, p);
    };
    const whole = picture(p, () => {
        drawFigure(studio, arms, p, hugged(studio, chestnuts, p));
        drawHeld(studio, chestnuts, p);
        drawArmsOver(studio, arms, p);
      }),
      torso = partOf(p, "body"),
      head = partOf(p, "head"),
      bag = p.holds && picture(p, drawsBag),
      scarf = wearsScarf(studio, p.id as Armed)
        ? partOf(p, "scarf")
        : undefined;
    it.scarfOverChin = scarfOverChin(studio, p, whole);
    const middle = placeOf(studio, p, figures.torso(p.id).bottom).x;
    /** What of its own may lie over a far arm that lies over nothing. */
    const nearer = fromUs
      ? []
      : [
          picture(p, () => drawLegs(studio, p, "near")),
          ...poses
            .filter(({ arm }) => arm === "armR")
            .map((pose) => picture(p, () => layArm(studio, arms, p, pose))),
        ];
    const isCovered = (spot: Point) =>
      nearer.some((look) => (look(spot)?.[3] ?? 0) > 0);
    for (const pose of poses) {
      const arm = bendArm(studio, p, pose),
        alone = picture(p, () => layArm(studio, arms, p, pose)),
        joint = placeOf(
          studio,
          p,
          shoulderOn(figures, p.id as Armed, pose.arm),
        );
      it.arms.push({
        arm: pose.arm,
        overScarf: armOverScarf(studio, p, { pose, alone, whole }),
        offJoint: Math.hypot(arm.from.x - joint.x, arm.from.y - joint.y) / size,
        elbowOut: fromUs ? elbowOut(arm, torso) : undefined,
        reaches: fromUs && !!pose.overEdge,
        sideLine:
          fromUs && !pose.overEdge
            ? sideLine(arm, middle, {
                ...{ torso, alone, whole },
                hidden: [head, bag, scarf].filter((look) => !!look),
              })
            : undefined,
        overFace: forearmSpots(arm).filter((spot) =>
          liesOver(alone, spot, head, whole),
        ).length,
        overBody:
          fromUs || pose.arm === "armR"
            ? 0
            : along([arm.from, arm.elbow, arm.paw], arm.wide / 2, 0).filter(
                (spot) =>
                  !isCovered(spot) && liesOver(alone, spot, torso, whole),
              ).length,
      });
    }
    if (bag && scarf && p.holds?.hugged) {
      const { x, y } = placeOf(studio, p, shoulderMiddle(studio, p));
      for (let dx = -24; dx <= 24; dx++)
        for (let dy = -10; dy <= 24; dy++)
          if (
            liesOver(scarf, { x: x + dx * size, y: y + dy * size }, bag, whole)
          )
            it.scarfOverBag++;
    }
  }
  figures.drawAgain();
  return seen;
}
/** Between its shoulders, in rig units from its foot. */
function shoulderMiddle({ figures }: Studio, p: Placed) {
  const [a, b] = (["armL", "armR"] as const).map((arm) =>
    shoulderOn(figures, p.id as Armed, arm),
  );
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
