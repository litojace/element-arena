/** The box where nobody has it: on a floor, or in the air. */
import type { Box } from "../../../props/box";
import type { Place } from "../../ep2/kitchen/lens";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import { BOX_SHADOW, boxPicture } from "./the-box";

/** Where it stands, and how it is turned and tipped there. */
export interface StandingBox extends Place {
  seen?: Parameters<typeof boxPicture>[1];
  /** All of its picture turned, in degrees, clockwise: in the air. */
  tilt?: number;
  layer?: number;
  /** In the elevator's cab, on its floor. */
  rides?: boolean;
}
export const standingBox =
  (box: Box, at: StandingBox): Thing =>
  (lens) => [
    shadowUnder(lens, at, BOX_SHADOW, at.rides ? at.up : 0),
    upright(lens, boxPicture(box, at.seen ?? {}), {
      ...{ at, turn: at.tilt, layer: at.layer },
    }),
  ];
