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
 * Something small in the right paw, drawn by `item` round (x, y). A redesigned
 * champion closes its paw over it, from the side as well.
 */
export function putInPaw(k: Kit, item: (x: number, y: number) => string) {
  if (k.back) return;
  const dir = k.side < 0 ? "left" : k.side ? "right" : "down";
  const seat = armSeat(k.id, dir, "armR");
  if (seat) k.put("armR", item(...seat.rest), !seat.over);
  else if (!k.side) k.put("armR", item(CHESTNUT.x, CHESTNUT.y));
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
