/**
 * Where one would rather be (docs/den-keepers.md, "Between the fighters",
 * "A mind of their own"): the free places, how well the stage shows them,
 * and what each gives this one now. Changes nobody.
 */
import { overlap } from "../rooms/fits";
import { BEHIND_A_HEAD, restingView, type Slot } from "../rooms/slots";
import type { Box } from "../rooms/types";
import {
  badlySeen,
  behindFighters,
  feetShow,
  grown,
  hangsClear,
  mayRest,
  openAir,
  underSigns,
  WELL_SEEN,
  type Sight,
} from "../sight";
import { looksWorn } from "../worn";
import { BODIES } from "../rooms/bodies";
import { waysToLook } from "../faces";
import { ALONG, UP } from "../moves/gaits";
import type { BodyId } from "../who";
import { flightTo } from "./flights";
import { middle, type Life, type Random } from "./life";
import { BARE, FRIEND, GIVES, NATURES, NEEDS, type Needs } from "./natures";

/** This near is together. */
export const NEAR = 190;
/** Between two bodies at rest. */
export const APART = 6;
/** Between a flame and any of the others: a hand's width. */
const FLAME_APART = 24;
/** How much more hidden a place may be than the best there is. */
export const SLACK = 0.08;
/** Up there one has room: no more than this of it is behind an ear. */
const A_CORNER = 0.1;
/** Who can go up a wall leaves the floor to those who can't. */
const LEAVES_FLOOR = 0.3;
/** This far is a real outing, units. */
const ROAMS = 420;
/** Nearer than this one doesn't turn round, units. */
export const STEPS_AWAY = 15;
/** How much it matters whom it is drawn to, against what it needs. */
const FOND = 0.35;
const PULLED = 2.5;

export interface Choices {
  sight: Sight;
  lives: readonly Life[];
  random: Random;
}

/** The places of everyone but `me`: where they are, and keep one. */
const keptBy = (lives: readonly Life[], me?: Life): Slot[] =>
  lives.flatMap((l) =>
    l === me ? (l.home ? [l.home] : []) : [...new Set([l.at, l.home ?? l.at])],
  );
/** What everyone but `me` takes up. */
export const taken = (lives: readonly Life[], me?: Life): Box[] =>
  keptBy(lives, me).map((s) => s.takes);
/** How much of one here is behind something, 0 to 1. */
export const hiding = (sight: Sight, { box }: Slot) =>
  behindFighters(sight, box) + underSigns(sight, box);
/** Whether no control is over a place, but for a little of one on the floor. */
export const isUncovered = (sight: Sight, slot: Slot) =>
  mayRest(sight, slot.shown) &&
  (restingView(slot) !== "wall" || hangsClear(sight, slot.shown));
/** Not where one should be found: hidden, or with a fighter under its feet. */
export const illSeen = (sight: Sight, slot: Slot) =>
  badlySeen(sight, slot.box) ||
  !isUncovered(sight, slot) ||
  !feetShow(sight, slot.feet);
/** More of it behind the fighters than this, and it is hidden. */
const HALF = 0.5;
/**
 * A place for this one to be found at: in sight, its face and its feet too,
 * and on nobody's head. In a place it keeps it can't turn (`looks`).
 */
export const isSeen = (
  sight: Sight,
  { id, looks }: Pick<Life, "id" | "looks">,
  slot: Slot,
) =>
  isUncovered(sight, slot) &&
  feetShow(sight, slot.feet) &&
  hiding(sight, slot) <= HALF &&
  !looksWorn(sight, slot.box) &&
  waysToLook(sight, id, slot).some((way) => !looks || way === looks);
/** The others in the air: no way goes through them. */
export const inTheAir = (lives: readonly Life[], me: Life): Box[] =>
  lives
    .filter((l) => l !== me && l.at.surface.kind === "air")
    .map((l) => l.at.box);

const isNear = (a: Slot, b: Slot) => Math.abs(a.x - b.x) <= NEAR;
export const together = (a: Life, b: Life) =>
  isNear(a.at, b.at) && Math.abs(a.at.y - b.at.y) <= NEAR;

/** What a place gives this one, the best of each need. */
export function givesAt(
  { sight }: Pick<Choices, "sight">,
  id: BodyId,
  slot: Slot,
  others: readonly Box[],
) {
  const { likes } = NATURES[id];
  const gives: Partial<Needs> = { ...BARE };
  const add = (from: Partial<Needs>, k: number) => {
    for (const need of NEEDS)
      gives[need] = Math.max(gives[need] ?? 0, (from[need] ?? 0) * k);
  };
  for (const { offer } of slot.has) add(GIVES[offer], likes[offer] ?? 0);
  const x = middle(slot.box);
  if (
    [...others.map(middle), ...sight.fighters.map((f) => f.x)].some(
      (at) => Math.abs(at - x) < NEAR,
    )
  )
    add(FRIEND, 1);
  return gives;
}

/** How much nearer to someone a place is, 0 to 1. */
function nearness(lives: readonly Life[], who: BodyId, slot: Slot) {
  const other = lives.find((l) => l.id === who);
  if (!other) return 0;
  const far = Math.hypot(other.at.x - slot.x, other.at.y - slot.y);
  return Math.max(0, 1 - far / 600);
}

/**
 * Between a head and the feet over it, less than this reads as one on the
 * other (what a top's place takes ends that much above its feet already).
 */
const HEADROOM = 24 + BEHIND_A_HEAD;
/** Whether one at `box` would seem to stand on another's back, or bear it. */
export const stacked = (box: Box, others: readonly Box[]) =>
  others.some((b) => {
    const side = Math.min(b[2], box[2]) - Math.max(b[0], box[0]),
      up = Math.max(b[1] - box[3], box[1] - b[3]);
    return side > (box[2] - box[0]) * 0.15 && Math.abs(up) < HEADROOM;
  });
/** Outlines this far into each other, side to side, are only a hair. */
const HAIR = 4;
/**
 * Whether one of the two is on a raised top right over the other's head: it
 * would seem to stand on it. Nobody rests so.
 */
export function overAHead(a: Slot, b: Slot) {
  if (!a.feet === !b.feet) return false;
  const [up, down] = a.feet ? [a, b] : [b, a];
  if (down.surface.kind !== "floor" && down.surface.kind !== "top")
    return false;
  const side =
    Math.min(up.box[2], down.box[2]) - Math.max(up.box[0], down.box[0]);
  return side > HAIR && down.takes[1] - up.takes[3] < HEADROOM;
}
const STACKED = 2;
/** Between it on a wall and a fighter, units. */
const CLEAR_OF = 10;
/** Whether it would be at a fighter's side there, on a wall. */
const touches = ({ fighters }: Sight, slot: Slot) =>
  restingView(slot) === "wall" &&
  fighters.some(({ parts }) =>
    parts.some((p) => overlap(p, grown(slot.box, CLEAR_OF))),
  );
/** With a whole wall free nobody hangs by a fighter's ear or hand. */
function besideNobody(sight: Sight, places: readonly Slot[]) {
  const apart = places.filter((s) => !touches(sight, s));
  return apart.some((s) => restingView(s) === "wall") ? apart : places;
}
/** And where none is free, rather on the floor or a ledge. */
const TOUCHES = 2;
const HIDES = 0.3;

/** How well a place suits it now. */
export function score(
  asked: Choices,
  life: Life,
  slot: Slot,
  others: readonly Box[],
  from?: Slot,
) {
  const { sight, lives, random } = asked,
    gives = givesAt(asked, life.id, slot, others),
    need = NEEDS.reduce((sum, n) => sum + life.needs[n] * (gives[n] ?? 0), 0),
    x = middle(slot.box),
    crowd = others.filter((b) => Math.abs(middle(b) - x) < 150).length,
    away = from ? Math.abs(from.x - slot.x) : 0,
    { fond, roams = 0 } = NATURES[life.id],
    { pull } = life;
  return (
    need +
    random() * 0.12 -
    Math.max(0, crowd - 1) * 0.35 -
    hiding(sight, slot) * 1.5 -
    (slot.surface.kind !== "air" && stacked(slot.takes, others) ? STACKED : 0) -
    (slot.hides ? HIDES : 0) -
    (touches(sight, slot) ? TOUCHES : 0) -
    (UP[life.id] && slot.surface.kind === "floor" ? LEAVES_FLOOR : 0) -
    (life.upset ? -away / 700 : away / 2600) +
    (roams * Math.min(away, ROAMS)) / ROAMS -
    (slot.has.some((h) => life.lately.includes(h.of)) ? 0.5 : 0) +
    (fond ? FOND * nearness(lives, fond, slot) : 0) +
    (pull
      ? PULLED * nearness(lives, pull.who, slot) * (pull.to === "near" ? 1 : -1)
      : 0)
  );
}

/** What the others take up, and the room each needs round it beside `me`. */
const roomRound = (lives: readonly Life[], me: Life) =>
  [me, ...lives.filter((l) => l !== me)].flatMap((l) => {
    const flame = l !== me && (BODIES[l.id].flame ?? BODIES[me.id].flame);
    return taken(l === me ? [me] : [l], me).map((b) =>
      grown(b, flame ? FLAME_APART : APART),
    );
  });
/** The places nobody is at, or going to, a few steps from `from`. */
export function freeFor(
  { sight, lives }: Choices,
  life: Life,
  from?: Slot,
  steps = 40,
  slots = life.slots,
) {
  const others = roomRound(lives, life),
    heads = keptBy(lives, life).filter((s) => s !== life.home);
  return slots.filter(
    (s) =>
      (!from || Math.abs(s.x - from.x) + Math.abs(s.y - from.y) > steps) &&
      !others.some((b) => overlap(b, s.takes)) &&
      !heads.some((head) => overAHead(s, head)) &&
      (!flies(life) || openAir(sight, s.box)),
  );
}
const flies = ({ id }: Life) => ALONG[id] === "fly";
/** Whether there is a way there; a flight takes some working out. */
export const canGet = (
  { sight, lives }: Choices,
  life: Life,
  to: Slot,
  from?: Slot,
) =>
  !flies(life) ||
  flightTo(sight, to, from, inTheAir(lives, life), life.overHeads) !==
    undefined;

/** In the air with the others so near that there is no way out past them. */
export const boxedIn = (asked: Choices, life: Life) =>
  flies(life) &&
  !freeFor(asked, life, life.at, STEPS_AWAY, life.turns).some(
    (s) =>
      behindFighters(asked.sight, s.box) <= WELL_SEEN &&
      canGet(asked, life, s, life.at),
  );

/**
 * The places worth going to: under no control, and hardly more hidden
 * than the best one free. On the floor clear of every fighter wherever
 * that can be had, and nobody leaves a good place for a hidden one.
 */
function goodOf(
  sight: Sight,
  life: Life,
  free: readonly Slot[],
  slack: number,
  from?: Slot,
) {
  /** It has walls to be on: on the floor only where nothing hides it. */
  const climbs = UP[life.id] !== undefined,
    places = free
      .filter((s) => isSeen(sight, life, s))
      .map((slot) => ({ slot, hides: hiding(sight, slot) })),
    least = Math.min(...places.map((p) => p.hides)),
    here = from && hiding(sight, from),
    most = here === undefined ? Infinity : Math.max(WELL_SEEN, here);
  return besideNobody(
    sight,
    places
      .filter(({ slot, hides }) =>
        slot.surface.kind === "floor"
          ? least > 0 && here !== 0 && !climbs
            ? hides <= Math.min(most, least + slack)
            : hides === 0
          : hides <= Math.min(most, Math.max(A_CORNER, least + SLACK)),
      )
      .map((p) => p.slot),
  );
}

/** The best place for it now, other than where it is. */
export function choose(
  asked: Choices,
  life: Life,
  from?: Slot,
  slack = SLACK,
  /** Whether it would go there that way. */
  goes: (to: Slot) => boolean = () => true,
): Slot | undefined {
  const others = taken(asked.lives, life),
    free = freeFor(asked, life, from);
  return goodOf(asked.sight, life, free, slack, from)
    .map((slot) => ({ slot, s: score(asked, life, slot, others, from) }))
    .sort((a, b) => b.s - a.s)
    .find(({ slot }) => canGet(asked, life, slot, from) && goes(slot))?.slot;
}
