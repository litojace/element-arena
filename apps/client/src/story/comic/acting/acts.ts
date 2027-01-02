/**
 * What an actor's gestures (ComicActor.acts) make its body do at a moment of
 * its panel: pure, from the data, for the playing panel and its still alike.
 * The face goes first, then the head, the body, the upper arm, the forearm
 * and last the tail, which swings on a moment; one gesture passes into the next without going back between.
 */
import type { CharacterId } from "@arena/shared";
import type { ActedArm, Acting, BodyActing } from "../../../animation/acting";
import { ease } from "../../../animation/arm-bend";
import { CLOSE_MS, OPEN_MS } from "../../../animation/face-change";
import type { AnyMood } from "../../../creature-design";
import type { ComicActor, Facing } from "../comic-types";
import {
  gestureOf,
  type ArmAngles,
  type BodyAngles,
  type Gesture,
  type GestureName,
} from "./gestures";
import { mannerOf, type Manner } from "./manners";
import { isCalm, restAt, SHIFTS, STRAINING, swingOn } from "./rest";

/** One gesture of an actor. */
export interface Act {
  does: GestureName;
  /** From this ms on; none: as the panel opens it does it already. */
  at?: number;
  /** It is back by then, ms; none: it goes on, or into the next. */
  until?: number;
  /** From the front, the paw on this side of the reader's screen leads (the
   *  right one, if it isn't said). */
  paw?: "left" | "right";
  /** It makes no sound here though the gesture has one (gesture-sounds.ts). */
  sound?: false;
}

/** How long the body takes into a gesture, and out of one, ms. */
const INTO_MS = 520;
const OUT_MS = 620;
/** How long a face takes to come, behind its blink. */
export const FACE_MS = CLOSE_MS + OPEN_MS;
/** What sets off when, ms after the face is there. */
const AFTER = { head: 10, body: 60, upper: 100, fore: 170, tail: 210 } as const;
export type Limb = keyof typeof AFTER;
/** The start of one with no `at`: it has been so all along. */
const ALWAYS = -1e6;

const startOf = ({ at = ALWAYS }: Act) => at;
const rad = (degrees = 0) => (degrees * Math.PI) / 180;

/** When `limb` sets off, ms after its gesture began: the face is there before
 *  anything moves, and shows what the gesture is about to mean. */
export const setsOff = (limb: Limb, { slow }: Manner) =>
  FACE_MS + AFTER[limb] * slow;

/** How long until every part is there, ms. */
export const wayIn = (gesture: Gesture, { slow }: Manner) =>
  (gesture.ms ?? INTO_MS) * slow;

/** How long an act's `limb` has been there at `ms` (under 0: on its way): the
 *  forearms, as all of the body but its tail. */
const sinceThere = (
  act: Act,
  manner: Manner,
  ms: number,
  limb: Limb = "fore",
) =>
  ms -
  startOf(act) -
  setsOff(limb, manner) -
  wayIn(gestureOf(act.does), manner);

/** The same, once its paw has swung all it does. */
const sinceSwung = (act: Act, manner: Manner, ms: number) =>
  sinceThere(act, manner, ms) -
  (act.at === undefined ? 0 : swingsFor(gestureOf(act.does)) * manner.slow);

/** What is left of an act that goes back by its `until`, 0 to 1. */
function leftOf({ until }: Act, { slow }: Manner, ms: number, still: boolean) {
  if (until === undefined) return 1;
  if (still) return ms < until ? 1 : 0;
  const out = OUT_MS * slow;
  return 1 - ease((ms - until + out) / out);
}

/**
 * How far each act has the body, at `ms`: they add up to at most 1. An act
 * goes as the next one comes. With Reduce motion (`still`) it is there, or
 * it isn't.
 */
function shares(
  acts: readonly Act[],
  manner: Manner,
  limb: Limb,
  ms: number,
  still: boolean,
): number[] {
  const after = setsOff(limb, manner);
  const comes = acts.map((act) => {
    const since = ms - startOf(act);
    if (still) return since >= 0 ? 1 : 0;
    return ease((since - after) / wayIn(gestureOf(act.does), manner));
  });
  return acts.map((act, i) => {
    // What came later lies over it.
    const under = comes.slice(i + 1).reduce((k, c) => k * (1 - c), 1);
    return comes[i] * leftOf(act, manner, ms, still) * under;
  });
}

/** How far a pulse is out just now, 0 to 1: it beats as its gesture comes, but
 *  a paw swings once it is up. */
function pulseAt(act: Act, ms: number, manner: Manner) {
  const gesture = gestureOf(act.does),
    { pulse } = gesture;
  if (!pulse || act.at === undefined) return 0;
  const since = swingsFor(gesture)
      ? sinceThere(act, manner, ms)
      : ms - act.at - setsOff("fore", manner),
    beat = since / (pulse.every * manner.slow);
  if (beat <= 0 || beat >= pulse.times) return 0;
  // Each a little less than the one before.
  return Math.sin(beat * Math.PI) ** 2 * (1 - (0.5 * beat) / pulse.times);
}

const HEAD: ReadonlySet<keyof BodyAngles> = new Set([
  "nod",
  "cock",
  "tuck",
  "ears",
  "streams",
]);
const BODY_KEYS = [
  "ahead",
  "aside",
  "nod",
  "cock",
  "shoulders",
  "sink",
  "tuck",
  "ears",
  "streams",
  "tips",
  "digs",
  "kicks",
  "trails",
  "squeeze",
  "tail",
] as const satisfies readonly (keyof BodyAngles)[];

/** The angles as the rig takes them, seen from `facing`. */
function asSeen(b: Required<BodyAngles>, facing: Facing): BodyActing {
  const profile = facing === "left" || facing === "right";
  return {
    lean: rad(profile ? b.ahead : b.aside),
    nod: rad(profile ? b.nod : b.cock),
    // From the front a face goes down by coming lower.
    tuck: b.tuck + (profile ? 0 : NOD_LOWERS * b.nod),
    shoulders: b.shoulders,
    sink: b.sink,
    ears: b.ears,
    tail: rad(b.tail),
    streams: rad(b.streams),
    trails: rad(profile ? b.trails : -b.trails),
    squeeze: b.squeeze,
  };
}
/** What only one on its seat does, seen from the side. */
const seatedOnly = (b: Required<BodyAngles>, facing: Facing) =>
  facing === "left" || facing === "right"
    ? {
        tips: rad(b.tips),
        feet: { near: b.digs + b.kicks, far: b.digs - b.kicks },
      }
    : { tips: 0 };
/**
 * The same of one who sits: its bottom, thighs and heels stay on one line on
 * the floor (docs/story-comics.md), so the torso neither sinks nor leans. Its
 * head and shoulders go that way instead.
 */
const onItsSeat = (
  b: BodyActing,
  { tips, feet }: ReturnType<typeof seatedOnly>,
): BodyActing => ({
  ...b,
  feet,
  lean: tips,
  sink: 0,
  // (It lies on the floor already.)
  tail: Math.max(0, b.tail),
  nod: b.nod + LEANS_BY_HEAD * b.lean,
  tuck: b.tuck + Math.max(0, b.sink) / 2,
});
const LEANS_BY_HEAD = 0.5;
/** Rig units a degree. */
const NOD_LOWERS = 0.12;

/** One arm of all the acts together, or none if none of them has it. */
function blended(
  arms: readonly (ArmAngles | undefined)[],
  upper: readonly number[],
  fore: readonly number[],
): ActedArm | undefined {
  const sum = (weights: readonly number[], of?: "upper" | "fore") =>
    arms.reduce(
      (all, a, i) => all + (a ? weights[i] * (of ? a[of] : 1) : 0),
      0,
    );
  const came = { upper: sum(upper), fore: sum(fore) };
  if (came.upper <= 0) return undefined;
  const most = Math.max(...arms.map((a, i) => (a ? upper[i] : 0))),
    strongest = arms.find((a, i) => a && upper[i] === most);
  const leads = rad(sum(upper, "upper") / came.upper);
  return {
    upper: leads,
    fore: came.fore > 0 ? rad(sum(fore, "fore") / came.fore) : leads,
    came,
    palm: strongest?.palm,
    stretched: arms.reduce(
      (all, a, i) => all + (a?.stretched ? upper[i] : 0),
      0,
    ),
  };
}

/** `a` on its way to `b`, 0 to 1. */
const swung = (a: ArmAngles, b: ArmAngles | undefined, k: number) =>
  b
    ? {
        ...a,
        upper: a.upper + (b.upper - a.upper) * k,
        fore: a.fore + (b.fore - a.fore) * k,
      }
    : a;
/** Its paws this far over to where a beat takes them just now, 0 to 1. */
function swinging({ front, side, ...gesture }: Gesture, k: number): Gesture {
  return {
    ...gesture,
    front: front && { ...front, lead: swung(front.lead, front.swings, k) },
    side: side && {
      ...side,
      near: side.near && swung(side.near, side.scrapes?.near, k),
      far: side.far && swung(side.far, side.scrapes?.far, k),
      reach: side.reach && swung(side.reach, side.swings, k),
    },
  };
}
/** How long a gesture's paw swings once it is there, ms: it stays at its
 *  biggest until then. */
export const swingsFor = ({ front, side, pulse }: Gesture) =>
  pulse && (front?.swings ?? side?.swings) ? pulse.every * pulse.times : 0;

/** Who acts, and how it is seen just now. */
interface Actor {
  who: CharacterId;
  facing: Facing;
  /** Its near paw holds something, and stays where it is. */
  nearFull: boolean;
  /** From the front, only its paw on the reader's left is free of its own
   *  things (a mallet, a staff). */
  leadsLeft?: boolean;
  /** On its seat, which stays where it is. */
  sits?: boolean;
}

/** The acts of one who is where it goes from the start (Reduce motion): what
 *  comes after the way there is there too (Gesture.passing). */
function arrived(acts: readonly Act[]): readonly Act[] {
  const last = acts
      .map(({ does }) => !!gestureOf(does).passing)
      .lastIndexOf(true),
    [next, ...later] = acts.slice(last + 1);
  return last < 0 || !next ? acts : [{ ...next, at: undefined }, ...later];
}

/** What `all` its acts make its body do at `ms`, or undefined for nothing. */
export function actingAt(
  all: readonly Act[] | undefined,
  { who: id, facing, nearFull, leadsLeft, sits }: Actor,
  ms: number,
  still: boolean,
): Acting | undefined {
  const acts = all && still ? arrived(all) : all;
  if (!acts?.length) return undefined;
  const manner = mannerOf(id),
    at = (limb: Limb) => shares(acts, manner, limb, ms, still),
    [head, body, upper, fore, tail] = [
      at("head"),
      at("body"),
      at("upper"),
      at("fore"),
      at("tail"),
    ];
  if (![head, body, upper].some((s) => s.some((k) => k > 0))) return undefined;
  const rests = acts.map((act) =>
    gestureOf(act.does).strains
      ? STRAINING
      : restAt(sinceSwung(act, manner, ms), manner.slow, still),
  );
  const swings = acts.map((act) =>
    still || act.at === undefined
      ? 0
      : swingOn(sinceThere(act, manner, ms, "tail"), manner.slow),
  );
  const lefts = acts.map(({ paw }) => paw === "left" || !!leadsLeft),
    profile = facing === "left" || facing === "right";
  const total = {} as Required<BodyAngles>;
  for (const key of BODY_KEYS) {
    const weights = HEAD.has(key) ? head : key === "tail" ? tail : body;
    total[key] = acts.reduce((all, act, i) => {
      const { body: plain, side, pulse } = gestureOf(act.does),
        angles = profile ? { ...plain, ...side?.body } : plain,
        mirrored = lefts[i] && (key === "cock" || key === "aside") ? -1 : 1,
        beats = still ? 0 : pulseAt(act, ms, manner),
        { body: eased, shift } = rests[i],
        kept = key === "trails" ? 1 : eased,
        angle =
          (angles[key] ?? 0) * (kept + (key === "tail" ? swings[i] : 0)) +
          (pulse?.adds[key] ?? 0) * beats +
          (SHIFTS[key] ?? 0) * shift;
      return all + weights[i] * angle * mirrored * manner.big;
    }, 0);
  }
  const armsOf = (weights: readonly number[]) =>
    weights.map((k, i) => k * rests[i].arm(gestureOf(acts[i].does).eases ?? 1));
  const poses = acts.map((act) => {
    const { does } = act,
      pose: Gesture = {
        ...gestureOf(does),
        ...manner.arms?.[does],
        ...(sits && manner.seated?.[does]),
      };
    return still ? pose : swinging(pose, pulseAt(act, ms, manner));
  });
  const one = (pick: (g: Gesture) => ArmAngles | undefined) =>
    blended(poses.map(pick), armsOf(upper), armsOf(fore));
  // The paw that leads is the last act's that is on its way or there.
  const last = upper.reduce((at, k, i) => (k > 0 ? i : at), 0);
  return {
    ...(sits
      ? onItsSeat(asSeen(total, facing), seatedOnly(total, facing))
      : asSeen(total, facing)),
    ...(profile
      ? {
          lead: one((g) => g.side?.near),
          other: one((g) => g.side?.far),
          reach: one((g) => g.side?.reach),
        }
      : { lead: one((g) => g.front?.lead), other: one((g) => g.front?.other) }),
    swapped: lefts[last] ?? false,
    nearFull,
  };
}

/** The acts as the panel's end leaves them: only what goes on. */
export function actsAtRest(
  acts: readonly Act[] | undefined,
): readonly Act[] | undefined {
  const last = acts?.at(-1);
  if (!last || last.until !== undefined) return undefined;
  return [{ does: last.does, paw: last.paw }];
}

/** Whether `who` holds its last act at `ms` as its still does, so that the
 *  still can take over. */
export function actsCalm(
  acts: readonly Act[] | undefined,
  who: CharacterId,
  ms: number,
) {
  const last = acts?.at(-1);
  if (!last || last.until !== undefined) return true;
  const manner = mannerOf(who);
  return isCalm(sinceSwung(last, manner, ms), manner.slow);
}

/** Every change of an actor's face, in order: its own, and those its gestures
 *  bring; its own goes where both have one. */
export function moodsOf({
  mood,
  moods = [],
  acts = [],
}: Pick<ComicActor, "mood" | "moods" | "acts">): {
  at: number;
  mood: AnyMood;
}[] {
  const brought = acts.flatMap(({ does, at = ALWAYS }) => {
    const { face } = gestureOf(does),
      told = mood && at === ALWAYS;
    return face &&
      !told &&
      !moods.some((m) => Math.abs(m.at - at) < OWN_FACE_MS)
      ? [{ at, mood: face as AnyMood }]
      : [];
  });
  return [...moods, ...brought].sort((a, b) => a.at - b.at);
}
/** An actor's own face this near a gesture's start is the gesture's. */
export const OWN_FACE_MS = 600;
