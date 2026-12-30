/** The birthday hat on Voltkit's head from the front: one size, one place and
 *  one small lean in every shot, on the crown over its goggles. */
import { rasterize, type Picture } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { CM } from "../../ep2/kitchen/surfaces";
import { cordOf, loosePartyHat, partyHat, WORN } from "../cast/party-hat";
import type { DrawsOn } from "../cast/roof-actors";
import { onItsHead } from "./on-sheet";

/** Where its brim's middle sits, in rig units from the neck, and how large a
 *  unit of a champion's drawing is there. */
export const SITS = { x: 0, up: 27.4, size: 0.5 } as const;
/** It never leans further than this, in degrees. */
export const MOST = 8;
/** So many degrees further it leans once the light has gone out. */
export const SLIPPED = 2;

/** The hat, off a head and on it, and what is only there while it is worn: its elastic and its shade
 *  on the fur. Both about the brim's middle. */
export interface Hat {
  /** Off a head. */
  loose: Picture;
  cone: Picture;
  cord: Picture;
}
const DENSE = 8,
  CONE_IN = { x: -24, y: -50, w: 48, h: 76 } as const;
export async function paintHat(): Promise<Hat> {
  const { x, y } = WORN.front;
  const [loose, cone, cord] = await Promise.all([
    rasterize("loose birthday hat", loosePartyHat(), CONE_IN, DENSE),
    rasterize(
      "birthday hat",
      partyHat({ x: 0, y: 0, turned: 0 }),
      CONE_IN,
      DENSE,
    ),
    rasterize(
      "birthday hat's elastic",
      `<g transform="translate(${-x} ${-y})">${cordOf("front")}</g>`,
      { x: -54, y: -12, w: 108, h: 94 },
      DENSE,
    ),
  ]);
  return { loose, cone, cord };
}
/** Off its head, as large as on it: in cm, for the roof. */
export function asWorn({ loose: { canvas, x, y, w, h } }: Hat): Picture {
  const k = (SITS.size * CM) / RIG_TALL;
  return { canvas, x: x * k, y: y * k, w: w * k, h: h * k };
}
/** Tossed or carried to its head: `right` and `over` its place there, in rig
 *  units, and turned so many degrees more than it leans once it is on. */
export const hatOnItsWay = (
  { loose }: Hat,
  { right, over, turn }: { right: number; over: number; turn: number },
): DrawsOn =>
  onItsHead(loose, {
    ...{ x: SITS.x + right, up: SITS.up + over, size: SITS.size },
    turn: WORN.front.turned + turn,
  });
/** On its head. `tips`: so many degrees further than it leans. */
export function hatOn(hat: Hat, tips = 0): DrawsOn {
  const turn = WORN.front.turned + tips;
  if (Math.abs(turn) > MOST)
    throw new Error(`Hat: it leans ${turn} degrees, at most ${MOST}`);
  const cord = onItsHead(hat.cord, SITS),
    cone = onItsHead(hat.cone, { ...SITS, turn });
  const draw: DrawsOn = (on) => {
    cord(on);
    cone(on);
  };
  worn.add(draw);
  return draw;
}
/** Those that sit on a head, not on their way to it (check-rests.mts). */
const worn = new WeakSet<DrawsOn>();
export const isWornHat = (draw: DrawsOn) => worn.has(draw);
