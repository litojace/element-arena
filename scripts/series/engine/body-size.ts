import { framed } from "../../../apps/client/src/champion-redesign/frame";
import { ART_IN_RIG } from "./rig-size";

/** Rig units a unit of the body's own art, which the finished picture draws smaller
 *  (champion-redesign/frame.ts). */
export const BODY_ART_IN_RIG =
  (ART_IN_RIG * (framed(200, 0)[0] - framed(100, 0)[0])) / 100;
