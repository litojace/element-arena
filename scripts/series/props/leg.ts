/**
 * A leg a scene bends itself (engine/legs.ts), as the game draws one: a short
 * thick stump and its big foot (foot.ts). One `across` its body has no line at
 * the hip, and the body's fur runs on into it; one `behind` it is whole, its
 * root out of sight under the torso. In a run it swings so near its own hip
 * that thigh and foot lie over each other, so its line is drawn only outside
 * both: no part of it is ever inside the leg.
 *
 * Drawn in the body's own art units, from the hip's joint. The leg of one who
 * sits is sitting-leg.ts.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mixHex } from "../../../apps/client/src/champion-markings";
import type { Armed, Point } from "../engine/arms";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { drawFootsMarks, drawSole, footShape, type Toes } from "./foot";
import { LIMB_FURS, type LimbFur } from "./furs";
import type { SoftArm } from "./soft-arm";

export interface Leg {
  who: Armed;
  /** The hip, the knee, and the ankle in the middle of its foot, in the
   *  place's units. */
  from: Point;
  elbow: Point;
  paw: Point;
  /** The place's units a rig unit. */
  size: number;
  lies: SoftArm["lies"];
  toes: Toes;
  /** How its sole is turned, 0 straight down; along the leg if left out. */
  sole?: number;
}

/** Half as wide as it is at the hip, the knee and the ankle. */
const HALVES = [10, 10.8, 11.8] as const;
/** An open one comes out of its body along a slant, halfway between straight
 *  down and its thigh: how far along that its fur comes from nothing and is
 *  solid, and the same of its line. */
const OPENS = { fur: [-5, 2], line: [-2, 7] } as const;
/** How far from the hip its fur is the leg's own, and the foot's. */
const TONES = { middle: 15, tip: 23 } as const;
/** Everything that isn't inside a shape is inside this. */
const FAR = 400;

/** The hull of two circles: a stretch of leg. */
function stretch(a: Point, ra: number, b: Point, rb: number) {
  const path = new Path2D(),
    apart = Math.hypot(b.x - a.x, b.y - a.y),
    way = Math.atan2(b.y - a.y, b.x - a.x);
  if (apart <= Math.abs(ra - rb)) {
    const [at, r] = ra > rb ? [a, ra] : [b, rb];
    path.arc(at.x, at.y, r, 0, Math.PI * 2);
    return path;
  }
  const lean = Math.acos((ra - rb) / apart);
  path.arc(a.x, a.y, ra, way + lean, way - lean + Math.PI * 2);
  path.arc(b.x, b.y, rb, way - lean, way + lean);
  path.closePath();
  return path;
}
/** The way it comes out of its body, one long. */
function slantOf(knee: Point): Point {
  const far = Math.hypot(knee.x, knee.y) || 1,
    x = knee.x / far,
    y = knee.y / far + 1,
    long = Math.hypot(x, y) || 1;
  return { x: x / long, y: y / long };
}
const between = (
  c: CanvasRenderingContext2D,
  way: Point,
  a: number,
  b: number,
) => c.createLinearGradient(way.x * a, way.y * a, way.x * b, way.y * b);
/** The hip's fur, the leg's and the foot's, along that way. */
function coatOf(
  c: CanvasRenderingContext2D,
  fur: LimbFur,
  way: Point,
  open: boolean,
) {
  const [from, to] = OPENS.fur,
    coat = between(c, way, from, TONES.tip),
    at = (far: number) => (far - from) / (TONES.tip - from);
  if (open) {
    coat.addColorStop(0, `${fur.thigh}00`);
    coat.addColorStop(at(to), fur.thigh);
  } else {
    coat.addColorStop(0, mixHex(fur.root, fur.shade, 0.7));
    coat.addColorStop(at(to), mixHex(fur.root, fur.shade, 0.5));
  }
  coat.addColorStop(at(TONES.middle), fur.middle);
  coat.addColorStop(1, fur.tip);
  return coat;
}
function lineOf(
  c: CanvasRenderingContext2D,
  ink: string,
  way: Point,
  open: boolean,
) {
  if (!open) return ink;
  const line = between(c, way, ...OPENS.line);
  line.addColorStop(0, `${ink}00`);
  line.addColorStop(1, ink);
  return line;
}

export function drawBentLeg(c: CanvasRenderingContext2D, leg: Leg) {
  const { who, from, elbow, paw, size, lies, toes } = leg,
    unit = size * BODY_ART_IN_RIG,
    fur = LIMB_FURS[who].leg,
    open = lies === "across";
  const local = (p: Point): Point => ({
    x: (p.x - from.x) / unit,
    y: (p.y - from.y) / unit,
  });
  const hip = { x: 0, y: 0 },
    knee = local(elbow),
    ankle = local(paw),
    way = slantOf(knee);
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  if (toes === "up") {
    // Straight at us, a leg is all behind its foot.
    drawSole(c, fur, { ...ankle, turn: leg.sole ?? 0 }, CHAMPION_OUTLINE);
    c.restore();
    return;
  }
  const at = {
    ...{ ...ankle, toes },
    turn: leg.sole ?? Math.atan2(knee.x - ankle.x, ankle.y - knee.y),
  };
  // The line lies half in and half out of the game's edge: all of it here is
  // outside a shape that much smaller.
  const inset = CHAMPION_OUTLINE / 2,
    [atHip, atKnee, atAnkle] = HALVES.map((half) => half - inset);
  const foot = footShape(at, inset),
    shapes = [
      stretch(hip, atHip, knee, atKnee),
      stretch(knee, atKnee, ankle, atAnkle),
      foot,
    ];
  c.save();
  for (const shape of shapes) {
    const outside = new Path2D();
    outside.rect(-FAR, -FAR, FAR * 2, FAR * 2);
    outside.addPath(shape);
    c.clip(outside, "evenodd");
  }
  c.lineWidth = CHAMPION_OUTLINE * 2;
  c.lineJoin = "round";
  c.strokeStyle = lineOf(c, fur.ink, way, open);
  for (const shape of shapes) c.stroke(shape);
  c.restore();
  // One coat over all of it, laid once.
  const whole = new Path2D();
  for (const shape of shapes) whole.addPath(shape);
  c.fillStyle = coatOf(c, fur, way, open);
  c.fill(whole, "nonzero");
  drawFootsMarks(c, fur, at, foot);
  c.restore();
}
