/** One shot of the film as one picture: its number in plan/shots.md, who is in
 *  it and where. What moves in it comes on top. */
import type { Actor } from "../../ep3/cast/roof-actors";
import type { Lens } from "../../ep2/kitchen/lens";
import { DUSK, MORNING, NIGHT, type Hour } from "../lake/hours";
import type { LakeShown } from "../lake-stage";
import type { LakeProps } from "../props/lake-props";

export interface LakeShot {
  shot: number;
  /** A second picture of the same shot: "b", "c". */
  moment?: string;
  lens: Lens;
  /** Only where it is not the light its number has. */
  hour?: Hour;
  staged(
    props: LakeProps,
  ): { who: readonly Actor[] } & Omit<LakeShown, "lens" | "actors">;
}
export const keyOf = ({ shot, moment = "" }: LakeShot) =>
  `${String(shot).padStart(2, "0")}${moment}`;
/** Blue dusk until the door comes out of the fog; the last scene is morning. */
export const hourIn = ({ shot, hour }: LakeShot): Hour =>
  hour ?? (shot < 14 ? DUSK : shot < 56 ? NIGHT : MORNING);
/** The box's number: it goes down by one in shot 53, at its end. */
export const numberIn = ({ shot }: LakeShot) => (shot < 54 ? 7 : 6);
