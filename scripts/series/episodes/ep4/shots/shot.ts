/** One shot of the film as one picture: its number in plan/shots.md, who is in
 *  it and where. What moves in it comes on top. */
import type { Actor } from "../../ep3/cast/roof-actors";
import type { Lens } from "../../ep2/kitchen/lens";
import { CLEAR_NIGHT, DUSK, MORNING, NIGHT, type Hour } from "../lake/hours";
import type { LakeShown } from "../lake-stage";
import type { LakeProps } from "../props/lake-props";
import type { Box } from "../../../props/box";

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
/** One with nobody in it, painted straight into the picture. */
export interface PaintedShot extends Pick<
  LakeShot,
  "shot" | "moment" | "hour"
> {
  paints(on: { c: CanvasRenderingContext2D; box: Box; hour: Hour }): void;
}
export type AnyShot = LakeShot | PaintedShot;
export const isPainted = (shot: AnyShot): shot is PaintedShot =>
  "paints" in shot;
export const keyOf = ({ shot, moment = "" }: AnyShot) =>
  `${String(shot).padStart(2, "0")}${moment}`;
/** Blue dusk until the door comes out of the fog; the last scene is morning. */
export const hourIn = ({ shot, hour }: AnyShot): Hour =>
  hour ??
  (shot < 14 ? DUSK : shot < 42 ? NIGHT : shot < 56 ? CLEAR_NIGHT : MORNING);
/** The box's number: it goes down by one in shot 53, at its end. */
export const numberIn = ({ shot, moment }: AnyShot) =>
  shot < 53 || (shot === 53 && !moment) ? 7 : 6;
