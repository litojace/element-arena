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
  layArm,
  underScarf,
} from "./figure";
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
/** Its line is looked for so far inside and outside its edge, in rig units,
 *  from here on along its upper arm; and how near the ink a color is. */
const LINE = { inside: -1.6, outside: 1.6, step: 0.2, from: 0.8 } as const,
  INKY = 70;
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
  /** Its shoulder, in sight, is on the bag: it comes out of the paper. */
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
function distance(p: Point, a: Point, b: Point) {
  const x = b.x - a.x,
    y = b.y - a.y,
    k = ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1),
    on = Math.min(1, Math.max(0, k));
  return Math.hypot(p.x - a.x - x * on, p.y - a.y - y * on);
}

const rgbOf = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
/** Spots of an arm's two edges, over `thing`, where no ink is near. */
function unlined(arm: BentArm, thing: Look, whole: Look, crossed: Crossed) {
  const ink = rgbOf(LIMB_FURS[arm.who].arm.ink);
  let bare = 0;
  [
    [arm.from, arm.elbow, LINE.from],
    [arm.elbow, arm.paw, 0.2],
  ].forEach(([a, b, from]) => {
    const [root, end] = [a, b] as Point[],
      x = end.x - root.x,
      y = end.y - root.y,
      long = Math.hypot(x, y) || 1;
    for (let k = from as number; k <= 0.85; k += 0.1)
      for (const side of [-1, 1]) {
        const at = (out: number): Point => {
          const far = side * (arm.wide / 2 + out * arm.size);
          return {
            x: root.x + x * k - (y / long) * far,
            y: root.y + y * k + (x / long) * far,
          };
        };
        const past = at(LINE.outside);
        if ((thing(past)?.[3] ?? 0) < 250 || crossed(past)) continue;
        let lined = false;
        for (let out = LINE.inside; out <= LINE.outside; out += LINE.step) {
          const now = whole(at(out));
          lined ||=
            !now || ink.every((value, i) => Math.abs(value - now[i]) < INKY);
        }
        if (!lined) bare++;
      }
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
    const bent = (p.arms ?? []).map((pose) => bendArm(studio, p, pose));
    /** Under another arm of its own: folded arms cross. */
    const crossed = (spot: Point, pose: ArmPose) =>
      bent.some(
        (it, i) =>
          p.arms![i] !== pose &&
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
      const bare = [bag, scarf]
        .filter((thing) => !!thing)
        .reduce((sum, it) => sum + unlined(arm, it, whole, isCrossed), 0);
      // All of it across: a bag may stand before half a shoulder, no more.
      // (Under its chin a shoulder is out of sight.)
      const outOfTheBag =
        !!bag &&
        along([arm.from, arm.elbow], half, 0)
          .slice(0, ACROSS.length)
          .every((spot) => {
            const [own, now] = [alone(spot), whole(spot)];
            return (
              (bag(spot)?.[3] ?? 0) > 250 &&
              !!own &&
              !!now &&
              own.every((value, i) => Math.abs(value - now[i]) <= SAME_COLOR)
            );
          });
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
