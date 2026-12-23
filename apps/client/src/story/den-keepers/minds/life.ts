/**
 * One small life (docs/den-keepers.md, "A mind of their own"): where it is,
 * what it needs, what it is doing and what it is about to. Only the minds
 * beside this file change it; ./world.ts holds them all.
 */
import { isFront, slotsOf, type Slot } from "../rooms/slots";
import type { Box, RoomMap } from "../rooms/types";
import type { Leg } from "../moves/paths";
import type { Way } from "../faces";
import type { BodyId } from "../who";
import { ALONG, UP } from "../moves/gaits";
import { NATURES, NEEDS, type Needs } from "./natures";

/** An act that something calls for, at its time. */
export interface Cue {
  does: string;
  at: number;
  /** What it looks at. */
  x?: number;
}
/** Where it is on its way, `after` so many ms. */
export interface Passing {
  after: number;
  box: Box;
}
export interface Life {
  id: BodyId;
  /** Every place in the room it could be at. */
  everywhere: readonly Slot[];
  /** Those it gets to from where it lives now. */
  slots: readonly Slot[];
  /** Where one in the air may turn round: more places than it rests at. */
  turns: readonly Slot[];
  needs: Needs;
  /** Where it is, or where it is going. */
  at: Slot;
  going: boolean;
  /** The trip it is on. */
  legs: readonly Leg[];
  /** At rest there since then. */
  since: number;
  /** It set out then; later, by as long as it stopped to talk on the way. */
  left: number;
  /** All it passes on its way, while it goes, and when (./ways.ts). */
  sweep: readonly Passing[];
  /** When it may choose another place; the longest due goes first. */
  due: number;
  /** Someone was in its way: not before then. */
  waits: number;
  /** In the middle of something until then. */
  busy: number;
  /** When it does something of its own will again. */
  stirs: number;
  /** Its last acts: not the same again at once. */
  did: string[];
  cues: Cue[];
  /** The last few things it went to: not again so soon. */
  lately: string[];
  /** Where its tub or its cloud stands, if it has one to come home to. */
  home?: Slot;
  /** Which way that place is turned: it lies in it looking there. */
  looks?: Way;
  /** It hasn't been out since the den opened: before those who have. */
  stayedIn?: boolean;
  /** It sits in the way of one who has waited long: off the track with it. */
  aside?: boolean;
  /** In the air with no clear way out: it may go over a fighter's head. */
  overHeads?: boolean;
  /** One tap too many: it goes far, and first. */
  upset: boolean;
  /** Drawn to someone, or away from it: where it goes next. */
  pull?: { who: BodyId; to: "near" | "far" };
  taps: number[];
}

export type Random = () => number;
export const between = (
  [least, most]: readonly [number, number],
  random: Random,
) => least + random() * (most - least);
export const middle = (b: Box) => (b[0] + b[2]) / 2;
/** A cue this near is waited for, ms. */
const SOON = 2200;
export const cueSoon = (life: Life, now: number) =>
  life.cues.some((c) => c.at - now < SOON);
/** At rest, and in the middle of nothing. */
export const isFree = (life: Life, now: number) =>
  !life.going && now >= life.busy;

export function newLife(id: BodyId, room: RoomMap, random: Random): Life {
  // Whoever can go up a wall lives where the walls are.
  const slots = slotsOf(id, room).filter((s) => !(UP[id] && isFront(s))),
    { grows } = NATURES[id];
  return {
    id,
    everywhere: slots,
    slots,
    turns: ALONG[id] === "fly" ? slotsOf(id, room, true) : slots,
    needs: Object.fromEntries(
      NEEDS.map((n) => [n, grows[n] * (0.6 + random() * 0.4)]),
    ) as Needs,
    at: slots[0],
    going: false,
    since: 0,
    left: 0,
    legs: [],
    sweep: [],
    due: 0,
    waits: 0,
    busy: 0,
    stirs: 0,
    did: [],
    cues: [],
    lately: [],
    upset: false,
    taps: [],
  };
}
export function grow(life: Life, minutes: number) {
  for (const n of NEEDS)
    life.needs[n] = Math.min(
      1,
      life.needs[n] + NATURES[life.id].grows[n] * minutes,
    );
}
