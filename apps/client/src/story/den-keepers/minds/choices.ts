/**
 * Where one would rather be (docs/den-keepers.md, "Between the fighters",
 * "A mind of their own"): the free places, how well the stage shows them,
 * and what each gives this one now. Changes nobody.
 */
import { overlap } from "../rooms/fits";
import { BEHIND_A_HEAD, type Slot } from "../rooms/slots";
import type { Box } from "../rooms/types";
import {
  behindFighters,
  grown,
  mayRest,
  openAir,
  WELL_SEEN,
  type Sight,
} from "../sight";
import { ALONG, UP } from "../moves/gaits";
import type { BodyId } from "../who";
import { flightTo } from "./flights";
import { middle, type Life, type Random } from "./life";
import { BARE, FRIEND, GIVES, NATURES, NEEDS, type Needs } from "./natures";

/** This near is together. */
export const NEAR = 190;
/** Between two bodies at rest. */
export const APART = 6;
/** How much more hidden a place may be than the best there is. */
const SLACK = 0.08;
/** Who can go up a wall leaves the floor to those who can't. */
const LEAVES_FLOOR = 0.3;
/** This far is a real outing, units. */
const ROAMS = 420;
/** How much it matters whom it is drawn to, against what it needs. */
const FOND = 0.35;
const PULLED = 2.5;

export interface Choices {
  sight: Sight;
  lives: readonly Life[];
  random: Random;
}

/** What everyone but `me` takes up, where they are and where they go. */
export const taken = (lives: readonly Life[], me?: Life): Box[] =>
  lives.flatMap((l) =>
    l === me
      ? l.home
        ? [l.home.takes]
        : []
      : [l.at.takes, ...(l.home && l.home !== l.at ? [l.home.takes] : [])],
  );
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
const STACKED = 2;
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
    behindFighters(sight, slot.box) * 1.5 -
    (slot.surface.kind !== "air" && stacked(slot.takes, others) ? STACKED : 0) -
    (slot.hides ? HIDES : 0) -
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

/** The places nobody is at, or going to, a few steps from `from`. */
export function freeFor(
  { sight, lives }: Choices,
  life: Life,
  from?: Slot,
  steps = 40,
) {
  const others = taken(lives, life);
  return life.slots.filter(
    (s) =>
      !others.some((b) => overlap(grown(b, APART), s.takes)) &&
      (!from || Math.abs(s.x - from.x) + Math.abs(s.y - from.y) > steps) &&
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
  flightTo(sight, to, from, inTheAir(lives, life)) !== undefined;

/**
 * The places worth going to: under no control, and hardly more hidden
 * than the best one free. On the floor clear of every fighter wherever
 * that can be had, and nobody leaves a good place for a hidden one.
 */
function goodOf(
  sight: Sight,
  free: readonly Slot[],
  slack: number,
  from?: Slot,
  /** It has walls to be on: on the floor only where nothing hides it. */
  climbs = false,
) {
  const places = free
      .filter((s) => mayRest(sight, s.box))
      .map((slot) => ({ slot, hides: behindFighters(sight, slot.box) })),
    least = Math.min(...places.map((p) => p.hides)),
    here = from && behindFighters(sight, from.box),
    most = here === undefined ? Infinity : Math.max(WELL_SEEN, here);
  return places
    .filter(({ slot, hides }) =>
      slot.surface.kind === "floor"
        ? least > 0 && here !== 0 && !climbs
          ? hides <= Math.min(most, least + slack)
          : hides === 0
        : hides <= Math.min(most, Math.max(WELL_SEEN, least + SLACK)),
    )
    .map((p) => p.slot);
}

/** The best place for it now, other than where it is. */
export function choose(
  asked: Choices,
  life: Life,
  from?: Slot,
  slack = SLACK,
): Slot | undefined {
  const others = taken(asked.lives, life),
    free = freeFor(asked, life, from);
  return goodOf(asked.sight, free, slack, from, UP[life.id] !== undefined)
    .map((slot) => ({ slot, s: score(asked, life, slot, others, from) }))
    .sort((a, b) => b.s - a.s)
    .find(({ slot }) => canGet(asked, life, slot, from))?.slot;
}
