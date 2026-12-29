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
import { drawWithin, type Draw } from "../engine/within";
import { drawFootsMarks, drawSole, FOOT, footShape, type Toes } from "./foot";
import { LIMB_FURS, type LimbFur } from "./furs";
import {
  drawAsOne,
  drawLineRound,
  INSET,
  stretch,
  type Swells,
} from "./one-line";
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
 *  way out of that body and its thigh: how far along that its fur is still the
 *  body's own, the body itself goes over into it, and its line swells from
 *  nothing, as a sitter's does (sitting-leg.ts). */
const OPENS = { fur: [-5, 2], body: [-7.5, 3], line: [-6.6, 2.4] } as const;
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
/** From nothing out of its own body; whole round one that is behind it. */
const swellsOf = (way: Point, open: boolean): Swells | undefined =>
  open ? { way, from: OPENS.line[0], to: OPENS.line[1] } : undefined;

/** Where it grows out of its body an open one is still that body: laid as
 *  paint there, from all of it to nothing. */
function drawStillBody(c: CanvasRenderingContext2D, leg: Leg) {
  const { from, unit, way } = builtOf(leg),
    fades = between(c, way, ...OPENS.body),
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
/** Its joints in the body's own art units, from its hip; and its shapes. */
function builtOf(leg: Leg) {
  const { from, elbow, paw, size, toes } = leg,
    unit = size * BODY_ART_IN_RIG;
  const local = (p: Point): Point => ({
    x: (p.x - from.x) / unit,
    y: (p.y - from.y) / unit,
  });
  const hip = { x: 0, y: 0 },
    knee = local(elbow),
    ankle = local(paw);
  const [atHip, atKnee, atAnkle] = HALVES.map((half) => half - INSET);
  const foot = toes !== "up" && {
      ...{ ...ankle, toes },
      turn: leg.sole ?? Math.atan2(knee.x - ankle.x, ankle.y - knee.y),
    },
    sole = foot && footShape(foot, INSET);
  const shapes = [
    ...(leg.oneLine
      ? [
          stretch(
            ...([hip, atHip] as const),
            ...([
              { x: ankle.x, y: ankle.y + FOOT.deep - CONE },
              CONE - INSET,
            ] as const),
          ),
        ]
      : [
          stretch(hip, atHip, knee, atKnee),
          stretch(knee, atKnee, ankle, atAnkle),
        ]),
    ...(sole ? [sole] : []),
  ];
  const way = slantOf(knee, leg);
  return { ...{ from, unit, ankle, way, shapes }, foot, sole };
}
export function drawBentLeg(c: CanvasRenderingContext2D, leg: Leg) {
  const { from, unit, ankle, way, shapes, foot, sole } = builtOf(leg),
    fur = LIMB_FURS[leg.who].leg,
    open = leg.lies === "across";
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  // Straight at us, a leg is all behind its foot.
  if (!foot || !sole)
    drawSole(c, fur, { ...ankle, turn: leg.sole ?? 0 }, CHAMPION_OUTLINE);
  else {
    const coat = coatOf(c, fur, way, open);
    drawAsOne(c, shapes, fur.ink, coat, swellsOf(way, open));
    drawFootsMarks(c, fur, foot, sole);
  }
  c.restore();
}
/** Its line alone: over what `drawStillBody` lets through. */
function drawItsLine(c: CanvasRenderingContext2D, leg: Leg) {
  const { from, unit, way, shapes } = builtOf(leg);
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  drawLineRound(
    ...([c, shapes, LIMB_FURS[leg.who].leg.ink] as const),
    swellsOf(way, leg.lies === "across"),
  );
  c.restore();
}
/** One over its own body, which goes over into it at the hip. */
export function drawGrownLeg(
  c: CanvasRenderingContext2D,
  leg: Leg,
  drawsTorso: Draw,
) {
  drawBentLeg(c, leg);
  // (A sole toward us has its line all round: it grows out of nothing.)
  if (leg.toes === "up") return;
  drawWithin(
    c,
    drawsTorso,
    (on) => drawBentLeg(on, leg),
    (on) => drawStillBody(on, leg),
  );
  drawItsLine(c, leg);
}
