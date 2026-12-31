/** Cindrake's spoon driven into a beam by its handle, and the hole it leaves. */
import { newCanvas, put, rasterize } from "../../../engine/paint";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, facingDoor, standing } from "../kitchen/surfaces";
import { MIDDLE } from "./spoon-in-air";
import { spoonPicture } from "./spoon-picture";

const DENSE = 10;
/** Where its handle goes into a beam, from its grip, and how the wood split. */
const STUCK_AT = -3,
  SPLIT = `
<path d="M-11 .6L-5 -.7L-2 -1.700L2 -1.700L5 -.3L12 1.200L5.500 1.300L2.600 2.600L-2.400 2.600L-5.500 1.100Z" fill="#3a2119"/>
<path d="M-2.200 -1.500L-5.400 -4.200L-4.800 -.6ZM2.100 -1.500L4.600 -4.800L4.700 -.3Z" fill="#d3a676" stroke="#4a2a1c" stroke-width=".5" stroke-linejoin="round"/>`;
/** Where the handle ends, from its grip; so much of it is in the wood. */
const HANDLE_ENDS = 7;
export const IN_THE_WOOD = HANDLE_ENDS - STUCK_AT;
/** The slot itself, once nothing is in it any more: deep, and dark. */
const SLOT = `<path d="M-2.300 -1.800L2.200 -1.900L2.700 1.900L.4 2.600L-2.500 1.900Z" fill="#150a08"/>`;

/** Something small painted flat on the beam's side, `wide` cm each way. */
const onTheBeam = (
  at: Place,
  wide: number,
  paint: (c: CanvasRenderingContext2D) => void,
): InRoom => {
  const { canvas, c } = newCanvas(wide * DENSE, wide * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(wide / 2, wide / 2);
  paint(c);
  const art = {
    ...{ canvas, x: -wide / 2, y: -wide / 2, w: wide, h: wide },
  };
  return {
    ...{ at, shadow: [0, 0], lights: [] },
    surfaces: (lens) => [standing(lens, art, at)],
  };
};
const splitRoom = { x: -20, y: -10, w: 40, h: 20 } as const;
const paintSplit = (more = "") =>
  rasterize("The split wood", SPLIT + more, splitRoom, DENSE);
export async function paintHole(): Promise<(at: Place) => InRoom> {
  const hole = await paintSplit(SLOT);
  return (at: Place) => {
    const reach = splitRoom.w / 2 / CM,
      flat = onTheBeam(at, splitRoom.w, (c) => put(c, hole));
    return {
      ...flat,
      // (On that side of the beam: from its other side nobody sees it.)
      surfaces: (lens) =>
        lens.eye.x > at.x
          ? flat.surfaces(lens).map(({ art }) => ({
              art,
              corners: facingDoor(
                at.x,
                [at.y - reach, at.y + reach],
                [at.up - reach, at.up + reach],
              ),
            }))
          : [],
    };
  };
}
/** Over so many cm it goes into the dark of the slot. */
const INTO_THE_DARK = 4.2;
/** What of it hangs out of the wood, its handle dark where it goes in: around
 *  that place, as it is seen. */
function hangingOut(turn: number, pulled: number) {
  const { canvas, c } = newCanvas(OUT * DENSE, OUT * DENSE),
    way = (turn * Math.PI) / 180;
  c.scale(DENSE, DENSE);
  c.translate(OUT / 2, OUT / 2);
  c.rotate(way);
  c.beginPath();
  c.rect(-OUT / 2, -OUT, OUT, OUT);
  c.clip();
  c.save();
  c.translate(0, -STUCK_AT - pulled);
  // (Its picture is turned already: its light stays above.)
  c.rotate(-way);
  put(c, spoonPicture({ turn }));
  c.restore();
  const dark = c.createLinearGradient(0, -INTO_THE_DARK, 0, 0);
  dark.addColorStop(0, "rgba(21,10,8,0)");
  dark.addColorStop(0.65, "rgba(21,10,8,.85)");
  dark.addColorStop(1, "rgba(21,10,8,1)");
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = dark;
  c.fillRect(-OUT / 2, -INTO_THE_DARK, OUT, INTO_THE_DARK);
  return { canvas, x: -OUT / 2, y: -OUT / 2, w: OUT, h: OUT };
}
const OUT = 120;
/** Hanging from the wood its handle is driven into, `turn` as below. */
export async function paintStuckSpoon() {
  const split = await paintSplit(SLOT);
  return (at: Place, turn: number, pulled = 0) =>
    onTheBeam(at, OUT, (c) => {
      put(c, split);
      put(c, hangingOut(turn, pulled));
    });
}
/** Where the middle of a spoon is that hangs so from `hole`, `turn` as below,
 *  for one who looks along the bench. */
export function middleOfStuck(hole: Place, turn: number, pulled = 0): Place {
  const away = STUCK_AT + pulled - MIDDLE,
    way = (turn * Math.PI) / 180;
  return {
    ...hole,
    y: hole.y - (Math.sin(way) * away) / CM,
    up: hole.up + (Math.cos(way) * away) / CM,
  };
}
