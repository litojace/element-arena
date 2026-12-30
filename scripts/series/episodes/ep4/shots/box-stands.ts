/** The box where nobody has a paw on it, with its loose rope, and the ice
 *  flowers on it: however it is turned. */
import { BOX, ROPE } from "../../../props/box-size";
import { CM } from "../../ep2/kitchen/surfaces";
import type { Place } from "../../ep2/kitchen/lens";
import { SPARED } from "../../ep3/cast/roof-actors";
import type { StandingBox } from "../../ep3/cast/standing-box";
import { spotOnBox, UNIT } from "../../ep3/cast/the-box";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { paintFrostOnBox } from "../props/frost";
import { ropeAtRest } from "../props/rope-end";

/** The rope's end lies a little nearer to us than the box: lower in the
 *  picture, in units, and its mirror hangs from there. */
const ROPE_LIES = -0.06;
/** Where it leaves the rope round the box, in the box's own units. */
const HITCHED = [ROPE.at[0], 14, -BOX.deep / 2] as const;
const shifted = (at: Place, [x, down]: readonly [number, number]): Place => ({
  ...{ x: at.x + x / CM, y: at.y, up: at.up - down / CM },
});
export const boxStands = (
  at: StandingBox,
): { box: StandingBox; things: Thing[] } => {
  const now = spotOnBox(at.seen ?? {}, HITCHED),
    square = spotOnBox({}, HITCHED);
  return {
    box: { ...at, spared: SPARED },
    things: [
      (lens) => [
        upright(lens, ropeAtRest(), {
          at: shifted(at, [now[0] - square[0], now[1] - square[1]]),
          ...{ layer: 1, foot: ROPE_LIES, spared: SPARED },
        }),
      ],
    ],
  };
};
/** Of what Glacelle breathed on it at the door so much stays on the planks. */
export const FROST_LEFT = 0.15;
/** The box where nobody has a paw on it, that frost still on it. */
export const frostedBox = (at: StandingBox, frost = FROST_LEFT) => {
  const { box, things } = boxStands(at);
  return { box, things: [...things, frostOn(at, frost)] };
};
/** The flowers lie on its front, wherever that is turned. */
export const frostOn =
  (at: StandingBox, grown: number): Thing =>
  (lens) => {
    const art = paintFrostOnBox(grown),
      { x, y, w, h } = art,
      onFront = (across: number, down: number) =>
        shifted(
          at,
          spotOnBox(at.seen ?? {}, [
            across / UNIT,
            -down / UNIT,
            -BOX.deep / 2,
          ]),
        );
    return [
      {
        ...upright(lens, art, { at, layer: 2, spared: SPARED }),
        corners: [
          onFront(x, y),
          onFront(x + w, y),
          onFront(x + w, y + h),
          onFront(x, y + h),
        ],
      },
    ];
  };
