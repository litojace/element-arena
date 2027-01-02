/**
 * One ground line for whatever stands, sits or lies on the floor, champion or
 * thing: its own lowest edge. The dark line touches it there, its soft shadow
 * lies round that spot and its mirror starts from it, so no gap can show.
 */
import type { Picture } from "../../../engine/paint";
import type { Lens, Place } from "../../ep2/kitchen/lens";
import { contactNow, contactUnder, touching, type Contact } from "./contact";
import type { Piece } from "./near";
import { shadowUnder, upright, type Laid } from "./placed-art";

/** What `check-ground.mts` asks of a piece. */
export interface Ground {
  who: string;
  /** Its lowest edge and the floor it is over, in heights. */
  sole: number;
  floor: number;
  /** How far it is lifted on purpose: a hop, a fall. */
  lifted: number;
}
/** The spot of the floor that is seen where `at`, so high, is seen. */
export function floorSeenAt({ eye }: Lens, at: Place, floor: number): Place {
  const k = (at.up - floor) / (at.up - eye.up);
  return {
    x: at.x + (eye.x - at.x) * k,
    y: at.y + (eye.y - at.y) * k,
    up: floor,
  };
}

interface OnGround extends Omit<Laid, "at" | "foot"> {
  who: string;
  /** Where the picture's own (0, 0) is. */
  at: Place;
  /** The floor's height: the cab's own, for who rides in it. */
  floor?: number;
  lifted?: number;
  /** Painted once itself, but its dark line is a new one in every frame. */
  hops?: boolean;
  /** Its soft shadow, in cm: wide and deep. */
  shadow: readonly [number, number];
  /** Its weight is so far to the right of its picture's middle. */
  aside?: number;
  /** Its mirror hangs from elsewhere: a blanket's hem before it. */
  foot?: number;
}
/** Its shadow, its dark line and itself; `foot` is for what else is drawn on
 *  the same sheet. */
export function onGround(
  lens: Lens,
  art: Picture,
  {
    who,
    floor = 0,
    lifted = 0,
    shadow,
    aside = 0,
    foot,
    hops,
    ...laid
  }: OnGround,
  contact: Contact = contactNow(art, laid.turn ?? 0, touching(lifted)),
) {
  const { at, layer = 0 } = laid,
    sole = at.up - contact.lowest,
    // (Its shadow and its mirror start from the floor it is told to lie on.)
    ground = at.up - (contact.floor ?? contact.lowest) - lifted,
    mirrorsFrom = foot ?? ground,
    under = floorSeenAt(lens, { ...at, x: at.x + aside, up: ground }, floor);
  const pieces: Piece[] = [
    shadowUnder(lens, { ...under, up: floor + lifted }, shadow, floor),
    upright(lens, contact.line, {
      ...{ at, layer: layer - 0.5, foot: mirrorsFrom },
      moves: laid.moves || hops,
    }),
    {
      ...upright(lens, art, { ...laid, foot: mirrorsFrom }),
      // (Under a blanket nobody sees how it stands.)
      ground: foot === undefined ? { who, sole, floor, lifted } : undefined,
    },
  ];
  return { pieces, foot: mirrorsFrom };
}

/** The lines of things that are painted once, by how they are turned. */
const known = new WeakMap<HTMLCanvasElement, Map<number, Contact>>();
function contactOf(art: Picture, turn: number) {
  const its = known.get(art.canvas) ?? new Map<number, Contact>(),
    contact = its.get(turn) ?? contactUnder(art, turn);
  known.set(art.canvas, its.set(turn, contact));
  return contact;
}
/** How high its (0, 0) is over the floor it lies on, turned so. */
export const restsAt = (art: Picture, turn: number) =>
  contactOf(art, turn).lowest;
/** A thing painted once, let down on the floor at `spot` on its own lowest
 *  edge, however it is turned. */
export function resting(
  lens: Lens,
  art: Picture,
  {
    spot: { x, y },
    turn = 0,
    ...rest
  }: Omit<OnGround, "at" | "floor" | "foot" | "moves" | "hops"> & {
    spot: { x: number; y: number };
  },
): Piece[] {
  const { lifted = 0 } = rest,
    contact = lifted
      ? contactNow(art, turn, touching(lifted))
      : contactOf(art, turn),
    at = { x, y, up: contact.lowest + lifted };
  return onGround(lens, art, { ...rest, at, turn, hops: lifted > 0 }, contact)
    .pieces;
}
