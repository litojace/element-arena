/**
 * Nobody stands like a cut-out: over whatever a clip has somebody do, its
 * weight goes slowly from foot to foot, and all that is soft on it comes
 * after: ears, scarf, wings and tail, a moment late and a little too far. Its
 * fire feels how its tail goes. For every clip alike, from the clip's own
 * poses, so that no shot has to ask for it (the owner, 30 Dec: "cứng").
 */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { acted, type Acted } from "../../../engine/acted";
import { lagsBehind, type Spring } from "../../../engine/spring-lag";
import { RIG_TALL } from "../../../engine/studio";
import { hasTail } from "../../../engine/tail-art";
import type { TailPose } from "../../../engine/tail-chain";
import { livingTail, swung } from "../../../engine/tail-moves";
import type { HemLate } from "../cast/coat-shapes";
import { onTheFloor } from "../cast/on-the-floor";
import type { Actor } from "../cast/roof-actors";

type Who = readonly Actor[];
/** How a tail that nobody tells anything is held. */
export type OwnBends = (
  id: CharacterId,
  facing: Actor["facing"],
) => readonly number[];

const EARS: Spring = { swings: 13, dies: 0.32 },
  CLOTH: Spring = { swings: 9, dies: 0.38 },
  TAIL: Spring = { swings: 6.5, dies: 0.4 };

/** Each to its own time, or four side by side go like one. */
const OWN_TIME: Partial<Record<CharacterId, { pace: number; from: number }>> = {
  voltkit: { pace: 0.41, from: 0 },
  pyranda: { pace: 0.27, from: 1.9 },
  mossloth: { pace: 0.16, from: 3.1 },
  coilemur: { pace: 0.33, from: 4.4 },
};
const TURN = 2 * Math.PI;
/** Its weight, from -1 on one foot to 1 on the other, never at a beat. */
function weightOf(id: CharacterId, t: number) {
  const { pace, from } = OWN_TIME[id] ?? { pace: 0.3, from: 0 };
  return (
    0.72 * Math.sin(TURN * pace * t + from) +
    0.28 * Math.sin(TURN * pace * 1.63 * t + 2 * from)
  );
}
/** How far it leans over that foot, in radians, its feet where they are; the
 *  head stays behind by so much of it. A seat is still: only the head goes. */
const LEANS = 0.028,
  HEAD_STAYS = 0.75,
  SITTING = 0.55;
const steady = (it: Actor) =>
  onTheFloor(it) ? { body: it.sits ? 0 : 1, head: it.sits ? SITTING : 1 } : AIR;
/** Off the floor nobody stands on a foot. */
const AIR = { body: 0, head: 0 } as const;

/** So far ears and cloth give, in radians for each radian and each rig unit of
 *  what carries them, and at most. */
const EAR = { turn: 1, side: 0.022, down: 0.022, most: 0.2, long: 0.09 },
  /** With the box between them they can't. */
  EAR_BY_BOX = 0.35,
  HANGS = { turn: 0.9, side: 0.03, down: 0.018, most: 0.22 };
/** A tail's tip, in degrees up. (Up is toward its own head, which would hide
 *  what it bears: it goes so much less of that way.) */
const TIP = {
  side: 1.6,
  down: 2.2,
  turn: 55,
  most: 30,
  upShare: 0.4,
  sways: 5,
};

/** How high its fire burns for how it feels, against the game's own; and over so
 *  long it gets there, in seconds. */
const FIRE: Partial<Record<NonNullable<Actor["mood"]>, number>> = {
    ...{ worried: 0.6, sad: 0.6, ashamed: 0.6, hurt: 0.75 },
    ...{ surprised: 1.4, determined: 1.3, happy: 1.12 },
  },
  FIRE_TAKES = 0.3,
  LOOKS = 8;
/** At `t`, of one who has had those moods. */
function fireAt(moodAt: (t: number) => Actor["mood"], t: number) {
  const highs = Array.from({ length: LOOKS }, (_, i) => {
    const mood = moodAt(t - (FIRE_TAKES * i) / LOOKS);
    return (mood && FIRE[mood]) ?? 1;
  });
  return highs.reduce((all, it) => all + it, 0) / LOOKS;
}

/** Less and less the nearer to `most`: nothing soft stops dead. */
const givesWay = (by: number, most: number) => most * Math.tanh(by / most);

type Moment = Acted & { it: Actor };
function momentOf(it: Actor): Moment {
  const own = acted(it.act, it.facing);
  return {
    ...own,
    it,
    x: own.x + it.at.x * RIG_TALL,
    y: own.y - it.at.up * RIG_TALL,
    leans: own.leans + ((it.tilt ?? 0) * Math.PI) / 180,
  };
}

/** `whoAt` tells who is there at any moment, as the clip has it. */
export function withLife(
  whoAt: (t: number) => Who,
  t: number,
  ownBends: OwnBends,
): Who {
  const told = new Map<number, Map<CharacterId, Moment>>(),
    /** (Nothing is known from before the clip.) */
    all = (then: number) => {
      const at = Math.max(0, Math.round(then * 240) / 240),
        known = told.get(at);
      if (known) return known;
      const made = new Map(whoAt(at).map((it) => [it.id, momentOf(it)]));
      told.set(at, made);
      return made;
    };
  return whoAt(t).map((it) => {
    const now = momentOf(it),
      // (One who comes in, or turns round, brings nothing along.)
      at = (then: number) => {
        const was = all(then).get(it.id);
        return was && was.it.facing === it.facing ? was : now;
      };
    return {
      ...it,
      act: actOf(it, t, at),
      sways: swaysAt(it, t),
      hem: hemOf(it, t, at),
      ...tailOfIt(it, t, at, ownBends),
    };
  });
}

/** How far its weight leans its body over, in radians. */
const swaysAt = (it: Actor, t: number) =>
  LEANS * weightOf(it.id, t) * steady(it).body;

function actOf(it: Actor, t: number, at: (t: number) => Moment) {
  const lag = (what: (m: Moment) => number, spring: Spring) =>
      lagsBehind((then) => what(at(then)), t, spring),
    late = weightOf(it.id, t - 0.22) * steady(it).head,
    ears = {
      turn: lag((m) => m.leans + m.nods, EARS),
      side: lag((m) => m.x, EARS),
      down: lag((m) => m.y, EARS),
    },
    cloth = {
      turn: lag((m) => m.leans, CLOTH),
      side: lag((m) => m.x, CLOTH),
      down: lag((m) => m.y, CLOTH),
    };
  return (s: MoveStage) => {
    it.act?.(s);
    s.spin(swaysAt(it, t));
    s.p.head.rotation -= HEAD_STAYS * LEANS * late;
    const loose = it.box?.onHead ? EAR_BY_BOX : 1;
    s.p.ears.rotation +=
      loose * givesWay(EAR.turn * ears.turn + EAR.side * ears.side, EAR.most);
    // (Down goes the head, and the ears are still up there: longer.)
    s.p.ears.scaleY *= 1 - loose * givesWay(EAR.down * ears.down, EAR.long);
    // What hangs from the neck swings the other way than what stands up.
    const swings = givesWay(
      HANGS.turn * cloth.turn - HANGS.side * cloth.side,
      HANGS.most,
    );
    s.p.scarf.rotation += swings;
    s.p.wings.rotation += 0.6 * swings;
    s.p.wings.scaleY *= 1 + givesWay(HANGS.down * cloth.down, EAR.long);
  };
}

/** A hem comes a little late: this cloth is stiff and light. In the body's art
 *  units for each rig unit of what carries it, and at most. */
const HEM_LATE = { side: 1.1, down: 1.4, turn: 26, most: 7 } as const,
  HEM: Spring = { swings: 12, dies: 0.55 };
function hemOf(it: Actor, t: number, at: (t: number) => Moment): HemLate {
  const lag = (what: (m: Moment) => number) =>
      lagsBehind((then) => what(at(then)), t, HEM),
    ahead = it.facing === "right" ? 1 : -1;
  return {
    // (On its art it faces left: ahead is less.)
    ahead: givesWay(
      ahead *
        (HEM_LATE.side * lag((m) => m.x) - HEM_LATE.turn * lag((m) => m.leans)),
      HEM_LATE.most,
    ),
    down: givesWay(HEM_LATE.down * lag((m) => m.y), HEM_LATE.most / 2),
  };
}

function tailOfIt(
  it: Actor,
  t: number,
  at: (t: number) => Moment,
  ownBends: OwnBends,
): Pick<Actor, "tail"> {
  if (!hasTail(it.id) || it.without?.includes("tail")) return {};
  const poseAt = (then: number): TailPose => {
      const { tail } = at(then).it;
      // (Poses told in other numbers of bends can't follow each other.)
      return tail && tail.bends.length === (it.tail ?? tail).bends.length
        ? tail
        : (it.tail ?? { bends: ownBends(it.id, it.facing) });
    },
    { from } = OWN_TIME[it.id] ?? { from: 0 },
    ahead = it.facing === "right" ? 1 : -1,
    toldAt = (then: number): TailPose => {
      const lag = (what: (m: Moment) => number) =>
          lagsBehind((s) => what(at(s)), then, TAIL),
        flung =
          TIP.side * ahead * lag((m) => m.x) -
          TIP.down * lag((m) => m.y) +
          TIP.turn * ahead * lag((m) => m.leans);
      return swung(
        poseAt(then),
        givesWay(flung, TIP.most) * (flung > 0 ? TIP.upShare : 1) +
          TIP.sways * Math.sin(1.7 * then + from) +
          0.4 * TIP.sways * Math.sin(3.1 * then + 2 * from),
      );
    };
  return {
    tail: {
      fire: fireAt((then) => at(then).it.mood, t),
      ...livingTail(toldAt, t),
    },
  };
}
