/** Where a box is that somebody has, and how the camera sees it there. */
import type { BoxView } from "../../../props/box-view";
import { onCrown } from "../../../props/on-crown";
import { BOX } from "../kitchen-map";
import { boxViewAt } from "../kitchen/box-seen";
import type { Lens, Place } from "../kitchen/lens";
import { CM } from "../kitchen/surfaces";
import type { Actor } from "./actors";

type TheBox = NonNullable<Actor["box"]>;
/** On a head its number is where the head looks, but never quite away from a
 *  camera at its side. */
const ON_A_HEAD: Readonly<Record<Actor["facing"], number>> = {
  ...{ down: 0, left: 30, right: -30, up: 180 },
};
/** From higher up its number would hardly be read on a head. */
const HIGHEST_OVER_A_HEAD = 15;
/** In the street, which has no lens of its own: as from across the road. */
const IN_THE_STREET = { tilt: 0, above: 2, far: 1700 } as const;

/** The middle of the box that it has. */
export function boxMiddle(
  { at, lifted = 0 }: Actor,
  box: TheBox,
  lens: Lens,
): Place {
  const crown = onCrown({ x: 0, y: 0, tall: 1 }),
    along = box.onHead ? crown.x : box.x / CM,
    up = box.onHead ? -crown.y : box.up / CM;
  return {
    ...(lens.looks === "wall"
      ? { x: at.x + along, y: at.y }
      : { x: at.x, y: at.y - along }),
    up: at.up + lifted + up + BOX.tall / 2,
  };
}
export function boxViewOf(it: Actor, box: TheBox, lens?: Lens): BoxView {
  const turned = box.onHead ? ON_A_HEAD[it.facing] : (box.turned ?? 0);
  if (!lens) return { ...IN_THE_STREET, turn: turned };
  const view = boxViewAt(lens, boxMiddle(it, box, lens), turned);
  return box.onHead
    ? { ...view, above: Math.min(view.above, HIGHEST_OVER_A_HEAD) }
    : view;
}
