import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import {
  redesignOf,
  type ArmSeat,
  type RedesignView,
} from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

/**
 * Where a skin puts what an arm carries: a small thing in the right paw, a
 * cuff round a wrist. The skins were fitted to today's bodies; a redesigned
 * one says where its own paws and wrists are (Redesign.armSeat), at rest and
 * raised. All in the finished picture's units.
 */

/** Pyranda's chestnut, in its right paw from the front: today's drawing. */
export const CHESTNUT = { x: 143, y: 127 };

const viewOf = (dir: Facing): RedesignView => (dir === "right" ? "left" : dir);

/** The seat of `arm` in this view, for a redesigned champion that has one. */
export function armSeat(
  id: CharacterId,
  dir: Facing,
  arm: "armL" | "armR",
): ArmSeat | undefined {
  const seat = redesignOf(id)?.armSeat?.[viewOf(dir)];
  if (!seat) return undefined;
  const flip = (dir === "right") !== (arm === "armL" && dir !== "left");
  if (!flip) return seat;
  const across = ([x, y]: readonly [number, number]) => [200 - x, y] as const;
  return {
    ...seat,
    rest: across(seat.rest),
    raised: across(seat.raised),
    turn: -seat.turn,
  };
}

/**
 * The paw that holds a skin's prop, in this view: the arm it is on, where it
 * is, and which way is ahead of it. From behind it is on the viewer's left,
 * at the same height as in front, and all of that arm is under the body, the
 * wings, the shell and the tail, so only what sticks out past them shows.
 */
export function holdingPaw(k: Kit) {
  const dir = k.back ? "up" : k.side < 0 ? "left" : k.side ? "right" : "down";
  const arm = k.back ? "armL" : "armR";
  const seat = armSeat(k.id, dir, arm);
  return seat && ({ arm, seat, ahead: k.back ? -1 : k.side || 1 } as const);
}

/**
 * Something small in the right paw, drawn by `item` round (x, y). A redesigned
 * champion closes its paw over it, from the side as well, and from behind if
 * its paws are out at its sides. `ahead` is the way out from the body (0 on
 * today's bodies), for a thing that a thick arm would hide.
 */
export function putInPaw(
  k: Kit,
  item: (x: number, y: number, ahead: number) => string,
) {
  const paw = holdingPaw(k);
  if (paw)
    k.put(paw.arm, item(...paw.seat.rest, paw.ahead), k.back || !paw.seat.over);
  else if (k.back) return;
  else if (!k.side) k.put("armR", item(CHESTNUT.x, CHESTNUT.y, 0));
}

/** A spot for a prop: the layer it goes on and where. */
export interface PropSpot {
  part: CreaturePart;
  x: number;
  y: number;
}
/**
 * Where a redesigned champion holds a prop, `out` from its paw (away from the
 * body in front, ahead in profile) and `down`; or `today`'s spot on today's
 * bodies. A design and its details (legend-details-*.ts) read the same spot.
 */
export function inPawOr<T extends PropSpot | null>(
  k: Kit,
  [out, down]: readonly [number, number],
  today: T,
): PropSpot | T {
  const paw = holdingPaw(k);
  if (!paw) return today;
  const [x, y] = paw.seat.rest;
  return { part: paw.arm, x: x + paw.ahead * out, y: y + down };
}

/**
 * A piece drawn for the resting arm, moved to where the raised drawing has
 * its paw or wrist, and turned so that it stands upright once the arm is up.
 */
export function onRaisedArm(
  id: CharacterId,
  dir: Facing,
  part: CreaturePart,
  svg: string,
) {
  const seat =
    part === "armL" || part === "armR" ? armSeat(id, dir, part) : undefined;
  if (!seat) return svg;
  const [x, y] = seat.rest;
  return `<g transform="translate(${seat.raised.join(" ")}) rotate(${seat.turn}) translate(${-x} ${-y})">${svg}</g>`;
}
