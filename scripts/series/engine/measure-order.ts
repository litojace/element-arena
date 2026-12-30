/**
 * Whether the arms on top of a figure are on top of all it wears and hugs, and
 * whether its limbs are solid, for check-order.mts: each figure of a frame is
 * drawn once more, alone and large, and beside it each such limb by itself.
 * And whether each arm over a bag or a scarf has its line there, and its
 * shoulder is on its body, not on that bag.
 */
import { paintArms, type Arms } from "../props/arms";
import { paintChestnuts, type Chestnuts } from "../props/chestnuts";
import { LIMB_FURS } from "../props/furs";
import {
  ACROSS,
  along,
  distance,
  isNear,
  liesOver,
  paintsAlone,
  rgbOf,
  SAME_COLOR,
  type Look,
} from "./alone";
import { bendArm, type ArmPose, type BentArm, type Point } from "./arms";
import type { Built } from "./construction";
import { armsOnTop, drawArmsOver, drawFigure, drawLegs } from "./figure";
import { layArm, onItsTorso } from "./lay-arm";
import { drawHeld, hugged } from "./holding";
import { measureLaps } from "./measure-laps";
import { measurePastEdge } from "./measure-past-edge";
import { wearsScarf } from "./past-the-shoulder";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** As good as no paint, of 255; and how near an edge is, in rig units. */
const NOTHING = 8,
  EDGE = 0.4;
/** Its line is looked for from its middle out to so far past its edge, in such
 *  steps, in rig units; and how near the ink a color is. */
const LINE = { past: 1.6, step: 0.1 } as const,
  INKY = 70;
/** From here on along the upper arm it is out of its shoulder; and that of one
 *  that reaches toward us, which looks shorter (props/open-shoulder.ts). */
const UPPER = 0.35,
  UPPER_REACHING = 0.5;
/** So many spots are more than an edge that touches. */
const WOVEN = 4;
/** Half as wide as a leg is at its hip, in rig units. */
const HALF_LEG = 4.2;

export interface Order {
  who: string;
  limb: string;
  /** Spots looked at; of those, where something of its own lies over it, and
   *  where what is under it shows through. */
  spots: number;
  covered: number;
  seenThrough: number;
  /** Spots of its edge, over a bag or a scarf, with no line. */
  unlined: number;
  /** Its shoulder, in sight, is on the bag, or behind it while its paw is
   *  before it: it goes through the paper. */
  outOfTheBag: boolean;
}
type Crossed = (spot: Point) => boolean;
let painted: Promise<[Arms, Chestnuts]> | undefined;

/** Whether what is under a limb drawn alone shows through at that spot. (On its
 *  very edge, or past it, there is no limb to see through.) */
function seenThrough(alone: Look, spot: Point, edge: number) {
  const solid = (dx: number, dy: number) =>
    alone({ x: spot.x + dx * edge, y: spot.y + dy * edge })?.[3] ?? 255;
  return (
    solid(0, 0) < 255 &&
    [solid(0, 0), solid(1, 0), solid(-1, 0), solid(0, 1), solid(0, -1)].every(
      (alpha) => alpha > NOTHING,
    )
  );
}
/** Whether what shows at that spot is the limb's own fur all the same. */
function looksSolid(alone: Look, whole: Look, spot: Point) {
  const own = alone(spot),
    now = whole(spot);
  return !!own && !!now && isNear(now, own, SAME_COLOR);
}
/** Whether a spot is in the open shoulder of an arm built on its bones: there
 *  its fur runs out into its own torso's, which is solid under it. */
function isOpenShoulder(
  { from, elbow }: BentArm,
  torso: Look,
  spot: Point,
  share: number,
) {
  const upper = Math.hypot(elbow.x - from.x, elbow.y - from.y);
  return (
    Math.hypot(spot.x - from.x, spot.y - from.y) < upper * share &&
    torso(spot)?.[3] === 255
  );
}
/** How often, going out from an arm's middle, its fur meets that `thing` with
 *  no ink between them. */
function unlined(
  arm: BentArm,
  { thing, alone, whole }: { thing: Look; alone: Look; whole: Look },
  crossed: Crossed,
) {
  const ink = rgbOf(LIMB_FURS[arm.who].arm.ink),
    joints = [arm.from, arm.elbow, arm.paw];
  /** What shows there: its fur, its line, the thing, or neither. */
  const shows = (spot: Point) => {
    const [now, own, its] = [whole(spot), alone(spot), thing(spot)];
    if (!now || crossed(spot)) return undefined;
    if (isNear(now, ink, INKY)) return "ink";
    if (own && own[3] > 250 && isNear(now, own, SAME_COLOR)) return "fur";
    if (its && its[3] > 250 && isNear(now, its, SAME_COLOR)) return "thing";
    return undefined;
  };
  /** Straight out from that middle: whether the two meet bare. */
  const meetsBare = (middle: Point, out: Point) => {
    let last: ReturnType<typeof shows>;
    const far = arm.wide / 2 + LINE.past * arm.size;
    for (let at = 0; at <= far; at += LINE.step * arm.size) {
      const now = shows({ x: middle.x + out.x * at, y: middle.y + out.y * at });
      if (last === "fur" && now === "thing") return true;
      last = now ?? last;
    }
    return false;
  };
  let bare = 0;
  joints.slice(1).forEach((end, i) => {
    const root = joints[i],
      x = end.x - root.x,
      y = end.y - root.y,
      long = Math.hypot(x, y) || 1;
    for (let k = i ? 0 : UPPER; k < 0.9; k += 0.05)
      for (const side of [-1, 1])
        if (
          meetsBare(
            { x: root.x + x * k, y: root.y + y * k },
            { x: (-y / long) * side, y: (x / long) * side },
          )
        )
          bare++;
  });
  return bare;
}

export async function measureOrder(
  studio: Studio,
  built: readonly Built[],
): Promise<Order[]> {
  const [arms, chestnuts] = await (painted ??= Promise.all([
    paintArms(),
    paintChestnuts(),
  ]));
  const { figures } = studio,
    picture = paintsAlone(studio);
  const seen: Order[] = [];
  for (const { p } of built) {
    if (p.clings || p.overLid) continue;
    const top = armsOnTop(studio, p);
    if (!top.length) {
      const whole = picture(p, () =>
        drawFigure(studio, arms, p, hugged(studio, chestnuts, p)),
      );
      for (const { arm, ...lap } of measureLaps(
        ...([studio, arms, p, picture, whole] as const),
      ))
        seen.push({
          ...{ who: p.id, limb: `${arm} folded in`, ...lap },
          ...{ seenThrough: 0, unlined: 0, outOfTheBag: false },
        });
      continue;
    }
    const drawWhatItHolds = (p: Placed) => {
      hugged(studio, chestnuts, p)?.();
      drawHeld(studio, chestnuts, p);
    };
    const whole = picture(p, () => {
      drawFigure(studio, arms, p, hugged(studio, chestnuts, p));
      drawHeld(studio, chestnuts, p);
      drawArmsOver(studio, arms, p);
    });
    const edge = EDGE * studio.sizeOf(p);
    const bent = top.map((pose) => bendArm(studio, p, pose));
    /** Under another near arm of its own: folded arms cross. (A far one is
     *  under them all.) */
    const crossed = (spot: Point, pose: ArmPose) =>
      bent.some(
        (it, i) =>
          top[i] !== pose &&
          Math.min(
            distance(spot, it.from, it.elbow),
            distance(spot, it.elbow, it.paw),
          ) <
            it.wide * 0.75,
      );
    for (const pose of top) {
      const alone = picture(p, () => layArm(studio, arms, p, pose)),
        arm = bendArm(studio, p, pose),
        half = arm.wide / 2;
      let covered = 0;
      const past = along([arm.elbow, arm.paw], half, 0.25).filter(
        (spot) => !crossed(spot, pose),
      );
      const bag = p.holds && picture(p, () => drawWhatItHolds(p)),
        scarf =
          wearsScarf(arm.who) &&
          picture(p, () => {
            figures.drawOnly(["scarf"], { asPosed: true });
            studio.drawCell(p);
          });
      const isCrossed: Crossed = (spot) => crossed(spot, pose);
      const isUnderIt = p.holds?.hugged || pose.layer === "over";
      const bare = [isUnderIt && bag, scarf]
        .filter((thing) => !!thing)
        .reduce(
          (sum, it) =>
            sum + unlined(arm, { thing: it, alone, whole }, isCrossed),
          0,
        );
      // All of it across: a bag may stand before half a shoulder, no more.
      // (Under its chin a shoulder is out of sight.)
      const shoulder = along([arm.from, arm.elbow], half, 0),
        /** How many of those spots have the arm over the bag, or under it. */
        over = (spots: Point[]) =>
          spots.filter((spot) => bag && liesOver(alone, spot, bag, whole))
            .length,
        under = (spots: Point[]) =>
          spots.filter((spot) => bag && liesOver(bag, spot, alone, whole))
            .length;
      const outOfTheBag =
        over(shoulder.slice(0, ACROSS.length)) === ACROSS.length ||
        // Its upper arm behind the bag, and its paw before it: one goes through.
        (pose.layer !== "round" &&
          under(shoulder) >= WOVEN &&
          over(past) >= WOVEN);
      // (One put down stands before its body, and before an arm.)
      const stands =
        !p.holds?.hugged && pose.layer !== "over" ? bag : undefined;
      for (const spot of past) {
        if (stands && (stands(spot)?.[3] ?? 0) > NOTHING) continue;
        const own = alone(spot),
          now = whole(spot);
        if (!own || !now) continue;
        if (own.some((value, i) => Math.abs(value - now[i]) > SAME_COLOR))
          covered++;
      }
      // A bag it hugs is under all of the arm, the upper one too.
      if (bag && p.holds?.hugged)
        covered += under(along([arm.from, arm.elbow], half, UPPER));
      const { overEdge } = pose,
        overLid = overEdge
          ? measurePastEdge(studio, arms, picture, p, { ...pose, overEdge })
          : { bare: 0, smeared: 0 };
      covered += overLid.smeared;
      const torso = onItsTorso(studio, p, pose)
        ? picture(p, () => {
            figures.drawOnly(["body"], { asPosed: true });
            studio.drawCell(p);
          })
        : undefined;
      const share = pose.overEdge ? UPPER_REACHING : UPPER,
        // (Its scarf lies over a shoulder: it is not seen through that.)
        isUnderScarf = (spot: Point) =>
          !!scarf && (scarf(spot)?.[3] ?? 0) > NOTHING;
      const all = along([arm.from, arm.elbow, arm.paw], half, 0).filter(
        (spot) =>
          !isUnderScarf(spot) &&
          (!torso || !isOpenShoulder(arm, torso, spot, share)),
      );
      seen.push({
        ...{ who: p.id, limb: pose.arm, spots: past.length, covered },
        ...{ unlined: bare + overLid.bare, outOfTheBag },
        // (Over fur of its own color nobody sees where a shoulder runs out.)
        seenThrough: all.filter(
          (spot) =>
            seenThrough(alone, spot, edge) && !looksSolid(alone, whole, spot),
        ).length,
      });
    }
    studio.limbsDrawn.length = 0;
    const legs = picture(p, () => drawLegs(studio, p, "near"));
    for (const { joints, part } of [...studio.limbsDrawn]) {
      const spots = along(joints, HALF_LEG * studio.sizeOf(p), 0);
      seen.push({
        ...{ who: p.id, limb: part, spots: spots.length, covered: 0 },
        ...{ unlined: 0, outOfTheBag: false },
        seenThrough: spots.filter((spot) => seenThrough(legs, spot, edge))
          .length,
      });
    }
  }
  figures.drawAgain();
  return seen;
}
