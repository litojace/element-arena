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
import type { Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { drawFootsMarks, drawSole, FOOT, footShape, type Toes } from "./foot";
import { LIMB_FURS, type LimbFur } from "./furs";
import { drawAsOne, INSET, stretch } from "./one-line";
import type { Lies } from "./limb-fur";

export interface Leg {
  who: Armed;
  /** The hip, the knee, and the ankle in the middle of its foot, in the
   *  place's units. */
  from: Point;
  elbow: Point;
  paw: Point;
  /** The place's units a rig unit. */
  size: number;
  lies: Lies;
  toes: Toes;
  /** How its sole is turned, 0 straight down; along the leg if left out. */
  sole?: number;
  /** The way out of its body: down, unless that body lies or hangs. */
  out?: Point;
  /** It stands under a body that leans or lifts: its sides run in one line from
   *  the hip to where its foot is widest. */
  oneLine?: boolean;
  /** Where its body looks, 1 to the picture's right, 0 at us: an open one has
   *  its line round the front of the thigh, so a pale belly ends at it. */
  ahead?: number;
}
const DOWN: Point = { x: 0, y: 1 };

/** Half as wide as it is at the hip, the knee and the ankle. */
const HALVES = [10, 10.8, 11.8] as const;
/** One that has its sides in one line is a cone, down to a round one so wide
 *  that sits on the same sole. */
const CONE = 14.4;
/** An open one comes out of its body along a slant, halfway between the
 *  way out of that body and its thigh: how far along that its fur is still the body's own,
 *  and its line comes from nothing. */
const OPENS = { fur: [-5, 2], line: [-7.5, -4.5] } as const;
/** How far from the hip its fur is the leg's own, and the foot's. */
const TONES = { middle: 15, tip: 23 } as const;
/** How much of that slant goes to the front. */
const ROUND_THE_FRONT = 1.6;
/** The way it comes out of its body, one long. */
function slantOf(knee: Point, { out = DOWN, ahead = 0 }: Leg): Point {
  const far = Math.hypot(knee.x, knee.y) || 1,
    x = knee.x / far + out.x + ahead * ROUND_THE_FRONT,
    y = knee.y / far + out.y,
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
    coat.addColorStop(0, fur.thigh);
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

/** Before its line begins an open one is still its body: laid as paint there,
 *  from all of it to nothing where the line has its full weight. */
export function drawStillBody(c: CanvasRenderingContext2D, leg: Leg) {
  const { from, elbow, size } = leg,
    unit = size * BODY_ART_IN_RIG,
    knee = { x: (elbow.x - from.x) / unit, y: (elbow.y - from.y) / unit },
    [starts, full] = OPENS.line,
    fades = between(c, slantOf(knee, leg), starts, full),
    far = HALVES[0] * 3;
  fades.addColorStop(0, "#000");
  fades.addColorStop(1, "#0000");
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  c.fillStyle = fades;
  c.fillRect(-far, -far, far * 2, far * 2);
  c.restore();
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
    way = slantOf(knee, leg);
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
  const [atHip, atKnee, atAnkle] = HALVES.map((half) => half - INSET);
  const foot = footShape(at, INSET);
  drawAsOne(
    c,
    leg.oneLine
      ? [
          stretch(
            ...([hip, atHip] as const),
            ...([
              { x: ankle.x, y: ankle.y + FOOT.deep - CONE },
              CONE - INSET,
            ] as const),
          ),
          foot,
        ]
      : [
          stretch(hip, atHip, knee, atKnee),
          stretch(knee, atKnee, ankle, atAnkle),
          foot,
        ],
    lineOf(c, fur.ink, way, open),
    coatOf(c, fur, way, open),
  );
  drawFootsMarks(c, fur, at, foot);
  c.restore();
}
