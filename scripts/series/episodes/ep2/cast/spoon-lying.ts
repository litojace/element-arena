/**
 * Cindrake's spoon at rest on a table or a floor, its length along the
 * picture, on the two points a real one lies on: the round belly of its bowl
 * and the end of its handle (puppet/rest/spoon.json).
 */
import { put } from "../../../engine/paint";
import { GRIP_HIGH, lyingView } from "../../../props/spoon-at-rest";
import type { Lens, Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import {
  CM,
  lying,
  painted,
  standing,
  type Surface,
} from "../kitchen/surfaces";
import { spoonPicture } from "./spoon-picture";

/** From its grip, in cm: its two ends, and the two places it lies on. */
const ENDS = [-6.45, 40] as const,
  TOUCHES = { handle: -4.4, belly: 29 } as const,
  LONG = ENDS[1] - ENDS[0],
  MIDDLE = (ENDS[0] + ENDS[1]) / 2,
  WIDE = 6.9;
const DENSE = 10,
  ROOM = 8;
/** How many degrees down on it one looks. */
export function looksDown({ eye, looks }: Lens, at: Place) {
  const away = Math.abs(looks === "wall" ? eye.y - at.y : eye.x - at.x);
  return (Math.atan2(eye.up - at.up, away) * 180) / Math.PI;
}

/** Dark where it touches: under its belly and the end of its handle; soft and
 *  pale under what stands clear of the ground between them. */
function shadowOf(
  lens: Lens,
  at: Place,
  ground: number,
  to: 1 | -1,
  much = 1,
): Surface {
  const [wide, deep] = [LONG + 2 * ROOM, 2 * (WIDE + ROOM)],
    lifted = Math.min(1, ((at.up - ground) * CM) / 12),
    looksAtWall = lens.looks === "wall",
    art = painted(
      looksAtWall ? wide : deep,
      looksAtWall ? deep : wide,
      4,
      (c) => {
        // (The painting's x is the room's: along the picture if one looks at
        // the wall, toward us if one looks along the bench.)
        if (looksAtWall) {
          c.translate(wide / 2, deep / 2);
          c.scale(to, 1);
        } else {
          c.translate(deep / 2, wide / 2);
          c.transform(0, -to, 1, 0, 0, 0);
        }
        c.translate(-MIDDLE, 0);
        const spot = (
          [x, long, half]: readonly [number, number, number],
          dark: number,
          soft: number,
        ) => {
          c.filter = `blur(${(soft + 3 * lifted) * 4}px)`;
          c.fillStyle = `rgba(44,20,16,${much * dark * (1 - 0.6 * lifted)})`;
          c.beginPath();
          c.ellipse(x, 1, long, half, 0, 0, 2 * Math.PI);
          c.fill();
        };
        const { belly, handle } = TOUCHES;
        spot([MIDDLE, LONG / 2 - 1, 1.8], 0.24, 1.6);
        spot([belly, 9.5, 5.4], 0.34, 1.4);
        spot([belly, 6, 3.2], 0.55, 0.7);
        spot([handle, 3, 1.9], 0.6, 0.5);
      },
    );
  const [x, y] = looksAtWall ? [wide, deep] : [deep, wide];
  return {
    art,
    corners: lying(
      [at.x - x / 2 / CM, at.x + x / 2 / CM],
      [at.y - y / 2 / CM, at.y + y / 2 / CM],
      ground + 0.002,
    ),
  };
}

/** Where the grip of one that lies like that is: a paw takes it there. */
export const gripLying = ({ x, y, up }: Place, to: 1 | -1): Place => ({
  ...{ x, y: y + (to * MIDDLE) / CM, up: up + GRIP_HIGH / CM },
});
export type SpoonLying = typeof spoonLying;
/** Its middle at `at`, `at.up` that of the ground its two points are on (more
 *  while it still hops), its bowl to the picture's right (1) or left (-1). */
export function spoonLying(
  at: Place,
  ground: number,
  to: 1 | -1,
  /** Rocked in the picture, in degrees. */
  rocks = 0,
  /** Of its shadow. */
  dark = 1,
): InRoom {
  const [wide, tall] = [LONG + 2 * ROOM, 2 * (WIDE + ROOM)];
  return {
    ...{ at, shadow: [0, 0], lights: [] },
    throws: (lens) => [shadowOf(lens, at, ground, to, dark)],
    surfaces(lens) {
      const canvas = painted(wide, tall, DENSE, (c) => {
        c.translate(wide / 2, tall / 2);
        c.rotate((rocks * Math.PI) / 180);
        c.translate(-to * MIDDLE, -GRIP_HIGH);
        put(c, spoonPicture(lyingView(looksDown(lens, at), to)));
      });
      return [
        standing(
          lens,
          { canvas, x: -wide / 2, y: -tall / 2, w: wide, h: tall },
          at,
        ),
      ];
    },
  };
}
