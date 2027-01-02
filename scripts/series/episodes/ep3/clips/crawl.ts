/**
 * On mitts and knees, facing right: a mitt goes ahead with the knee of the
 * other side, both are put down, and the body comes on over them; then the
 * other two. All of it is told on the floor: a limb that is down stays on its
 * spot of the planks however the body goes, so nothing slides, hangs over the
 * floor or sinks into it; belly and chin are carried clear of it.
 */
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import type { ArmPose, Point } from "../../../engine/arms";
import type { LegPose } from "../../../engine/legs";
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
/** Right under shoulder and hip, where a limb is half way through its work.
 *  Each touches the floor with its own lowest edge. */
const PAW = {
    armL: { ahead: -11, over: MITT + NEARER },
    armR: { ahead: -16, over: MITT - NEARER },
  } as const satisfies Record<string, Spot>,
  /** (Of the edge of its foot, whichever way that is turned.) */
  FOOT_AT = {
    legL: { ahead: -37, over: NEARER },
    legR: { ahead: -38, over: -NEARER },
  } as const satisfies Record<string, Spot>,
  /** Its hips, on its own sheet: in its body, wherever its feet are. (It lies
   *  along its sheet: more y is further back.) */
  HIP = { legL: { x: 2, y: -7.2 }, legR: { x: -2, y: -7.2 } } as const;
/** Arms and legs are soft: at the end of a pull they stretch a little, so that
 *  what is down stays down and nothing comes off its body (the owner, 30 Dec). */
const GIVES = { arm: 0.1, leg: 0.32 } as const;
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
/** On an arm that carries it the sleeve has slid down to the wrist, narrow: the
 *  far one is seen between the coat and its cuff. */
const SLEEVE = { ends: 0.78, flares: 0.12 } as const;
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
    sleeve: SLEEVE,
    rests: {
      on: [FOOT.x + x * dense, FOOT.y + y * dense],
      // (The far shoulder is so low that an elbow behind it would be in the
      //  floor.)
      ...{ much: 1, elbowBack: arm === "armR", gives: GIVES.arm },
    },
  };
}
/** How far under its ankle a foot's edge is, its sole turned so. */
const footUnder = (turn: number) => lowestOf(turn) * BODY_ART_IN_RIG + TOES;
function footAt(
  leg: "legL" | "legR",
  body: Carried,
  { ahead, lifted }: Limbs,
  lower: number,
): LegPose {
  const turn = mix(SOLE.down, SOLE.up, lifted) * RADIANS,
    under = footUnder(turn),
    foot = moved(FOOT_AT[leg], {
      ...{ ahead: ahead * RIG_TALL, over: under + LIFTS.foot * lifted - lower },
    });
  return {
    ...{ leg, knee: -1, near: leg === "legR", toes: 1 },
    hip: HIP[leg],
    gives: GIVES.leg,
    foot: onSheet(body, foot),
    ...{ sole: turn - body.turn * RADIANS, instep: true },
  };
}

/** Its head, upright before it, from where its neck is: ahead and up, in cm;
 *  lying, its chin is on the floor. It dips a little into every pull. */
const HEAD = {
  carried: { ahead: 9, up: 0, turn: -6 },
  lying: { ahead: 9, up: -9, turn: 6 },
  dips: { up: -2, turn: 5 },
} as const;
function headAt({ turn }: Carried, lies: number, pulling: number) {
  const { carried, lying, dips } = HEAD,
    ahead = mix(carried.ahead, lying.ahead, lies),
    up = mix(carried.up, lying.up, lies) + dips.up * pulling,
    by = mix(carried.turn, lying.turn, lies) + dips.turn * pulling,
    [cos, sin] = [Math.cos(turn * RADIANS), Math.sin(turn * RADIANS)];
  return raisedHead(by - turn, -ahead * sin - up * cos, ahead * cos - up * sin);
}

/** Its back rises over the limbs that carry it, and its hips go to and fro. */
const WORKS = { rises: 0.2, sways: 0.15 } as const;
/** Its weight, from its picture's middle: between its limbs. */
const WEIGHT_AT = -0.36;
type Pairs = readonly [first: Limbs, second: Limbs];
/** On its limbs with the body carried so. The mitt nearer to us goes with the
 *  far knee, and the other two together. */
const carriedBy = (body: Carried, [first, second]: Pairs, lower = 0) => ({
  ...{ tilt: body.turn, lies: true },
  /** Its picture's foot, under the floor by so much, in heights. */
  up: (body.middle - FLOOR_UNDER) / RIG_TALL - FIGURE_MIDDLE,
  arms: [pawAt("armL", body, second), pawAt("armR", body, first)],
  legs: [
    footAt("legL", body, first, lower),
    footAt("legR", body, second, lower),
  ],
  // (Its tail lies over the far one, and what still showed of that were scraps:
  //  the owner, 30 Dec.)
  farLegHidden: true,
  without: HEAD_PARTS,
});
type OnFours = Partial<Actor> & { up: number; tilt: number };
/** Its hind half still lower, behind an edge its belly is across: turned so many
 *  degrees less, its middle and its feet lower, in rig units. */
const ACROSS = { turn: -15, middle: -3, feet: 15 } as const;
/** `lies`: how far its limbs have given way under it; `across`: how far its hind
 *  half still hangs over an edge; `reach`: how high its near mitt is up yet. */
export function crawling(
  t: number,
  pulls: readonly Pull[],
  lies = 0,
  { across = 0, reach = 0 } = {},
): OnFours {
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
      turn:
        mix(CARRIED.turn + WORKS.sways * swayed, FLAT.turn, lies) +
        ACROSS.turn * across,
      middle:
        mix(CARRIED.middle + WORKS.rises * pulling, FLAT.middle, lies) +
        ACROSS.middle * across,
    };
  const near = limbsAt(t, pulls, 0);
  return {
    ...carriedBy(
      body,
      [{ ...near, lifted: near.lifted + reach }, limbsAt(t, pulls, 1)],
      ACROSS.feet * across,
    ),
    aside: WEIGHT_AT,
    before: [headAt(body, lies, pulling), nearArmOver],
  };
}
