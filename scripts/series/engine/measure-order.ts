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
import { bendArm, type ArmPose, type BentArm, type Point } from "./arms";
import { FRAME } from "./camera";
import type { Built } from "./construction";
import {
  armsOnTop,
  drawArmsOver,
  drawFigure,
  drawLegs,
  underScarf,
} from "./figure";
import { layArm } from "./lay-arm";
import { drawHeld, hugged } from "./holding";
import { wearsScarf } from "./past-the-shoulder";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Points of the canvas a rig unit. */
const FINE = 10;
/** How far off a color may be that is still the same one. */
const SAME_COLOR = 30;
/** How far from its middle line a limb is looked at, as a share of half. */
const ACROSS = [-0.55, 0, 0.55] as const;
/** As good as no paint, of 255; and how near an edge is, in rig units. */
const NOTHING = 8,
  EDGE = 0.4;
/** Its line is looked for from its middle out to so far past its edge, in such
 *  steps, in rig units; and how near the ink a color is. */
const LINE = { past: 1.6, step: 0.1 } as const,
  INKY = 70;
/** From here on along the upper arm it is out of its shoulder. */
const UPPER = 0.35;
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
/** The color at one of the place's spots; none past the canvas. */
type Look = (spot: Point) => Uint8ClampedArray | undefined;
let painted: Promise<[Arms, Chestnuts]> | undefined;

/** Spots along that line of joints, from `from` of the first stretch on. */
function along(joints: readonly Point[], half: number, from: number) {
  const spots: Point[] = [];
  joints.slice(1).forEach((b, i) => {
    const a = joints[i],
      x = b.x - a.x,
      y = b.y - a.y,
      long = Math.hypot(x, y) || 1;
    for (let k = i ? 0 : from; k <= 1; k += 0.125)
      for (const side of ACROSS)
        spots.push({
          x: a.x + x * k - (y / long) * side * half,
          y: a.y + y * k + (x / long) * side * half,
        });
  });
  return spots;
}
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
/** Whether one is what shows at a spot where both have paint. */
function liesOver(one: Look, spot: Point, other: Look, whole: Look) {
  const [its, own, now] = [one(spot), other(spot), whole(spot)];
  if (!its || !own || !now || its[3] < 250 || own[3] < 250) return false;
  const near = (a: Uint8ClampedArray) =>
    now.every((value, i) => Math.abs(value - a[i]) <= SAME_COLOR);
  return near(its) && !near(own);
}
function distance(p: Point, a: Point, b: Point) {
  const x = b.x - a.x,
    y = b.y - a.y,
    k = ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1),
    on = Math.min(1, Math.max(0, k));
  return Math.hypot(p.x - a.x - x * on, p.y - a.y - y * on);
}

const rgbOf = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const isNear = (a: Uint8ClampedArray, b: ArrayLike<number>, by: number) =>
  [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= by);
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
  const { c, figures } = studio,
    { width, height } = c.canvas;
  /** What `draw` leaves on an empty canvas, asked for by the place's spots. */
  const picture = (p: Placed, draw: () => void): Look => {
    const k = FINE / studio.sizeOf(p),
      left = FRAME.width / 2 - p.x * k,
      top = FRAME.height / 2 - (p.y - p.tall * 0.2) * k;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, width, height);
    c.setTransform(k, 0, 0, k, left, top);
    draw();
    const { data } = c.getImageData(0, 0, width, height);
    return ({ x, y }: Point) => {
      const px = Math.round(x * k + left),
        py = Math.round(y * k + top);
      if (px < 0 || py < 0 || px >= width || py >= height) return undefined;
      return data.subarray((py * width + px) * 4, (py * width + px) * 4 + 4);
    };
  };
  const seen: Order[] = [];
  for (const { p } of built) {
    if (p.clings || p.overLid) continue;
    const top = armsOnTop(studio, p);
    if (!top.length) continue;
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
      const scarfs = underScarf(studio, p, pose);
      const bag = p.holds && picture(p, () => drawWhatItHolds(p)),
        scarf =
          wearsScarf(arm.who) &&
          !scarfs &&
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
      for (const spot of scarfs ? [] : past) {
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
      const all = along([arm.from, arm.elbow, arm.paw], half, 0);
      seen.push({
        ...{ who: p.id, limb: pose.arm, spots: past.length, covered },
        ...{ unlined: bare, outOfTheBag },
        seenThrough: all.filter((spot) => seenThrough(alone, spot, edge))
          .length,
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
