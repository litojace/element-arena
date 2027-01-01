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
import {
  drawFootsMarks,
  drawSole,
  FOOT,
  footPoints,
  footShape,
  toesEnd,
  type FootAt,
  type Toes,
} from "./foot";
import { LIMB_FURS, type LimbFur } from "./furs";
import { DOWN } from "./heel";
import { STEP, type ArmOver } from "./leg-line";
import {
  drawLineRound,
  fillAsOne,
  INSET,
  pathOf,
  stretch,
  type Swells,
} from "./one-line";
import type { Lies } from "./limb-fur";
import { aroundAll, arcPoints, evenly, filled, hullOf } from "./outline";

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
  /** Its foot lies on its instep, stretched out behind it: that is filled out
   *  from the ankle to the toes, or their two rounds leave a notch between. */
  instep?: boolean;
  /** The way out of its body: down, unless that body lies or hangs. */
  out?: Point;
  /** It stands under a body that leans or lifts: its sides run in one line from
   *  the hip to where its foot is widest. */
  oneLine?: boolean;
  /** Where its body looks, 1 to the picture's right, 0 at us: an open one has
   *  its line round the front of the thigh, so a pale belly ends at it. */
  ahead?: number;
  /** How far an open one goes over into its body at the hip: all of it (1) from
   *  the side; one that points at us (0) has its line all round. */
  melts?: number;
  /** Over its body it has one soft line (soft-leg.ts), not one whose front
   *  half is cut at its middle (grown-leg.ts). */
  soft?: boolean;
  /** The arms that lie over a soft one, in the place's units. */
  under?: readonly ArmOver[];
}

/** Half as wide as it is at the hip, the knee and the ankle. */
export const HALVES = [10, 10.8, 11.8] as const;
/** One that has its sides in one line is a cone, down to a round one so wide
 *  that sits on the same sole. */
const CONE = 14.4;
/** An open one comes out of its body along a slant, halfway between the
 *  way out of that body and its thigh: how far along that its fur is still the
 *  body's own, the body itself goes over into it, and its line swells from
 *  nothing, as a sitter's does (sitting-leg.ts). */
const OPENS = { fur: [-5, 2], body: [-7.5, 3], line: [-6.6, 2.4] } as const;
/** One that doesn't melt into its body has all of that behind its hip. */
const WHOLE_BY = 14;
export const opensAt = (leg: Leg, what: keyof typeof OPENS) => {
  const [from, to] = OPENS[what],
    by = WHOLE_BY * (1 - (leg.melts ?? 1));
  return [from - by, to - by] as const;
};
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
export const between = (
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
  leg: Leg,
) {
  const open = leg.lies === "across",
    [from, to] = opensAt(leg, "fur"),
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
export function swellsOf(way: Point, leg: Leg): Swells | undefined {
  if (leg.lies !== "across") return undefined;
  const [from, to] = opensAt(leg, "line");
  return { way, from, to };
}

/** Where it grows out of its body an open one is still that body: laid as
 *  paint there, from all of it to nothing. */
export function drawStillBody(c: CanvasRenderingContext2D, leg: Leg) {
  const { from, unit, way } = builtOf(leg),
    fades = between(c, way, ...opensAt(leg, "body")),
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
/** In the body's own art units, from its hip. */
export const localOf = ({ from, size }: Leg) => {
  const unit = size * BODY_ART_IN_RIG;
  return (p: Point): Point => ({
    x: (p.x - from.x) / unit,
    y: (p.y - from.y) / unit,
  });
};
/** One circle so much smaller than another with the same middle is inside it,
 *  and their edges never cross. */
const INSIDE = 0.02;
/** Its joints in the body's own art units, from its hip; its shapes, and its
 *  stretches of limb from one joint to the next. */
export function builtOf(leg: Leg) {
  const { from, elbow, paw, size, toes } = leg,
    unit = size * BODY_ART_IN_RIG,
    local = localOf(leg),
    hip = { x: 0, y: 0 },
    knee = local(elbow),
    ankle = local(paw);
  const [atHip, atKnee, atAnkle] = HALVES.map((half) => half - INSET);
  const foot = toes !== "up" && {
      ...{ ...ankle, toes },
      turn: leg.sole ?? Math.atan2(knee.x - ankle.x, ankle.y - knee.y),
    },
    sole = foot && footShape(foot, INSET);
  const stretches: readonly Parameters<typeof stretch>[] = leg.oneLine
    ? [
        [
          ...([hip, atHip] as const),
          ...([
            { x: ankle.x, y: ankle.y + FOOT.deep - CONE },
            CONE - INSET,
          ] as const),
        ],
      ]
    : [
        [hip, atHip, knee, atKnee],
        [knee, atKnee - (leg.soft ? INSIDE : 0), ankle, atAnkle],
      ];
  const shapes = [
    ...stretches.map((it) => stretch(...it)),
    ...(sole ? [sole] : []),
    ...(foot && leg.instep ? [instepOf(foot, atAnkle)] : []),
  ];
  const way = slantOf(knee, leg);
  return { ...{ from, unit, ankle, way, shapes, stretches }, foot, sole };
}
/** From its ankle, so wide, to its toes. */
function instepOf(foot: FootAt, atAnkle: number) {
  const toes = toesEnd(foot, INSET);
  return stretch(foot, atAnkle, toes.at, toes.round);
}
/** How soft the corner is between its shin and its foot, along their edge. */
const SOFT = 2.6;
/** The edge round all of it, in even steps from the middle of its sole. */
export function edgeOf({ stretches, foot }: ReturnType<typeof builtOf>) {
  if (!foot)
    throw new Error("A leg with its sole to us has no edge of its own");
  const round = aroundAll([
      ...stretches.map((it) => arcPoints(hullOf(...it))),
      footPoints(foot, INSET),
    ]),
    sole = {
      x: foot.x - Math.sin(foot.turn) * FOOT.deep,
      y: foot.y + Math.cos(foot.turn) * FOOT.deep,
    };
  return filled(evenly(round, STEP, sole), SOFT / STEP);
}
export function drawBentLeg(c: CanvasRenderingContext2D, leg: Leg) {
  drawItsLine(c, leg);
  drawItsFur(c, leg);
}
/** All of it but its line; a sole toward us is all there is of a leg. */
export function drawItsFur(c: CanvasRenderingContext2D, leg: Leg) {
  const built = builtOf(leg),
    { from, unit, ankle, way, shapes, foot, sole } = built,
    fur = LIMB_FURS[leg.who].leg;
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  // Straight at us, a leg is all behind its foot.
  if (!foot || !sole)
    drawSole(c, fur, { ...ankle, turn: leg.sole ?? 0 }, CHAMPION_OUTLINE);
  else {
    // (A soft one has its line round that edge, its corners filled.)
    const fills = leg.soft && leg.ahead;
    fillAsOne(
      c,
      fills ? [pathOf(edgeOf(built))] : shapes,
      coatOf(c, fur, way, leg),
    );
    drawFootsMarks(c, fur, foot, sole);
  }
  c.restore();
}
/** Its line alone, all round: from nothing where it comes out of its own body;
 *  the one behind is whole. */
export function drawItsLine(c: CanvasRenderingContext2D, leg: Leg) {
  if (leg.toes === "up") return;
  const { from, unit, way, shapes } = builtOf(leg);
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  drawLineRound(c, shapes, LIMB_FURS[leg.who].leg.ink, swellsOf(way, leg));
  c.restore();
}
