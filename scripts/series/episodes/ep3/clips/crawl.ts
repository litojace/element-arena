/**
 * On mitts and knees, facing right: a mitt goes ahead with the knee of the
 * other side, both are put down, and the body comes on over them; then the
 * other two. All of it is told on the floor: a limb that is down stays on its
 * spot of the planks however the body goes, so nothing slides, hangs over the
 * floor or sinks into it; belly and chin are carried clear of it.
 */
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import type { ArmPose, Point } from "../../../engine/arms";
import { SIDE } from "../../../engine/arm-poses";
import {
  GROUND,
  legsBetween,
  sittingLegs,
  type LegPose,
} from "../../../engine/legs";
import { bump, ease, mix } from "../../../engine/time";
import { FIGURE_MIDDLE, FLOOR_UNDER, FOOT, SHEET } from "../cast/figure-sheet";
import { lowestOf } from "../../../props/foot";
import type { Actor } from "../cast/roof-actors";
import { nearArmOver } from "../props/near-arm-over";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";

/** One pull: when it starts, for how long, and how far it brings the body, in
 *  heights. */
export interface Pull {
  at: number;
  long: number;
  brings: number;
}
/** Mitt and knee are on their way for so long before a pull, and down again so
 *  long before it. */
const GATHERS = 0.42,
  DOWN = 0.06;

/** A spot by its way ahead of the body's middle and its height over the floor
 *  that is seen, in rig units. */
interface Spot {
  ahead: number;
  over: number;
}
/** How the body is carried: laid over by so many degrees, its middle so high
 *  over the floor; and flat on its belly. */
const CARRIED = { turn: 73, middle: 18.4 } as const,
  FLAT = { turn: 84, middle: 16.6 } as const;
/** Half as thick as a mitt is at its end, with its line; and how much further
 *  down than its sole a turned foot goes, with its toes and its line. */
const MITT = 3.3,
  TOES = 1.1;
/** The nearer to us a limb is on the floor, the lower its own edge is in the
 *  picture: so much under and over the middle of the body. */
const NEARER = 0.3;
/** Right under shoulder and hip, where a limb is half way through its work. A
 *  leg this short is a shin on the floor: its knee, and its foot behind. Each
 *  touches the floor with its own lowest edge. */
const PAW = {
    armL: { ahead: -11, over: MITT + NEARER },
    armR: { ahead: -16, over: MITT - NEARER },
  } as const satisfies Record<string, Spot>,
  /** (Of the edge of its foot, whichever way that is turned.) */
  FOOT_AT = {
    legL: { ahead: -43, over: NEARER },
    legR: { ahead: -46, over: -NEARER },
  } as const satisfies Record<string, Spot>,
  /** From the foot. */
  KNEE = { ahead: 6.6, over: 1.8 } as const;
const LIFTS = { paw: 5, foot: 2.2 } as const;
/** On its toes and its instep: turned over by so many degrees from flat. */
const SOLE = { down: 128, up: 150 } as const;
const RADIANS = Math.PI / 180;

/** How far a body has come at `t`. */
export const comeBy = (t: number, pulls: readonly Pull[]) =>
  pulls.reduce(
    (all, { at, long, brings }) => all + brings * ease(t, at, at + long),
    0,
  );

interface Limbs {
  /** How far ahead of their middle they are, in heights. */
  ahead: number;
  /** 1 at their highest, on the way. */
  lifted: number;
}
/** Of the mitt and the knee that go `turn`th. They are put down where the two
 *  pulls that follow bring the body over them. */
export function limbsAt(t: number, pulls: readonly Pull[], turn: 0 | 1): Limbs {
  const bringsAt = (i: number) => pulls[i]?.brings ?? 0;
  // (The other two stand ready for the first pull.)
  let at = turn ? bringsAt(0) / 2 : -bringsAt(0) / 2,
    comes = 0,
    lifted = 0;
  pulls.forEach(({ at: starts, brings }, i) => {
    if (i % 2 === turn) {
      const [from, until] = [starts - GATHERS, starts - DOWN],
        next = comes + (brings + bringsAt(i + 1)) / 2;
      at = mix(at, next, ease(t, from, until));
      lifted += bump(t, from, until);
    }
    comes += brings;
  });
  return { ahead: at - comeBy(t, pulls), lifted };
}

interface Carried {
  turn: number;
  middle: number;
}
/** A spot over the floor on a figure's own sheet, from its foot, in rig units. */
function onSheet({ turn, middle }: Carried, { ahead, over }: Spot): Point {
  const down = middle - over,
    [cos, sin] = [Math.cos(turn * RADIANS), Math.sin(turn * RADIANS)];
  return {
    x: ahead * cos + down * sin,
    y: down * cos - ahead * sin - FIGURE_MIDDLE * RIG_TALL,
  };
}
const moved = ({ ahead, over }: Spot, by: Spot): Spot => ({
  ahead: ahead + by.ahead,
  over: over + by.over,
});
/** A mitt that carries it, from its spot on the floor up. */
function pawAt(
  arm: "armL" | "armR",
  body: Carried,
  { ahead, lifted }: Limbs,
): ArmPose {
  const { x, y } = onSheet(
      body,
      moved(PAW[arm], { ahead: ahead * RIG_TALL, over: LIFTS.paw * lifted }),
    ),
    dense = SHEET.dense / RIG_TALL;
  return {
    arm,
    bones: { upper: 90, fore: 90 },
    rests: {
      on: [FOOT.x + x * dense, FOOT.y + y * dense],
      // (The far shoulder is so low that an elbow behind it would be in the
      //  floor.)
      ...{ much: 1, elbowBack: arm === "armR" },
    },
  };
}
/** How far under its ankle a foot's edge is, its sole turned so. */
const footUnder = (turn: number, toes = TOES) =>
  lowestOf(turn) * BODY_ART_IN_RIG + toes;
/** The same leg with its foot out of the floor, if it was in it; its toes come
 *  down to it only as it kneels. */
function outOfFloor(
  leg: LegPose,
  { turn, middle }: Carried,
  kneels: number,
): LegPose {
  const { foot, sole = 0 } = leg,
    [cos, sin] = [Math.cos(turn * RADIANS), Math.sin(turn * RADIANS)],
    over = middle - foot.x * sin - (foot.y + FIGURE_MIDDLE * RIG_TALL) * cos,
    edge = over - footUnder(sole + turn * RADIANS, TOES * kneels ** 2),
    rises = Math.max(0, FOOT_AT[leg.leg].over - edge);
  return {
    ...leg,
    foot: { x: foot.x - rises * sin, y: foot.y - rises * cos },
  };
}
function footAt(
  leg: "legL" | "legR",
  body: Carried,
  { ahead, lifted }: Limbs,
): LegPose {
  const turn = mix(SOLE.down, SOLE.up, lifted) * RADIANS,
    under = footUnder(turn),
    foot = moved(FOOT_AT[leg], {
      ...{ ahead: ahead * RIG_TALL, over: under + LIFTS.foot * lifted },
    });
  return {
    ...{ leg, knee: -1, near: leg === "legR", toes: 1 },
    hip: onSheet(body, moved(foot, KNEE)),
    foot: onSheet(body, foot),
    sole: turn - body.turn * RADIANS,
  };
}

/** Its head, upright before it, from where its neck is: ahead and up, in cm;
 *  lying, its chin is on the floor. It dips a little into every pull. */
const HEAD = {
  carried: { ahead: 9, up: 0, turn: -6 },
  lying: { ahead: 9, up: -9, turn: 6 },
  dips: { up: -2, turn: 5 },
} as const;
/** `onLimbs`: 0 for one who sits, whose head is where its neck has it. */
function headAt({ turn }: Carried, lies: number, pulling: number, onLimbs = 1) {
  const { carried, lying, dips } = HEAD,
    ahead = onLimbs * mix(carried.ahead, lying.ahead, lies),
    up = mix(carried.up, lying.up, lies) + dips.up * pulling,
    by = onLimbs * mix(carried.turn, lying.turn, lies) + dips.turn * pulling,
    [cos, sin] = [Math.cos(turn * RADIANS), Math.sin(turn * RADIANS)];
  return raisedHead(by - turn, -ahead * sin - up * cos, ahead * cos - up * sin);
}

/** Its back rises over the limbs that carry it, and its hips go to and fro. */
const WORKS = { rises: 0.2, sways: 0.8 } as const;
/** Its weight, from its picture's middle: between its limbs. */
const WEIGHT_AT = -0.36;
type Pairs = readonly [first: Limbs, second: Limbs];
/** On its limbs with the body carried so. The mitt nearer to us goes with the
 *  far knee, and the other two together. */
const carriedBy = (body: Carried, [first, second]: Pairs) => ({
  ...{ tilt: body.turn, lies: true },
  /** Its picture's foot, under the floor by so much, in heights. */
  up: (body.middle - FLOOR_UNDER) / RIG_TALL - FIGURE_MIDDLE,
  arms: [pawAt("armL", body, second), pawAt("armR", body, first)],
  legs: [footAt("legL", body, first), footAt("legR", body, second)],
  without: HEAD_PARTS,
});
type OnFours = Partial<Actor> & { up: number };
/** `lies`: how far its limbs have given way under it. */
export function crawling(t: number, pulls: readonly Pull[], lies = 0): OnFours {
  const pulling = pulls.reduce(
      (all, { at, long }) => all + bump(t, at, at + long),
      0,
    ),
    swayed = pulls.reduce(
      (all, { at, long }, i) =>
        all + (i % 2 ? 1 : -1) * bump(t, at - GATHERS, at + long),
      0,
    ),
    body = {
      turn: mix(CARRIED.turn + WORKS.sways * swayed, FLAT.turn, lies),
      middle: mix(CARRIED.middle + WORKS.rises * pulling, FLAT.middle, lies),
    };
  return {
    ...carriedBy(body, [limbsAt(t, pulls, 0), limbsAt(t, pulls, 1)]),
    aside: WEIGHT_AT,
    before: [headAt(body, lies, pulling), nearArmOver],
  };
}

/** From a sitter's middle to the spot of the floor it sits on, in rig units. */
const SEAT_UNDER = FIGURE_MIDDLE * RIG_TALL + GROUND,
  /** That spot over the floor that is seen. */
  SEAT_RESTS = FLOOR_UNDER - GROUND;
/** How far ahead of its seat a sitter's middle is, `over` onto its limbs. */
export const goneAhead = (over: number) =>
  (SEAT_UNDER * Math.sin(CARRIED.turn * over * RADIANS)) / RIG_TALL;
/** So much higher half way, for its legs to come under it. */
const LEGS_UNDER = 3;
/** Past this its near arm is before its head. */
const ARM_BEFORE_HEAD = 0.5;
/** From sitting, facing right, onto mitts and knees: it goes over round its
 *  seat, which comes up last, its mitts to the floor ahead, its legs under it. */
export function goingOver(
  over: number,
  t: number,
  pulls: readonly Pull[],
): OnFours {
  const turn = CARRIED.turn * over,
    onSeat = SEAT_UNDER * Math.cos(turn * RADIANS) + SEAT_RESTS,
    last = SEAT_UNDER * Math.cos(CARRIED.turn * RADIANS) + SEAT_RESTS,
    body = {
      turn,
      middle:
        onSeat +
        (CARRIED.middle - last) * over ** 2 +
        LEGS_UNDER * bump(over, 0, 1),
    },
    // (Its mitts go to where they will stand, not along with its middle.)
    yetToCome = goneAhead(1) - goneAhead(over),
    there = (turn: 0 | 1): Limbs => {
      const { ahead, lifted } = limbsAt(t, pulls, turn);
      return { ahead: ahead + yetToCome, lifted };
    },
    { arms, legs, ...rest } = carriedBy(body, [there(0), there(1)]),
    sat = sittingLegs("right", 1),
    lap = [SIDE.farHangs, SIDE.hangs];
  return {
    ...rest,
    ...{ sits: 1 - over, aside: WEIGHT_AT * over },
    arms: arms.map((it, i) => ({
      ...it,
      bones: lap[i],
      rests: it.rests && { ...it.rests, much: ease(over, 0, 0.45) },
    })),
    legs: legsBetween(sat, legs, over).map((leg, i) => {
      const goes = {
        ...{ ...leg, seated: over <= 0 },
        sole: mix(sat[i].sole!, legs[i].sole!, over),
      };
      return goes.seated ? goes : outOfFloor(goes, body, over);
    }),
    before: [
      headAt(body, 0, 0, over),
      ...(over > ARM_BEFORE_HEAD ? [nearArmOver] : []),
    ],
  };
}
