import type { CharacterId } from "@arena/shared";
import { framed } from "../champion-redesign/plush/arm-rest";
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
 * The paw of a redesigned champion that says no seat (its arms keep their
 * resting drawing as they rise): where its cast's light starts.
 */
export function castingPaw(k: Kit) {
  const hand = redesignOf(k.id)?.castHand?.[
    k.back ? "up" : k.side ? "left" : "down"
  ];
  if (!hand) return undefined;
  const [x, y] = framed(...hand.at);
  return {
    arm: k.back ? "armL" : "armR",
    at: [k.back || k.side > 0 ? 200 - x : x, y],
    ahead: k.back ? -1 : k.side || 1,
  } as const;
}

/**
 * A plate drawn round (`x`, `y`) on a hanging arm, put on the wrist of a
 * redesigned one and turned along it; or left where today's bodies wear it.
 */
export function onWrist(
  id: CharacterId,
  dir: Facing,
  arm: "armL" | "armR",
  [x, y]: readonly [number, number],
  svg: string,
) {
  const wrist = redesignOf(id)?.wrists?.[viewOf(dir)];
  if (!wrist) return svg;
  const flip = (dir === "right") !== (arm === "armL" && dir !== "left");
  const at = flip ? 200 - wrist.at[0] : wrist.at[0];
  return `<g data-wrist="1" transform="translate(${at} ${wrist.at[1]}) rotate(${flip ? -wrist.turn : wrist.turn}) translate(${-x} ${-y})">${svg}</g>`;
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
  if (paw) k.put(paw.arm, item(...paw.seat.rest, paw.ahead), true);
  else if (k.back) return;
  else if (!k.side) k.put("armR", item(CHESTNUT.x, CHESTNUT.y, 0));
}

/**
 * A thing held between two paws folded on the belly, on the body under them:
 * its middle, `down` from the paws and in profile `ahead` of the near one; or
 * `today`'s spot, which today's bodies wear it at.
 */
export function betweenPaws(
  k: Kit,
  { down, ahead }: { down: number; ahead: number },
  today: readonly [number, number],
): readonly [number, number] {
  const paw = holdingPaw(k);
  if (!paw) return today;
  const [x, y] = paw.seat.rest;
  return [k.side ? x + k.side * ahead : 100, y + down];
}

/** A spot for a prop: the layer it goes on and where. */
export interface PropSpot {
  part: CreaturePart;
  x: number;
  y: number;
  /** The redesigned paw it is held in, which closes over it: put it `under`. */
  paw?: readonly [number, number];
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
  return {
    part: paw.arm,
    x: x + paw.ahead * out,
    y: y + down,
    paw: paw.seat.rest,
  };
}

/**
 * The foot of a stick held at `paw` that points at `top`: `below` past the
 * paw's middle, so that its butt shows under the fist.
 */
export function buttBelow(
  [x, y]: readonly [number, number],
  [tx, ty]: readonly [number, number],
  below: number,
): [number, number] {
  const t = below / Math.hypot(x - tx, y - ty);
  return [+(x + (x - tx) * t).toFixed(1), +(y + (y - ty) * t).toFixed(1)];
}

/**
 * The layer of a thing worn at the near hip: a redesigned champion's near arm
 * hangs over it, where today's bodies wear it on `today`'s, over the arm.
 */
export const hipLayer = (k: Kit, today: CreaturePart): CreaturePart =>
  redesignOf(k.id) && !k.back ? "body" : today;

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
